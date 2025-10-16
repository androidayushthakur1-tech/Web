import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Calendar, Clock, MapPin, User, Phone, Mail, Package } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function OrderConfirmation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        // First try to get from localStorage (for just-placed orders)
        const lastOrderId = localStorage.getItem('lastOrderId');
        const lastOrderData = localStorage.getItem('lastOrderData');
        
        if (lastOrderId && lastOrderData && (!id || id === lastOrderId)) {
          const orderData = JSON.parse(lastOrderData);
          setOrderDetails({ id: lastOrderId, ...orderData });
          
          // Clear localStorage after loading
          localStorage.removeItem('lastOrderId');
          localStorage.removeItem('lastOrderData');
          setLoading(false);
          return;
        }

        // If id is provided, fetch from Firestore
        if (id && user) {
          const orderRef = doc(db, 'orders', id);
          const orderSnap = await getDoc(orderRef);
          
          if (orderSnap.exists()) {
            setOrderDetails({ id: orderSnap.id, ...orderSnap.data() });
          } else {
            console.error('Order not found');
            navigate('/account?tab=orders');
          }
        } else {
          navigate('/');
        }
      } catch (error) {
        console.error('Error fetching order:', error);
        navigate('/account?tab=orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [id, user, navigate]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!orderDetails) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <p className="text-gray-600">Order not found.</p>
          <Link to="/account?tab=orders" className="text-primary-600 hover:underline mt-4 inline-block">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-lg shadow-lg overflow-hidden"
      >
        {/* Success Header */}
        <div className="p-6 bg-gradient-to-r from-green-500 to-green-600 text-white text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-green-100">Your booking has been successfully placed.</p>
          <p className="text-lg font-medium mt-3 bg-white/20 backdrop-blur-sm rounded-lg py-2 px-4 inline-block">
            Order ID: #{orderDetails.id?.slice(-8)}
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Ordered Items */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 flex items-center">
              <Package className="h-5 w-5 mr-2" />
              Ordered Services
            </h2>
            <div className="space-y-3">
              {orderDetails.items?.map((item: any, index: number) => (
                <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                    {item.addons && item.addons.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        Add-ons: {item.addons.join(', ')}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-primary-600">₹{item.price?.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Booking Schedule */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Booking Schedule</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Service Date</p>
                  <p className="text-gray-900 font-medium">{orderDetails.scheduling?.date}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg">
                <Clock className="h-6 w-6 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">Service Time</p>
                  <p className="text-gray-900 font-medium">{orderDetails.scheduling?.time}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Customer Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Name</p>
                  <p className="text-gray-900">{orderDetails.address?.fullName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="text-gray-900">{orderDetails.address?.phone}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 md:col-span-2">
                <Mail className="h-5 w-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-900">{orderDetails.address?.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Service Address */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Service Address</h2>
            <div className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
              <MapPin className="h-5 w-5 text-gray-400 mt-1" />
              <div>
                {orderDetails.address?.houseNumber && (
                  <p className="text-gray-900">{orderDetails.address.houseNumber}</p>
                )}
                {orderDetails.address?.streetAddress && (
                  <p className="text-gray-900">{orderDetails.address.streetAddress}</p>
                )}
                {orderDetails.address?.landmark && (
                  <p className="text-gray-600 text-sm">Near: {orderDetails.address.landmark}</p>
                )}
                <p className="text-gray-600 mt-1">
                  {orderDetails.address?.city}, {orderDetails.address?.state} - {orderDetails.address?.pincode}
                </p>
                {orderDetails.address?.country && (
                  <p className="text-gray-600">{orderDetails.address.country}</p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Summary */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Payment Summary</h2>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal:</span>
                <span>₹{orderDetails.payment?.subtotal?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Tax & Fees:</span>
                <span>₹{orderDetails.payment?.tax?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Payment Method:</span>
                <span className="capitalize">{orderDetails.payment?.method}</span>
              </div>
              <div className="border-t pt-2 flex justify-between text-lg font-semibold text-gray-900">
                <span>Total Amount:</span>
                <span className="text-primary-600">₹{orderDetails.payment?.total?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-gray-50 border-t space-y-4">
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/account?tab=orders"
              className="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700 transition-colors text-center font-medium"
            >
              View My Orders
            </Link>
            <Link
              to="/"
              className="bg-white text-gray-700 px-6 py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-center font-medium"
            >
              Back to Home
            </Link>
          </div>
          <p className="text-center text-sm text-gray-600">
            A confirmation has been sent to <span className="font-medium">{orderDetails.address?.email}</span>
          </p>
          <p className="text-center text-xs text-gray-500">
            You can track your order status in the "My Orders" section of your account.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
