export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  displayName: string;
  phoneNumber: string;
  isPhoneVerified?: boolean;
  isEmailVerified: boolean;
  profileImage?: string;
  createdAt: string;
  updatedAt: string;
  role: 'user' | 'admin';
  addresses: UserAddress[];
  selectedAddress?: UserAddress;
  defaultAddressId?: string;
  totalOrders?: number;
  totalSpent?: number;
  averageRating?: number;
  preferredPaymentMethod?: 'card' | 'upi' | 'cod';
  savedPaymentMethods?: UserPaymentMethod[];
  lastUsedAddress?: string; // ID of the last used address
  settings?: UserSettings;
}

export interface UserAddress {
  id?: string;
  fullName: string;
  phone: string;
  houseNumber: string;
  streetAddress: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  isDefault: boolean;
}

export interface UserPaymentMethod {
  id: string;
  cardholderName: string;
  cardNumber: string; // Last 4 digits only
  expiryDate: string;
  cardType: string;
  isDefault: boolean;
}

export interface UserBooking {
  id: string;
  userId: string;
  serviceId: string;
  serviceName: string;
  providerId: string;
  providerName: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  scheduledDateTime: {
    date: string;
    time: string;
  };
  amount: {
    subtotal: number;
    tax: number;
    total: number;
  };
  address: UserAddress;
  payment: {
    method: 'card' | 'upi' | 'cod';
    status: 'pending' | 'completed' | 'failed';
    transactionId?: string;
  };
  createdAt: string;
  updatedAt: string;
  notes?: string;
}

export interface UserSettings {
  notifications: boolean;
  newsletter: boolean;
  smsAlerts: boolean;
}

export interface SavedCartItem {
  id: string;
  userId?: string;
  serviceId: string;
  serviceName: string;
  serviceImage?: string;
  price: number;
  quantity?: number;
  category?: string;
  savedAt: string;
}
