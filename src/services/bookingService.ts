import { db } from '../config/firebase';
import { 
  collection,
  doc,
  getDoc,
  setDoc,
  query,
  where,
  getDocs,
  updateDoc,
  orderBy,
  limit
} from 'firebase/firestore';
import type { UserBooking } from '../types/user';

const BOOKINGS_COLLECTION = 'bookings';

export const bookingService = {
  // Create a new booking
  async createBooking(userId: string, booking: Omit<UserBooking, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    try {
      const bookingRef = doc(collection(db, BOOKINGS_COLLECTION));
      const bookingData: UserBooking = {
        ...booking,
        id: bookingRef.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await setDoc(bookingRef, bookingData);
      return bookingRef.id;
    } catch (error) {
      console.error('Error creating booking:', error);
      throw error;
    }
  },

  // Get a specific booking
  async getBooking(bookingId: string): Promise<UserBooking | null> {
    try {
      const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
      const bookingSnap = await getDoc(bookingRef);
      return bookingSnap.exists() ? bookingSnap.data() as UserBooking : null;
    } catch (error) {
      console.error('Error getting booking:', error);
      throw error;
    }
  },

  // Get user's bookings with optional filters
  async getUserBookings(
    userId: string,
    filters?: {
      status?: UserBooking['status'];
      limit?: number;
      startDate?: string;
      endDate?: string;
      orderBy?: string;
      orderDirection?: 'asc' | 'desc';
    }
  ): Promise<UserBooking[]> {
    try {
      const bookingsRef = collection(db, BOOKINGS_COLLECTION);
      let q = query(
        bookingsRef,
        where('userId', '==', userId),
        orderBy(filters?.orderBy || 'createdAt', filters?.orderDirection || 'desc')
      );

      if (filters?.status) {
        q = query(q, where('status', '==', filters.status));
      }

      if (filters?.startDate && filters?.endDate) {
        q = query(
          q,
          where('scheduledDateTime.date', '>=', filters.startDate),
          where('scheduledDateTime.date', '<=', filters.endDate)
        );
      }

      if (filters?.limit) {
        q = query(q, limit(filters.limit));
      }

      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as UserBooking);
    } catch (error) {
      console.error('Error getting user bookings:', error);
      throw error;
    }
  },

  // Update booking status
  async updateBookingStatus(
    bookingId: string,
    status: UserBooking['status'],
    additionalData?: Partial<UserBooking>
  ): Promise<void> {
    try {
      const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
      await updateDoc(bookingRef, {
        status,
        updatedAt: new Date().toISOString(),
        ...additionalData
      });
    } catch (error) {
      console.error('Error updating booking status:', error);
      throw error;
    }
  }
};
