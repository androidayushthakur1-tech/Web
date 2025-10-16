import { atom } from 'jotai';
import type { CartItem } from '../types/cart';

export interface TimeSlot {
  date: string;
  time: string;
  serviceId: string;
  serviceName: string;
}

interface CheckoutState {
  selectedTimeSlots: Record<string, TimeSlot>;
  selectedAddressId?: string;
  selectedPaymentMethod?: 'card' | 'upi' | 'cod';
  activeStep: number;
}

export const checkoutAtom = atom<CheckoutState>({
  selectedTimeSlots: {},
  activeStep: 1,
});

// Derived atom for getting a specific service's time slot
export const timeSlotAtom = atom(
  (get) => (serviceId: string) => {
    const state = get(checkoutAtom);
    return state.selectedTimeSlots[serviceId];
  }
);

// Derived atom for checking if all services have time slots
export const allTimeSlotsSelectedAtom = atom(
  (get) => (cartItems: CartItem[]) => {
    const state = get(checkoutAtom);
    return cartItems.every(item => state.selectedTimeSlots[item.id]);
  }
);
