import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { BookingRecord } from '../types';
import type { ReservationStatus } from '../types';
import type { PaymentInitiationResult } from '../services/hotelService';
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
  addBooking: (record: BookingRecord) => Promise<PaymentInitiationResult>;
  startPayment: (reservationId: number, method: string) => Promise<PaymentInitiationResult>;
  refreshBookings: () => Promise<void>;
  updateBookingStatus: (reservationId: number, newStatus: ReservationStatus) => Promise<void>;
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

  const upsertBooking = (saved: BookingRecord) => {
    setBookings((current) => [saved, ...current.filter(
      (item) => item.reservation.reservation_id !== saved.reservation.reservation_id,
    )]);
  };

  const addBooking = async (record: BookingRecord) => {
    const result = await createMyReservation(record, user);
    upsertBooking(result.record);
    return result;
  };

  const startPayment = async (reservationId: number, method: string) => {
    const result = await payReservationRequest(reservationId, method, user);
    upsertBooking(result.record);
    return result;
  };

  const updateBookingStatus = async (
    reservationId: number,
    newStatus: ReservationStatus,
  ) => {
    try {
      if (newStatus !== 'cancelled') return;
      await cancelReservationRequest(reservationId);
      await refreshBookings();
    } catch {
      // The page stays on the previous server state if the action fails
    }
  };

  return (
    <BookingContext.Provider value={{ bookings, addBooking, startPayment, refreshBookings, updateBookingStatus }}>
      {children}
    </BookingContext.Provider>
  );
};

export function useBookings(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) {
    throw new Error('useBookings harus dipakai di dalam BookingProvider');
  }
  return ctx;
}
