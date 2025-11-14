import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, updateDoc, doc, getDoc } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { ShoppingCart, Search, Calendar, DollarSign, User, MapPin, Clock, X, CheckCircle, XCircle, Eye, UserCog, Package, CreditCard, Plus, AlertCircle, Lock } from 'lucide-react';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function OrdersView() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [providerDetails, setProviderDetails] = useState<any>(null);
  const [loadingProvider, setLoadingProvider] = useState(false);

  // Helper function to safely render any value (prevents object rendering errors)
  const safeRender = (value: any, fallback: string = 'N/A'): string => {
    if (value === null || value === undefined) return fallback;
    if (typeof value === 'object') {
      console.warn('⚠️ Attempted to render object:', value);
      return fallback;
    }
    return String(value);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Fetch service provider details when order is selected
  useEffect(() => {
    // Check acceptedBy first (primary field), then fall back to serviceProviderId
    const providerId = selectedOrder?.acceptedBy || selectedOrder?.serviceProviderId;
    if (providerId) {
      fetchProviderDetails(providerId);
    } else {
      setProviderDetails(null);
    }
  }, [selectedOrder]);

  const fetchProviderDetails = async (providerId: string) => {
    if (!providerId) {
      setProviderDetails(null);
      return;
    }
    
    try {
      setLoadingProvider(true);
      const providerDoc = await getDoc(doc(db, 'serviceProviders', providerId));
      
      if (providerDoc.exists()) {
        const data = providerDoc.data();
        setProviderDetails({ id: providerDoc.id, ...data });
      } else {
        setProviderDetails(null);
      }
    } catch (error) {
      console.error('Error fetching provider details:', error);
      setProviderDetails(null);
    } finally {
      setLoadingProvider(false);
    }
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'orders'));
      
      // Enrich orders with category from services collection
      const ordersData = await Promise.all(snapshot.docs.map(async (orderDoc) => {
        const orderData = orderDoc.data();
        console.log('Order data:', orderDoc.id, orderData);
        
        let category = orderData.category;
        let serviceName = orderData.serviceName;
        
        // If category is missing and serviceId exists, fetch from services collection
        if (!category && orderData.serviceId) {
          try {
            const serviceDoc = await getDoc(doc(db, 'services', orderData.serviceId));
            if (serviceDoc.exists()) {
              const serviceData = serviceDoc.data();
              category = serviceData.category || serviceData.categoryName || 'N/A';
              if (!serviceName) {
                serviceName = serviceData.name || serviceData.title || serviceName;
              }
            }
          } catch (err) {
            console.error('Error fetching service category for order:', orderDoc.id, err);
          }
        }
        
        // Flatten all nested objects to prevent rendering errors
        const flattenedOrder: any = {
          id: orderDoc.id,
          ...orderData,
          category: category || 'N/A',
          serviceName: serviceName || orderData.items?.[0]?.name || 'N/A'
        };

        // Convert Firebase Timestamps to ISO strings to prevent object rendering errors
        const timestampFields = ['createdAt', 'updatedAt', 'acceptedAt', 'scheduledDate', 'bookingDate', 'cancelledAt', 'completedAt'];
        timestampFields.forEach(field => {
          if (flattenedOrder[field]?.toDate) {
            flattenedOrder[field] = flattenedOrder[field].toDate().toISOString();
          }
        });

        // Flatten payment object
        if (flattenedOrder.payment && typeof flattenedOrder.payment === 'object') {
          flattenedOrder.paymentMethod = flattenedOrder.payment.method;
          flattenedOrder.paymentStatus = flattenedOrder.payment.status;
          flattenedOrder.paymentTotal = flattenedOrder.payment.total || flattenedOrder.payment.amount;
          flattenedOrder.serviceAmount = flattenedOrder.payment.serviceAmount;
          flattenedOrder.transactionId = flattenedOrder.payment.transactionId;
          delete flattenedOrder.payment;
        }

        // Flatten scheduling object
        if (flattenedOrder.scheduling && typeof flattenedOrder.scheduling === 'object') {
          flattenedOrder.schedulingDate = flattenedOrder.scheduling.date;
          flattenedOrder.schedulingTime = flattenedOrder.scheduling.time;
          delete flattenedOrder.scheduling;
        }

        // Flatten address object
        if (flattenedOrder.address && typeof flattenedOrder.address === 'object') {
          const addr = flattenedOrder.address;
          const addressParts = [
            addr.streetAddress,
            addr.landmark,
            addr.city,
            addr.state,
            addr.pincode
          ].filter(Boolean);
          flattenedOrder.fullAddress = addressParts.join(', ');
          flattenedOrder.streetAddress = addr.streetAddress;
          flattenedOrder.landmark = addr.landmark;
          flattenedOrder.city = addr.city;
          flattenedOrder.state = addr.state;
          flattenedOrder.pincode = addr.pincode;
          flattenedOrder.customerEmail = flattenedOrder.customerEmail || addr.email;
          flattenedOrder.customerPhone = flattenedOrder.customerPhone || addr.phone;
          delete flattenedOrder.address;
        }

        // Ensure additionalServices is an array, not an object
        if (flattenedOrder.additionalServices) {
          if (!Array.isArray(flattenedOrder.additionalServices)) {
            // Try to convert object to array
            if (typeof flattenedOrder.additionalServices === 'object') {
              flattenedOrder.additionalServices = Object.values(flattenedOrder.additionalServices);
            } else {
              flattenedOrder.additionalServices = [];
            }
          }
          // Ensure each item in array is properly formatted
          flattenedOrder.additionalServices = flattenedOrder.additionalServices.map((service: any) => {
            if (typeof service === 'string') {
              return { name: service, price: 0 };
            }
            return {
              name: service.name || service.serviceName || 'Additional Service',
              price: service.price || service.amount || 0,
              description: service.description || '',
              addedBy: service.addedBy || 'provider',
              isPaid: service.isPaid !== undefined ? service.isPaid : true
            };
          });
        }

        return flattenedOrder;
      }));

      // Sort by created date (newest first)
      ordersData.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });

      console.log('Total orders loaded:', ordersData.length);
      console.log('Sample order with category:', ordersData[0]);
      setOrders(ordersData);
    } catch (error) {
      console.error('Error loading orders:', error);
      alert('Failed to load orders: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: 'placed' | 'pending' | 'confirmed' | 'completed' | 'cancelled') => {
    try {
      setActionLoading(true);
      await updateDoc(doc(db, 'orders', orderId), {
        status,
        updatedAt: new Date().toISOString()
      });
      await loadOrders();
      alert(`Order status updated to ${status}`);
      // Reload the page data to reflect the change
      window.location.reload();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status: ' + (error as Error).message);
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      placed: 'bg-blue-100 text-blue-800',
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-indigo-100 text-indigo-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const filteredOrders = orders.filter((order: any) => {
    // Default status to 'placed' if not set
    const orderStatus = order.status || 'placed';
    
    if (statusFilter !== 'all' && orderStatus !== statusFilter) return false;
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    
    // Get customer info from various possible locations
    const customerName = order.customerName || order.userName || order.address?.fullName || '';
    const customerEmail = order.customerEmail || order.userEmail || order.address?.email || '';
    const serviceName = order.serviceName || order.items?.[0]?.name || '';
    
    return (
      order.id?.toLowerCase().includes(search) ||
      serviceName.toLowerCase().includes(search) ||
      customerName.toLowerCase().includes(search) ||
      customerEmail.toLowerCase().includes(search)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Orders Management</h1>
        <p className="text-gray-600 mt-1">View and manage customer orders</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('placed')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'placed'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Placed
            </button>
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'pending'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setStatusFilter('confirmed')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'confirmed'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Confirmed
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                statusFilter === 'completed'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Completed
            </button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'No orders have been placed yet'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredOrders.map((order: any) => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div 
                          className="text-sm font-medium text-gray-900 cursor-pointer hover:text-primary-600 transition-colors"
                          title={`Full Order ID: ${order.id} (Click to copy)`}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(order.id || '');
                            alert('Order ID copied to clipboard!');
                          }}
                        >
                          #{order.id?.slice(-8) || 'N/A'}
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(order.id || '');
                            alert('Full Order ID copied: ' + order.id);
                          }}
                          className="text-gray-400 hover:text-primary-600 transition-colors"
                          title="Copy full Order ID"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.customerName || order.userName || order.address?.fullName || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.customerEmail || order.userEmail || order.address?.email || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{order.serviceName || order.items?.[0]?.name || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {(() => {
                          if (!order.createdAt) return 'N/A';
                          try {
                            // Handle Firebase Timestamp
                            const date = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
                            return date.toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            });
                          } catch (e) {
                            return 'Invalid Date';
                          }
                        })()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {(() => {
                          if (!order.createdAt) return '';
                          try {
                            const date = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
                            return date.toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit'
                            });
                          } catch (e) {
                            return '';
                          }
                        })()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{order.totalAmount || order.paymentTotal || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status || 'placed')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            try {
                              console.log('🔍 Viewing order details:', order.id);
                              console.log('📋 Raw order data:', order);
                              
                              // Orders are already flattened from loadOrders, so just use them directly
                              // Only need to ensure no nested objects remain
                              const cleanedOrder = JSON.parse(JSON.stringify(order));
                              
                              console.log('✅ Cleaned order data:', cleanedOrder);
                              setSelectedOrder(cleanedOrder);
                            } catch (error) {
                              console.error('❌ Error preparing order details:', error);
                              alert('Error loading order details. Please refresh and try again.');
                            }
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="View Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Details Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {(() => {
                // Safety check - ensure selectedOrder exists and has required data
                if (!selectedOrder || !selectedOrder.id) {
                  console.error('❌ Invalid order data:', selectedOrder);
                  return (
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Error</h2>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800">
                          Invalid order data. Please try refreshing the page.
                        </p>
                      </div>
                    </div>
                  );
                }
                
                try {
                  return (
                    <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Details</h2>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-600">Order ID:</span>
                      <div className="flex items-center gap-2">
                        <span 
                          className="font-mono bg-gray-100 px-3 py-1 rounded text-gray-900 border border-gray-200 text-sm cursor-pointer hover:bg-gray-200 transition-colors"
                          title="Click to copy full Order ID"
                          onClick={() => {
                            navigator.clipboard.writeText(selectedOrder.id || '');
                            alert('Full Order ID copied: ' + selectedOrder.id);
                          }}
                        >
                          {selectedOrder.id || 'N/A'}
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedOrder.id || '');
                            alert('Full Order ID copied to clipboard!');
                          }}
                          className="text-gray-400 hover:text-primary-600 transition-colors p-1"
                          title="Copy Order ID"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Status */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">Current Status</h3>
                    {getStatusBadge(selectedOrder.status || 'placed')}
                  </div>

                  {/* Customer Information */}
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      Customer Information
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Name:</span> {selectedOrder.customerName || selectedOrder.userName || 'N/A'}</p>
                      <p><span className="font-medium">Email:</span> {selectedOrder.customerEmail || selectedOrder.userEmail || selectedOrder.email || 'N/A'}</p>
                      <p><span className="font-medium">Phone:</span> {selectedOrder.customerPhone || selectedOrder.userPhone || 'N/A'}</p>
                    </div>
                  </div>

                  {/* Service Details */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      Service Details
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Service:</span> {selectedOrder.serviceName || selectedOrder.items?.[0]?.name || 'N/A'}</p>
                      <p><span className="font-medium">Category:</span> {selectedOrder.category || 'N/A'}</p>
                      {selectedOrder.description && typeof selectedOrder.description === 'string' && (
                        <p><span className="font-medium">Description:</span> {selectedOrder.description}</p>
                      )}
                    </div>
                  </div>

                  {/* Service Provider Details - Show for confirmed/completed orders */}
                  {(() => {
                    const shouldShowProvider = selectedOrder.status === 'confirmed' || selectedOrder.status === 'completed';
                    console.log('📋 Should show provider section?', shouldShowProvider, 'Status:', selectedOrder.status);
                    
                    if (!shouldShowProvider) return null;
                    
                    return (
                    <div className="bg-indigo-50 rounded-lg p-4 border-l-4 border-indigo-500">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <UserCog className="h-5 w-5 mr-2 text-indigo-600" />
                        Service Provider Details
                      </h3>
                      {loadingProvider ? (
                        <div className="flex items-center justify-center py-4">
                          <LoadingSpinner />
                        </div>
                      ) : providerDetails || selectedOrder.serviceProvider ? (
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {providerDetails?.name || selectedOrder.serviceProvider?.name || 'N/A'}</p>
                          <p><span className="font-medium">Email:</span> {providerDetails?.email || selectedOrder.serviceProvider?.email || 'N/A'}</p>
                          <p><span className="font-medium">Phone:</span> {providerDetails?.phone || selectedOrder.serviceProvider?.phone || 'N/A'}</p>
                          {(providerDetails?.specialization || selectedOrder.serviceProvider?.specialization) && (
                            <div>
                              <span className="font-medium">Specialization:</span>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {(providerDetails?.specialization || selectedOrder.serviceProvider?.specialization || []).map((spec: any, idx: number) => (
                                  <span key={idx} className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs">
                                    {typeof spec === 'string' ? spec : (spec?.name || 'Service')}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                          {(providerDetails?.rating !== undefined || selectedOrder.serviceProvider?.rating !== undefined) && (
                            <p>
                              <span className="font-medium">Rating:</span> ⭐ {((providerDetails?.rating || selectedOrder.serviceProvider?.rating) || 0).toFixed(1)}
                            </p>
                          )}
                          {(providerDetails?.completedServices !== undefined || selectedOrder.serviceProvider?.completedServices !== undefined) && (
                            <p>
                              <span className="font-medium">Completed Services:</span> {providerDetails?.completedServices || selectedOrder.serviceProvider?.completedServices || 0}
                            </p>
                          )}
                          {(providerDetails?.experience || selectedOrder.serviceProvider?.experience) && (
                            <p>
                              <span className="font-medium">Experience:</span> {providerDetails?.experience || selectedOrder.serviceProvider?.experience}
                            </p>
                          )}
                          {providerDetails?.address && (
                            <p>
                              <span className="font-medium">Address:</span> {
                                typeof providerDetails.address === 'string' 
                                  ? providerDetails.address 
                                  : providerDetails.address.streetAddress || providerDetails.address.city || 'N/A'
                              }
                            </p>
                          )}
                          {selectedOrder.acceptedAt && (
                            <p>
                              <span className="font-medium">Accepted At:</span> {
                                (() => {
                                  try {
                                    return new Date(selectedOrder.acceptedAt).toLocaleString();
                                  } catch (e) {
                                    return 'Invalid date';
                                  }
                                })()
                              }
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                          <p className="text-sm text-amber-800 flex items-center">
                            <AlertCircle className="h-4 w-4 mr-2" />
                            No service provider has been assigned to this order yet. Please assign a provider to proceed.
                          </p>
                        </div>
                      )}
                    </div>
                    );
                  })()}

                  {/* Additional Services */}
                  {selectedOrder.additionalServices && selectedOrder.additionalServices.length > 0 && (
                    <div className="bg-amber-50 rounded-lg p-4 border-l-4 border-amber-500">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <Plus className="h-5 w-5 mr-2 text-amber-600" />
                        Additional Services Recommended
                      </h3>
                      <div className="space-y-3">
                        {selectedOrder.additionalServices.map((service: any, index: number) => (
                          <div key={index} className="bg-white rounded-lg p-3 border border-amber-200">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-medium text-gray-900">
                                  {typeof service === 'object' ? (service.name || 'Additional Service') : String(service)}
                                </p>
                                {service.description && typeof service.description === 'string' && (
                                  <p className="text-xs text-gray-600 mt-1">{service.description}</p>
                                )}
                              </div>
                              <span className="text-sm font-semibold text-gray-900">
                                ₹{typeof service === 'object' ? (service.price || 0) : 0}
                              </span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-xs text-gray-500">
                                Added by: {service.addedBy === 'provider' ? 'Service Provider' : 'Customer'}
                              </span>
                              {service.isPaid !== undefined && (
                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                  service.isPaid 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-red-100 text-red-800'
                                }`}>
                                  {service.isPaid ? '✓ Paid' : '✗ Unpaid'}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-amber-200">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-900">Additional Services Total:</span>
                            <span className="font-bold text-gray-900">
                              ₹{selectedOrder.additionalServices.reduce((sum: number, s: any) => sum + (s.price || 0), 0)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Payment Details */}
                  <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <CreditCard className="h-5 w-5 mr-2 text-green-600" />
                      Payment Details
                    </h3>
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Service Amount</p>
                          <p className="font-semibold text-gray-900">
                            ₹{selectedOrder.serviceAmount || selectedOrder.totalAmount || 0}
                          </p>
                        </div>
                        {selectedOrder.additionalServices && selectedOrder.additionalServices.length > 0 && (
                          <div>
                            <p className="text-gray-600">Additional Services</p>
                            <p className="font-semibold text-gray-900">
                              ₹{selectedOrder.additionalServices.reduce((sum: number, s: any) => sum + (s.price || 0), 0)}
                            </p>
                          </div>
                        )}
                      </div>
                      
                      <div className="pt-3 border-t border-green-200">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-gray-900">Total Amount:</span>
                          <span className="text-xl font-bold text-green-600">
                            ₹{selectedOrder.totalAmount || selectedOrder.paymentTotal || 0}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-green-200 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Payment Method:</span>
                          <span className="font-medium">{selectedOrder.paymentMethod || 'Not specified'}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">Payment Status:</span>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            selectedOrder.paymentStatus === 'paid'
                              ? 'bg-green-100 text-green-800' 
                              : selectedOrder.paymentStatus === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {(selectedOrder.paymentStatus || 'pending').toUpperCase()}
                          </span>
                        </div>
                        {selectedOrder.transactionId && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Transaction ID:</span>
                            <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">
                              {selectedOrder.transactionId}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Unpaid Additional Services Warning */}
                      {selectedOrder.additionalServices && 
                       selectedOrder.additionalServices.some((s: any) => s.isPaid === false) && (
                        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                          <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <p className="font-medium text-red-900">Unpaid Additional Services</p>
                            <p className="text-red-700 mt-1">
                              Some additional services have not been paid yet. Total unpaid: ₹
                              {selectedOrder.additionalServices
                                .filter((s: any) => s.isPaid === false)
                                .reduce((sum: number, s: any) => sum + (s.price || 0), 0)}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <Calendar className="h-4 w-4 mr-2" />
                        Date & Time
                      </h3>
                      <p className="text-sm">
                        {(() => {
                          // Try multiple date field formats
                          let dateValue = null;
                          
                          // Check flattened scheduling fields
                          if (selectedOrder.schedulingDate && selectedOrder.schedulingTime) {
                            const dateStr = `${selectedOrder.schedulingDate}T${selectedOrder.schedulingTime}`;
                            dateValue = new Date(dateStr);
                          }
                          // Check bookingDate
                          else if (selectedOrder.bookingDate) {
                            if (typeof selectedOrder.bookingDate === 'string') {
                              dateValue = new Date(selectedOrder.bookingDate);
                            } else if (selectedOrder.bookingDate.toDate) {
                              dateValue = selectedOrder.bookingDate.toDate();
                            } else {
                              dateValue = new Date(selectedOrder.bookingDate);
                            }
                          }
                          // Check scheduledDate
                          else if (selectedOrder.scheduledDate) {
                            if (selectedOrder.scheduledDate.toDate) {
                              dateValue = selectedOrder.scheduledDate.toDate();
                            } else {
                              dateValue = new Date(selectedOrder.scheduledDate);
                            }
                          }
                          // Check preferredDate and preferredTime
                          else if (selectedOrder.preferredDate) {
                            const timeStr = selectedOrder.preferredTime || '00:00';
                            const dateStr = `${selectedOrder.preferredDate}T${timeStr}`;
                            dateValue = new Date(dateStr);
                          }
                          
                          // Return formatted date or fallback
                          if (dateValue && !isNaN(dateValue.getTime())) {
                            return dateValue.toLocaleString('en-IN', {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            });
                          }
                          return 'Not scheduled';
                        })()}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <DollarSign className="h-4 w-4 mr-2" />
                        Total Amount
                      </h3>
                      <p className="text-lg font-bold text-primary-600">
                        ₹{selectedOrder.totalAmount || selectedOrder.paymentTotal || 0}
                      </p>
                    </div>
                  </div>

                  {/* Address */}
                  {(selectedOrder.fullAddress || selectedOrder.streetAddress || selectedOrder.serviceAddress) && (
                    <div className="bg-orange-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <MapPin className="h-5 w-5 mr-2" />
                        Service Address
                      </h3>
                      <div className="text-sm">
                        {selectedOrder.fullAddress || selectedOrder.streetAddress ? (
                          <div className="space-y-1">
                            {selectedOrder.houseNumber && <p>{selectedOrder.houseNumber}</p>}
                            {selectedOrder.streetAddress && <p>{selectedOrder.streetAddress}</p>}
                            {selectedOrder.landmark && <p>Landmark: {selectedOrder.landmark}</p>}
                            {selectedOrder.city && selectedOrder.state && (
                              <p>{selectedOrder.city}, {selectedOrder.state}</p>
                            )}
                            {selectedOrder.pincode && <p>PIN: {selectedOrder.pincode}</p>}
                          </div>
                        ) : typeof selectedOrder.serviceAddress === 'string' ? (
                          <p>{selectedOrder.serviceAddress}</p>
                        ) : (
                          <p>N/A</p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Timeline */}
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                      <Clock className="h-5 w-5 mr-2" />
                      Timeline
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Created:</span> {(() => {
                        if (!selectedOrder.createdAt) return 'N/A';
                        try {
                          const date = selectedOrder.createdAt.toDate ? selectedOrder.createdAt.toDate() : new Date(selectedOrder.createdAt);
                          return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
                        } catch (e) {
                          return 'Invalid Date';
                        }
                      })()}</p>
                      {selectedOrder.updatedAt && (
                        <p><span className="font-medium">Last Updated:</span> {(() => {
                          try {
                            const date = selectedOrder.updatedAt.toDate ? selectedOrder.updatedAt.toDate() : new Date(selectedOrder.updatedAt);
                            return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
                          } catch (e) {
                            return 'Invalid Date';
                          }
                        })()}</p>
                      )}
                      {selectedOrder.cancelledAt && (
                        <p><span className="font-medium">Cancelled:</span> {(() => {
                          try {
                            const date = selectedOrder.cancelledAt.toDate ? selectedOrder.cancelledAt.toDate() : new Date(selectedOrder.cancelledAt);
                            return date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
                          } catch (e) {
                            return 'Invalid Date';
                          }
                        })()}</p>
                      )}
                    </div>
                  </div>

                  {/* Cancellation Details - Show if order is cancelled */}
                  {selectedOrder.status === 'cancelled' && (
                    <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                      <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                        <XCircle className="h-5 w-5 mr-2 text-red-600" />
                        Cancellation Details
                      </h3>
                      <div className="space-y-2 text-sm">
                        {selectedOrder.cancelReason && typeof selectedOrder.cancelReason === 'string' && (
                          <p><span className="font-medium">Reason:</span> {selectedOrder.cancelReason}</p>
                        )}
                        {selectedOrder.cancelledBy && (
                          <p><span className="font-medium">Cancelled By:</span> {
                            selectedOrder.cancelledBy === 'system' ? '🤖 System (Automatic)' : 
                            selectedOrder.cancelledBy === 'admin' ? '👤 Admin' : 
                            selectedOrder.cancelledBy === 'customer' ? '👤 Customer' : 
                            selectedOrder.cancelledBy
                          }</p>
                        )}
                        {selectedOrder.cancelledFrom && (
                          <p><span className="font-medium">Cancelled From:</span> {
                            selectedOrder.cancelledFrom === 'company' ? '🏢 Company Side' : 
                            selectedOrder.cancelledFrom === 'customer' ? '👤 Customer Side' : 
                            selectedOrder.cancelledFrom
                          }</p>
                        )}
                        {selectedOrder.autoCancel && (
                          <div className="mt-2 p-2 bg-amber-100 border border-amber-300 rounded">
                            <p className="text-xs text-amber-800 flex items-center">
                              <AlertCircle className="h-4 w-4 mr-1" />
                              This order was automatically cancelled due to expired booking time.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons - Only show if order is not completed or cancelled */}
                  {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' ? (
                    <div className="space-y-4 pt-6 border-t border-gray-200">
                      {/* Status Update Dropdown */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Change Order Status
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedOrder.status !== 'placed' && (
                            <button
                              onClick={() => {
                                updateOrderStatus(selectedOrder.id, 'placed');
                                setSelectedOrder(null);
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50 transition-colors text-sm"
                            >
                              Mark as Placed
                            </button>
                          )}
                          {selectedOrder.status !== 'pending' && (
                            <button
                              onClick={() => {
                                updateOrderStatus(selectedOrder.id, 'pending');
                                setSelectedOrder(null);
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 font-medium disabled:opacity-50 transition-colors text-sm"
                            >
                              Mark as Pending
                            </button>
                          )}
                          {selectedOrder.status !== 'confirmed' && (
                            <button
                              onClick={() => {
                                updateOrderStatus(selectedOrder.id, 'confirmed');
                                setSelectedOrder(null);
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium disabled:opacity-50 transition-colors text-sm"
                            >
                              <CheckCircle className="h-4 w-4 inline mr-1" />
                              Confirm Order
                            </button>
                          )}
                          {selectedOrder.status !== 'completed' && (
                            <button
                              onClick={() => {
                                updateOrderStatus(selectedOrder.id, 'completed');
                                setSelectedOrder(null);
                              }}
                              disabled={actionLoading}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:opacity-50 transition-colors text-sm"
                            >
                              <CheckCircle className="h-4 w-4 inline mr-1" />
                              Mark Completed
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to cancel this order?')) {
                                updateOrderStatus(selectedOrder.id, 'cancelled');
                                setSelectedOrder(null);
                              }
                            }}
                            disabled={actionLoading}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50 transition-colors text-sm"
                          >
                            <XCircle className="h-4 w-4 inline mr-1" />
                            Cancel Order
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-6 border-t border-gray-200">
                      <div className="bg-gray-100 rounded-lg p-4 flex items-start gap-3">
                        <Lock className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {selectedOrder.status === 'completed' ? 'Order Completed' : 'Order Cancelled'}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {selectedOrder.status === 'completed' 
                              ? 'This order has been completed and can no longer be modified.'
                              : 'This order has been cancelled and can no longer be modified.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
                  );
                } catch (error) {
                  console.error('Error rendering order details:', error);
                  return (
                    <div className="p-6">
                      <div className="flex items-center justify-between mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Error Loading Order</h2>
                        <button
                          onClick={() => setSelectedOrder(null)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>
                      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <p className="text-red-800">
                          There was an error loading this order's details. Please try again or contact support if the issue persists.
                        </p>
                        <p className="text-sm text-red-600 mt-2">
                          Error: {error instanceof Error ? error.message : 'Unknown error'}
                        </p>
                      </div>
                    </div>
                  );
                }
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
