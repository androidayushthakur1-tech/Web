import { bookingService } from '../services/bookingService';

// Function to create a test booking
export const createTestBooking = async (userId: string) => {
  const testBooking = {
    userId,
    serviceId: 'service1',
    serviceName: 'Deep Cleaning',
    providerId: 'provider1',
    providerName: 'Professional Cleaners Ltd',
    status: 'pending' as const,
    scheduledDateTime: {
      date: '2025-10-20',
      time: '10:00'
    },
    amount: {
      subtotal: 149.99,
      tax: 15.00,
      total: 164.99
    },
    address: {
      id: 'addr1',
      fullName: 'John Doe',
      phone: '1234567890',
      houseNumber: '123',
      landmark: 'Near Park',
      streetAddress: 'Main Street',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400001',
      isDefault: true
    },
    payment: {
      method: 'card' as const,
      status: 'pending' as const,
      transactionId: 'txn_123456'
    },
    notes: 'Please bring eco-friendly cleaning products'
  };

  try {
    const bookingId = await bookingService.createBooking(userId, testBooking);
    console.log('Test booking created:', bookingId);
    return bookingId;
  } catch (error) {
    console.error('Error creating test booking:', error);
    throw error;
  }
};
