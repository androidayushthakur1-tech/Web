import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, Clock, MapPin, User, Phone, Mail, Package, XCircle, Home } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import PhonePeService from '../utils/phonepeService';

export default function OrderConfirmation() {
  const { user } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentVerified, setPaymentVerified] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get order ID from various sources
        const orderIdFromQuery = searchParams.get('orderId');
        const txnId = searchParams.get('txnId');
        const orderIdToFetch = orderIdFromQuery || id;

        console.log('=== Order Confirmation Loading ===');
        console.log('Order ID:', orderIdToFetch);
        console.log('Transaction ID:', txnId);

        if (!orderIdToFetch) {
          setError('No order ID provided');
          setLoading(false);
          return;
        }

        // Try to fetch order from Firestore
        const orderRef = doc(db, 'orders', orderIdToFetch);
        const orderSnap = await getDoc(orderRef);

        if (orderSnap.exists()) {
          const orderData: any = { id: orderSnap.id, ...orderSnap.data() };
          console.log('Order found:', orderData);
          setOrderDetails(orderData);

          // Handle payment verification for PhonePe
          if (orderData.payment?.method === 'phonepe' && txnId) {
            console.log('Verifying PhonePe payment...');
            const verification = await PhonePeService.verifyPayment(txnId);
            
            if (verification.success && verification.code === 'PAYMENT_SUCCESS') {
              console.log('Payment verified successfully');
              setPaymentVerified(true);
              
              // Clear cart only once
              const cartClearedKey = `cart_cleared_${orderIdToFetch}`;
              if (!localStorage.getItem(cartClearedKey)) {
                cart.clearCart();
                localStorage.setItem(cartClearedKey, 'true');
              }
            } else {
              console.log('Payment verification failed');
              setError('Payment verification failed');
            }
          } else if (orderData.payment?.method === 'cod') {
            // COD orders are automatically confirmed
            setPaymentVerified(true);
            const cartClearedKey = `cart_cleared_${orderIdToFetch}`;
            if (!localStorage.getItem(cartClearedKey)) {
              cart.clearCart();
              localStorage.setItem(cartClearedKey, 'true');
            }
          } else {
            // Other payment methods
            setPaymentVerified(true);
          }
        } else {
          console.error('Order not found');
          setError('Order not found');
        }
      } catch (err) {
        console.error('Error loading order:', err);
        setError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-lg shadow-lg p-12 text-center max-w-md w-full">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary-600 mx-auto"></div>
          <p className="mt-6 text-gray-600 font-medium">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (error || !orderDetails) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
        <div className="bg-white rounded-lg shadow-lg p-12 text-center max-w-md w-full">
          <XCircle className="h-20 w-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h2>
          <p className="text-gray-600 mb-8">{error || 'We couldn\'t find your order'}</p>
          <Link 
            to="/" 
            className="inline-flex items-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto"
      >
        {/* Success Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-lg p-8 mb-6 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <CheckCircle className="h-20 w-20 mx-auto mb-4" />
          </motion.div>
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-green-50 text-lg">Your booking has been successfully placed</p>
          <div className="mt-4 inline-block bg-white/20 backdrop-blur-sm px-6 py-2 rounded-full">
            <p className="text-sm font-medium">Order ID: #{orderDetails.id.slice(-8)}</p>
          </div>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          {/* Services Section */}
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
              <Package className="w-6 h-6 mr-2 text-primary-600" />
              Ordered Services
            </h2>
            <div className="space-y-4">
              {orderDetails.items?.map((item: any, index: number) => (
                <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                  <img
                    src={item.image || '/placeholder.jpg'}
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    <p className="text-sm text-gray-600">₹{item.price}</p>
                    {item.addons && item.addons.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Add-ons: {item.addons.map((a: any) => a.name).join(', ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scheduling Section */}
          {orderDetails.scheduling && (
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <Calendar className="w-6 h-6 mr-2 text-primary-600" />
                Scheduling
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium text-gray-900">{orderDetails.scheduling.date}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Time</p>
                    <p className="font-medium text-gray-900">{orderDetails.scheduling.time}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Address Section */}
          {orderDetails.address && (
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <MapPin className="w-6 h-6 mr-2 text-primary-600" />
                Service Address
              </h2>
              <div className="space-y-2 text-gray-700">
                <p className="font-medium">{orderDetails.address.fullName}</p>
                <p>{orderDetails.address.phone}</p>
                <p className="text-gray-600">
                  {[
                    orderDetails.address.houseNumber,
                    orderDetails.address.streetAddress,
                    orderDetails.address.landmark,
                    orderDetails.address.city,
                    orderDetails.address.state,
                    orderDetails.address.pincode
                  ].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>
          )}

          {/* Payment Section */}
          {orderDetails.payment && (
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Payment Summary</h2>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal</span>
                  <span>₹{orderDetails.payment.subtotal?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>GST (18%)</span>
                  <span>₹{orderDetails.payment.tax?.toLocaleString()}</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary-600">₹{orderDetails.payment.total?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600 pt-2">
                  <span>Payment Method</span>
                  <span className="font-medium uppercase">{orderDetails.payment.method}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Next Steps */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-3">What's Next?</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-start">
              <CheckCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>You'll receive a confirmation call within 2 hours</span>
            </li>
            <li className="flex items-start">
              <CheckCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Our professional will arrive at the scheduled time</span>
            </li>
            <li className="flex items-start">
              <CheckCircle className="w-5 h-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
              <span>Track your order in My Account section</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            to="/account?tab=orders"
            className="flex-1 bg-primary-600 text-white text-center py-3 px-6 rounded-lg hover:bg-primary-700 transition-colors font-medium"
          >
            View My Orders
          </Link>
          <Link
            to="/services"
            className="flex-1 bg-white text-primary-600 border-2 border-primary-600 text-center py-3 px-6 rounded-lg hover:bg-primary-50 transition-colors font-medium"
          >
            Book More Services
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
