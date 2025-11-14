import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { 
  ShoppingCart, Search, Calendar, DollarSign, User, MapPin, Clock, X, 
  CheckCircle, XCircle, Eye, UserCog, Package, CreditCard, Plus, 
  AlertCircle, Lock, Star, Phone, Mail, Image as ImageIcon 
} from 'lucide-react';
import LoadingSpinner from '../../../components/LoadingSpinner';

interface ServiceProvider {
  id: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  profileImage?: string;
  businessName?: string;
  rating?: number;
  totalReviews?: number;
}

interface CustomerReview {
  orderId: string;
  userId: string;
  userName: string;
  rating: number;
  review: string;
  createdAt: any;
}

interface Order {
  id: string;
  userId: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  serviceName: string;
  serviceId?: string;
  category?: string;
  status: 'placed' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'pending';
  payment: {
    method: 'card' | 'upi' | 'phonepe' | 'pas';
    status: 'pending' | 'completed';
    subtotal: number;
    total: number;
    serviceAmount?: number;
    transactionId?: string;
  };
  items?: Array<{
    name: string;
    price: number;
    quantity: number;
    addons?: Array<{
      name: string;
      price: number;
    }>;
  }>;
  additionalServices?: Array<{
    name: string;
    price: number;
  }>;
  scheduling?: {
    date: string;
    time: string;
  };
  address?: any;
  createdAt: any;
  acceptedAt?: any;
  confirmedAt?: any;
  completedAt?: any;
  cancelledAt?: any;
  acceptedBy?: string;
  completedBy?: string;
  serviceProviderId?: string;
  customerRating?: number;
  customerReview?: string;
  cancelReason?: string;
}

