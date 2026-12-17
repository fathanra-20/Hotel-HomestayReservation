import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { BookingRecord } from '../data/bookings';
import type { ReservationStatus, PaymentStatus } from '../types';
import { useAuth } from './AuthContext';
import {
  cancelReservationRequest,
  createMyReservation,
  listMyReservations,
  payReservationRequest,
  toBookingRecord,
} from '../services/hotelService';

interface BookingContextValue {
  bookings: BookingRecord[];
  addBooking: (record: BookingRecord) => Promise<BookingRecord>;
  updateBookingStatus: (
    reservationId: number,
    newStatus: ReservationStatus,
    newPaymentStatus?: PaymentStatus,
  ) => Promise<void>;
}

const BookingContext = createContext<BookingContextValue | undefined>(undefined);

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);

  const refreshBookings = useCallback(async () => {
    const items = await listMyReservations();
    setBookings(items.map((item) => toBookingRecord(item, user)));
  }, [user]);

  useEffect(() => {
    if (authLoading) return undefined;
    if (!user) {
      setBookings([]);
      return undefined;
    }

    let active = true;
    (async () => {
      try {
        const items = await listMyReservations();
        if (active) {
          setBookings(items.map((item) => toBookingRecord(item, user)));
        }
      } catch {
        if (active) setBookings([]);
      }
    })();

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  const addBooking = async (record: BookingRecord) => {
    const saved = await createMyReservation(record, user);
    setBookings((current) => [saved, ...current.filter(
      (item) => item.reservation.reservation_id !== saved.reservation.reservation_id,
    )]);
    return saved;
  };

  const updateBookingStatus = async (
    reservationId: number,
    newStatus: ReservationStatus,
    newPaymentStatus?: PaymentStatus,
  ) => {
    try {
      if (newStatus === 'cancelled') {
        await cancelReservationRequest(reservationId);
      } else if (newStatus === 'confirmed' && newPaymentStatus === 'paid') {
        await payReservationRequest(reservationId);
      } else {
        return;
      }
      await refreshBookings();
    } catch {
      // The page stays on the previous server state if the action fails
    }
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
