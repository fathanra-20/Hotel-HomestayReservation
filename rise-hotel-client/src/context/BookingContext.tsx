import React, { createContext, useContext, useState } from 'react';
import { INITIAL_BOOKINGS, type BookingRecord } from '../data/bookings';
import type { ReservationStatus, PaymentStatus } from '../types';

interface BookingContextValue {
  bookings: BookingRecord[];
  addBooking: (record: BookingRecord) => void;
  updateBookingStatus: (
    reservationId: number,
    newStatus: ReservationStatus,
    newPaymentStatus?: PaymentStatus,
  ) => void;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);
const STORAGE_KEY = 'rise_hotel_bookings_v1';

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as BookingRecord[];
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_BOOKINGS;
  });

  const persist = (next: BookingRecord[]) => {
    setBookings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const addBooking = (record: BookingRecord) => {
    persist([record, ...bookings]);
  };

  const updateBookingStatus = (
    reservationId: number,
    newStatus: ReservationStatus,
    newPaymentStatus?: PaymentStatus,
  ) => {
    const now = new Date().toISOString();
    const next = bookings.map((item) => {
      if (item.reservation.reservation_id !== reservationId) return item;
      const oldStatus = item.reservation.status;
      return {
        ...item,
        reservation: {
          ...item.reservation,
          status: newStatus,
          updated_at: now,
        },
        payment: {
          ...item.payment,
          status: newPaymentStatus ?? item.payment.status,
          paid_at: newPaymentStatus === 'paid' ? now : item.payment.paid_at,
          updated_at: now,
        },
        refund_note:
          newStatus === 'cancelled' && item.payment.status === 'paid'
            ? `Dana 100% dikembalikan ke metode ${item.payment.method} (Ref ID: #RF-${reservationId}).`
            : item.refund_note,
        status_logs: [
          ...item.status_logs,
          {
            log_id: Date.now(),
            reservation_id: reservationId,
            old_status: oldStatus,
            new_status: newStatus,
            changed_by: item.reservation.user_id,
            changed_at: now,
          },
        ],
      };
    });
    persist(next);
  };

  return (
    <BookingContext.Provider value={{ bookings, addBooking, updateBookingStatus }}>
      {children}
    </BookingContext.Provider>
  );
};

export function useBookings(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings must be used inside BookingProvider');
  }
  return ctx;
}
