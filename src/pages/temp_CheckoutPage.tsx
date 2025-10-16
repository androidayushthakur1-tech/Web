import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CreditCard, Clock, Shield, CheckCircle, Save } from 'lucide-react';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// Firebase/Auth
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';

// Cart
import { useCart } from '../contexts/CartContext';
import type { CartItem } from '../contexts/CartContext';

// Components
import { OrderConfirmation } from '../components/OrderConfirmation';

// Basic types
type PaymentMethod = 'card' | 'upi' | 'cod';
type Step = 1 | 2 | 3;

// Base user information
interface UserDetails {
  fullName: string;
  phone: string;
  email: string;
  houseNumber: string;
  landmark: string;
  streetAddress: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  address: string;
  // Optional saved payment info
  cardNumber?: string;
  cardExpiry?: string;
  cardholderName?: string;
}

// Complete form data for checkout
interface FormData {
  // User Details
  fullName: string;
  phone: string;
  email: string;
  houseNumber: string;
  landmark: string;
  streetAddress: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  address: string;
  
  // Payment Details
  paymentMethod: PaymentMethod;
  cardNumber: string;
  cardExpiry: string;
  cardholderName: string;
  expiryDate: string;
  cvv: string;
  
  // Scheduling Details
  preferredDate: string;
  preferredTime: string;
}

// Additional service add-on
interface AddOn {
  id: string;
  name: string;
  price: number;
  duration?: string;
}

// Order data structure
interface OrderData {
  userId: string;
  items: CartItem[];
  address: Omit<UserDetails, 'preferredDate' | 'preferredTime'>;
  scheduling: {
    date: string;
    time: string;
  };
  payment: {
    method: PaymentMethod;
    status: 'pending' | 'completed';
    subtotal: number;
    tax: number;
    total: number;
  };
  status: 'pending';
  createdAt: string;
}

// Scheduling data type
interface SchedulingFields {
  preferredDate: string;
  preferredTime: string;
}

// Toast notification component
const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -50 }}
      className={`fixed top-4 right-4 p-4 rounded-lg shadow-lg ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
      } text-white z-50`}
    >
      {message}
    </motion.div>
  );
};

// Loading Spinner Component
const LoadingSpinner = () => (
  <div className="flex justify-center items-center h-64">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
  </div>
);

// Helper functions
const calculateTotals = (cartItems: CartItem[]) => {
  const subtotal = cartItems.reduce((sum: number, item: CartItem) => {
    // Calculate base price
    let itemTotal = item.price * item.quantity;
    
    // Add addon prices if any
    if (item.addons && item.addons.length > 0) {
      const addonTotal = item.addons.reduce((addonSum: number, addon: AddOn) => addonSum + addon.price, 0);
      itemTotal += addonTotal * item.quantity;
    }
    
    return sum + itemTotal;
  }, 0);
  
  const tax = Math.round(subtotal * 0.18);
  const total = subtotal + tax;
  return { subtotal, tax, total };
};

// Main component
function CheckoutPage() {
  // Hooks
  const auth = useAuth();
  const cart = useCart();
  const navigate = useNavigate();

  // State declarations
  const [step, setStep] = useState<Step>(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);

  // Calculate order totals
  const { subtotal, tax, total } = calculateTotals(cart.cartItems);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              {/* Your cart items rendering */}
              {cart.cartItems.length > 0 ? (
                <div className="space-y-4">
                  {cart.cartItems.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">Your cart is empty</p>
              )}
            </motion.div>
          </div>
          {/* Order Summary Section */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-6 sticky top-6"
            >
              <h3 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h3>
              <div className="space-y-4">
                {cart.cartItems.length > 0 ? (
                  <div className="space-y-2">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal</span>
                      <span>₹{subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>GST (18%)</span>
                      <span>₹{tax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-200">
                      <span>Total</span>
                      <span>₹{total.toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center">No items in cart</p>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