export default function OrdersViewNew() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [providerDetails, setProviderDetails] = useState<ServiceProvider | null>(null);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [loadingProvider, setLoadingProvider] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);
  const [orderReviews, setOrderReviews] = useState<CustomerReview[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (selectedOrder) {
      const providerId = selectedOrder.completedBy || selectedOrder.acceptedBy || selectedOrder.serviceProviderId;
      if (providerId) {
        fetchProviderDetails(providerId);
      }
      fetchUserDetails(selectedOrder.userId);
      fetchOrderReviews(selectedOrder.id);
    }
  }, [selectedOrder]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'orders'));
      
      const ordersData = await Promise.all(snapshot.docs.map(async (orderDoc) => {
        const orderData = orderDoc.data();
        
        // Fetch user info
        let userName = orderData.userName;
        let userEmail = orderData.userEmail;
        let userPhone = orderData.userPhone;
        
        if (orderData.userId && !userName) {
          try {
            const userDoc = await getDoc(doc(db, 'users', orderData.userId));
            if (userDoc.exists()) {
              const userData = userDoc.data();
              userName = userData.fullName || userData.displayName || 'N/A';
              userEmail = userData.email || 'N/A';
              userPhone = userData.phoneNumber || 'N/A';
            }
          } catch (err) {
            console.error('Error fetching user:', err);
          }
        }
        
        // Fetch service info
        let serviceName = orderData.serviceName;
        let category = orderData.category;
        
        if (!serviceName && orderData.serviceId) {
          try {
            const serviceDoc = await getDoc(doc(db, 'services', orderData.serviceId));
            if (serviceDoc.exists()) {
              const serviceData = serviceDoc.data();
              serviceName = serviceData.name || serviceData.title || 'N/A';
              category = serviceData.category || serviceData.categoryName || category;
            }
          } catch (err) {
            console.error('Error fetching service:', err);
          }
        }

        return {
          id: orderDoc.id,
          ...orderData,
          userName,
          userEmail,
          userPhone,
          serviceName: serviceName || orderData.items?.[0]?.name || 'N/A',
          category: category || 'N/A'
        } as Order;
      }));

      // Sort by creation date (newest first)
      ordersData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt || 0);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime();
      });

      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProviderDetails = async (providerId: string) => {
    try {
      setLoadingProvider(true);
      const providerDoc = await getDoc(doc(db, 'serviceProviders', providerId));
      
      if (providerDoc.exists()) {
        const data = providerDoc.data();
        setProviderDetails({
          id: providerDoc.id,
          fullName: data.fullName || data.name || 'N/A',
          email: data.email || 'N/A',
          phoneNumber: data.phoneNumber || data.phone || 'N/A',
          profileImage: data.profileImage || data.photo || '',
          businessName: data.businessName || '',
          rating: data.rating || 0,
          totalReviews: data.totalReviews || 0
        });
      } else {
        setProviderDetails(null);
      }
    } catch (error) {
      console.error('Error fetching provider:', error);
      setProviderDetails(null);
    } finally {
      setLoadingProvider(false);
    }
  };

  const fetchUserDetails = async (userId: string) => {
    try {
      setLoadingUser(true);
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        setUserDetails({ id: userDoc.id, ...userDoc.data() });
      } else {
        setUserDetails(null);
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      setUserDetails(null);
    } finally {
      setLoadingUser(false);
    }
  };

  const fetchOrderReviews = async (orderId: string) => {
    try {
      setLoadingReviews(true);
      const reviews: CustomerReview[] = [];

      // Fetch from customerFeedbacks collection
      const feedbackQuery = query(
        collection(db, 'customerFeedbacks'),
        where('orderId', '==', orderId)
      );
      const feedbackSnapshot = await getDocs(feedbackQuery);
      
      feedbackSnapshot.forEach(doc => {
        const data = doc.data();
        reviews.push({
          orderId: data.orderId,
          userId: data.userId,
          userName: data.userName || 'Anonymous',
          rating: data.overallRating || data.rating || 0,
          review: data.positivePoints || data.review || '',
          createdAt: data.createdAt
        });
      });

      setOrderReviews(reviews);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      setOrderReviews([]);
    } finally {
      setLoadingReviews(false);
    }
  };

  const formatDate = (date: any) => {
    if (!date) return 'N/A';
    const dateObj = date?.toDate ? date.toDate() : new Date(date);
    return dateObj.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      placed: 'bg-blue-100 text-blue-800',
      confirmed: 'bg-cyan-100 text-cyan-800',
      active: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      pending: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: { [key: string]: string } = {
      card: 'Card',
      upi: 'UPI',
      phonepe: 'PhonePe',
      pas: 'Pay After Service'
    };
    return labels[method] || method;
  };

  const calculateTotalWithAddons = (order: Order) => {
    let total = order.payment.total || 0;
    
    // Add additional services if any
    if (order.additionalServices && order.additionalServices.length > 0) {
      const additionalTotal = order.additionalServices.reduce((sum, service) => sum + (service.price || 0), 0);
      total += additionalTotal;
    }
    
    return total;
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Orders Management</h1>
          <p className="text-gray-600 mt-1">View and manage all customer orders</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-lg shadow-sm">
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-2xl font-bold text-primary-600">{orders.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by Order ID, Customer, Service, Email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            <option value="placed">Placed</option>
            <option value="confirmed">Confirmed</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Payment
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    #{order.id.slice(0, 8)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{order.userName || 'N/A'}</div>
                    <div className="text-xs text-gray-500">{order.userEmail || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900">{order.serviceName}</div>
                    {order.category && (
                      <div className="text-xs text-gray-500">{order.category}</div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-900">
                        {getPaymentMethodLabel(order.payment.method)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        order.payment.status === 'completed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.payment.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{calculateTotalWithAddons(order).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-primary-600 hover:text-primary-800 flex items-center gap-1"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredOrders.length === 0 && (
            <div className="text-center py-12">
              <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No orders found</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
                  <p className="text-sm text-gray-500">Order ID: #{selectedOrder.id}</p>
                </div>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Order Status & Timeline */}
                <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Order Status</h3>
                    <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(selectedOrder.status)}`}>
                      {selectedOrder.status.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-600">Placed</p>
                      <p className="font-medium text-gray-900">{formatDate(selectedOrder.createdAt)}</p>
                    </div>
                    {selectedOrder.confirmedAt && (
                      <div>
                        <p className="text-gray-600">Confirmed</p>
                        <p className="font-medium text-gray-900">{formatDate(selectedOrder.confirmedAt)}</p>
                      </div>
                    )}
                    {selectedOrder.acceptedAt && (
                      <div>
                        <p className="text-gray-600">Accepted</p>
                        <p className="font-medium text-gray-900">{formatDate(selectedOrder.acceptedAt)}</p>
                      </div>
                    )}
                    {selectedOrder.completedAt && (
                      <div>
                        <p className="text-gray-600">Completed</p>
                        <p className="font-medium text-gray-900">{formatDate(selectedOrder.completedAt)}</p>
                      </div>
                    )}
                    {selectedOrder.cancelledAt && (
                      <div>
                        <p className="text-gray-600">Cancelled</p>
                        <p className="font-medium text-gray-900">{formatDate(selectedOrder.cancelledAt)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Customer Information */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-primary-600" />
                    Customer Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium text-gray-900">{selectedOrder.userName || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium text-gray-900">{selectedOrder.userEmail || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium text-gray-900">{selectedOrder.userPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">User ID</p>
                      <p className="font-medium text-gray-900 text-xs">{selectedOrder.userId}</p>
                    </div>
                  </div>
                </div>

                {/* Service Provider Information */}
                {(selectedOrder.acceptedBy || selectedOrder.completedBy || selectedOrder.serviceProviderId) && (
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <UserCog className="h-5 w-5 text-primary-600" />
                      Service Provider Information
                    </h3>
                    
                    {loadingProvider ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                      </div>
                    ) : providerDetails ? (
                      <div className="space-y-4">
                        {/* Provider Profile */}
                        <div className="flex items-start gap-4">
                          {providerDetails.profileImage ? (
                            <img
                              src={providerDetails.profileImage}
                              alt={providerDetails.fullName}
                              className="h-16 w-16 rounded-full object-cover border-2 border-primary-200"
                            />
                          ) : (
                            <div className="h-16 w-16 rounded-full bg-primary-100 flex items-center justify-center">
                              <User className="h-8 w-8 text-primary-600" />
                            </div>
                          )}
                          
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold text-gray-900">{providerDetails.fullName}</p>
                              {providerDetails.rating && providerDetails.rating > 0 && (
                                <div className="flex items-center gap-1">
                                  <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                                  <span className="text-sm text-gray-600">
                                    {providerDetails.rating.toFixed(1)} ({providerDetails.totalReviews || 0} reviews)
                                  </span>
                                </div>
                              )}
                            </div>
                            {providerDetails.businessName && (
                              <p className="text-sm text-gray-600">{providerDetails.businessName}</p>
                            )}
                          </div>
                        </div>

                        {/* Provider Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                          <div>
                            <p className="text-sm text-gray-600">Provider ID</p>
                            <p className="font-medium text-gray-900 text-xs">{providerDetails.id}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-600">Email</p>
                              <p className="font-medium text-gray-900">{providerDetails.email}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <div>
                              <p className="text-sm text-gray-600">Phone</p>
                              <p className="font-medium text-gray-900">{providerDetails.phoneNumber}</p>
                            </div>
                          </div>
                          {selectedOrder.acceptedBy && (
                            <div>
                              <p className="text-sm text-gray-600">Role</p>
                              <p className="font-medium text-green-600">Accepted Service</p>
                            </div>
                          )}
                          {selectedOrder.completedBy && (
                            <div>
                              <p className="text-sm text-gray-600">Completed By</p>
                              <p className="font-medium text-blue-600">
                                {selectedOrder.completedBy === providerDetails.id ? 'This Provider' : 'Different Provider'}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500 text-center py-4">No provider assigned yet</p>
                    )}
                  </div>
                )}

                {/* Service Details */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Package className="h-5 w-5 text-primary-600" />
                    Service Details
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Service Name</p>
                      <p className="font-medium text-gray-900">{selectedOrder.serviceName}</p>
                    </div>
                    
                    {selectedOrder.category && (
                      <div>
                        <p className="text-sm text-gray-600">Category</p>
                        <p className="font-medium text-gray-900">{selectedOrder.category}</p>
                      </div>
                    )}

                    {/* Items with Addons */}
                    {selectedOrder.items && selectedOrder.items.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-2">Order Items</p>
                        <div className="space-y-2">
                          {selectedOrder.items.map((item, index) => (
                            <div key={index} className="bg-gray-50 rounded-lg p-3">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium text-gray-900">{item.name}</p>
                                  <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                  
                                  {/* Addons */}
                                  {item.addons && item.addons.length > 0 && (
                                    <div className="mt-2 ml-4 space-y-1">
                                      <p className="text-xs text-gray-500 font-medium">Add-ons:</p>
                                      {item.addons.map((addon, addonIndex) => (
                                        <div key={addonIndex} className="flex items-center gap-2 text-xs">
                                          <Plus className="h-3 w-3 text-primary-600" />
                                          <span className="text-gray-700">{addon.name}</span>
                                          <span className="text-gray-600">+₹{addon.price}</span>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <p className="font-semibold text-gray-900">₹{item.price * item.quantity}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Additional Services Added During Service */}
                    {selectedOrder.additionalServices && selectedOrder.additionalServices.length > 0 && (
                      <div className="border-t border-gray-200 pt-4">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="h-4 w-4 text-orange-500" />
                          <p className="text-sm text-gray-600 font-medium">Additional Services (Added During Service)</p>
                        </div>
                        <div className="space-y-2">
                          {selectedOrder.additionalServices.map((service, index) => (
                            <div key={index} className="bg-orange-50 rounded-lg p-3 flex justify-between items-center">
                              <p className="text-gray-900">{service.name}</p>
                              <p className="font-semibold text-orange-600">+₹{service.price}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Scheduling */}
                    {selectedOrder.scheduling && (
                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-600">Scheduled Date</p>
                            <p className="font-medium text-gray-900">{selectedOrder.scheduling.date}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <div>
                            <p className="text-sm text-gray-600">Scheduled Time</p>
                            <p className="font-medium text-gray-900">{selectedOrder.scheduling.time}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Information */}
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary-600" />
                    Payment Information
                  </h3>
                  
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Payment Method</p>
                        <p className="font-medium text-gray-900">{getPaymentMethodLabel(selectedOrder.payment.method)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Payment Status</p>
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          selectedOrder.payment.status === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {selectedOrder.payment.status}
                        </span>
                      </div>
                    </div>

                    {selectedOrder.payment.transactionId && (
                      <div>
                        <p className="text-sm text-gray-600">Transaction ID</p>
                        <p className="font-mono text-sm text-gray-900">{selectedOrder.payment.transactionId}</p>
                      </div>
                    )}

                    {/* Price Breakdown */}
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Service Amount</span>
                        <span className="text-gray-900">₹{(selectedOrder.payment.serviceAmount || selectedOrder.payment.subtotal || 0).toFixed(2)}</span>
                      </div>
                      
                      {selectedOrder.additionalServices && selectedOrder.additionalServices.length > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Additional Services</span>
                          <span className="text-orange-600">
                            +₹{selectedOrder.additionalServices.reduce((sum, s) => sum + s.price, 0).toFixed(2)}
                          </span>
                        </div>
                      )}
                      
                      <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold">
                        <span className="text-gray-900">Total Amount</span>
                        <span className="text-primary-600 text-lg">₹{calculateTotalWithAddons(selectedOrder).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Service Address */}
                {selectedOrder.address && (
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary-600" />
                      Service Address
                    </h3>
                    <div className="text-gray-700">
                      {selectedOrder.address.houseNumber && <p>{selectedOrder.address.houseNumber}</p>}
                      {selectedOrder.address.streetAddress && <p>{selectedOrder.address.streetAddress}</p>}
                      {selectedOrder.address.landmark && <p className="text-sm text-gray-600">Near: {selectedOrder.address.landmark}</p>}
                      <p>
                        {selectedOrder.address.city}, {selectedOrder.address.state} {selectedOrder.address.pincode}
                      </p>
                      {selectedOrder.address.country && <p>{selectedOrder.address.country}</p>}
                    </div>
                  </div>
                )}

                {/* Customer Review for this Order */}
                {(selectedOrder.customerRating || selectedOrder.customerReview || orderReviews.length > 0) && (
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Star className="h-5 w-5 text-primary-600" />
                      Customer Feedback for this Order
                    </h3>
                    
                    {loadingReviews ? (
                      <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Direct review from order */}
                        {(selectedOrder.customerRating || selectedOrder.customerReview) && (
                          <div className="bg-yellow-50 rounded-lg p-4">
                            {selectedOrder.customerRating && (
                              <div className="flex items-center gap-2 mb-2">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-5 w-5 ${
                                      i < selectedOrder.customerRating!
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="font-semibold text-gray-900">{selectedOrder.customerRating}/5</span>
                              </div>
                            )}
                            {selectedOrder.customerReview && (
                              <p className="text-gray-700">{selectedOrder.customerReview}</p>
                            )}
                          </div>
                        )}

                        {/* Reviews from customerFeedbacks collection */}
                        {orderReviews.map((review, index) => (
                          <div key={index} className="bg-blue-50 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <p className="font-medium text-gray-900">{review.userName}</p>
                              <div className="flex items-center gap-2">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="font-semibold text-gray-900">{review.rating}/5</span>
                              </div>
                            </div>
                            <p className="text-gray-700">{review.review}</p>
                            <p className="text-xs text-gray-500 mt-2">{formatDate(review.createdAt)}</p>
                          </div>
                        ))}

                        {!selectedOrder.customerRating && !selectedOrder.customerReview && orderReviews.length === 0 && (
                          <p className="text-gray-500 text-center py-4">No customer feedback yet</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Cancellation Information */}
                {selectedOrder.status === 'cancelled' && selectedOrder.cancelReason && (
                  <div className="border border-red-200 bg-red-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-red-900 mb-2 flex items-center gap-2">
                      <XCircle className="h-5 w-5" />
                      Cancellation Reason
                    </h3>
                    <p className="text-red-800">{selectedOrder.cancelReason}</p>
                    {selectedOrder.cancelledAt && (
                      <p className="text-sm text-red-600 mt-2">Cancelled on: {formatDate(selectedOrder.cancelledAt)}</p>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
