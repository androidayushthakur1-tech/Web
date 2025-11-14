import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { ShoppingCart, Search, Calendar, DollarSign, User, MapPin, Clock, X, CheckCircle, XCircle, Eye } from 'lucide-react';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function OrdersView() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      console.log('Loading orders from Firestore...');
      const snapshot = await getDocs(collection(db, 'orders'));
      console.log('Orders snapshot size:', snapshot.size);
      const ordersData = snapshot.docs.map(doc => {
        console.log('Order data:', doc.id, doc.data());
        return {
          id: doc.id,
          ...doc.data()
        };
      });

      // Sort by created date (newest first)
      ordersData.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });

      console.log('Total orders loaded:', ordersData.length);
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
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Handler</th>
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
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.createdAt ? new Date(order.createdAt).toLocaleTimeString() : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{order.totalAmount || order.payment?.total || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(order.status || 'placed')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm">
                        {order.serviceProviderId || order.providerId ? (
                          <div>
                            <div className="font-medium text-gray-900">
                              {order.serviceProviderName || order.providerName || 'Provider'}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {order.serviceProviderId || order.providerId}
                            </div>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Not assigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => {
                            console.log('View button clicked for order:', order);
                            setSelectedOrder(order);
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
                      <p><span className="font-medium">Name:</span> {selectedOrder.customerName || selectedOrder.userName || selectedOrder.address?.fullName || 'N/A'}</p>
                      <p><span className="font-medium">Email:</span> {selectedOrder.customerEmail || selectedOrder.userEmail || selectedOrder.address?.email || 'N/A'}</p>
                      <p><span className="font-medium">Phone:</span> {selectedOrder.customerPhone || selectedOrder.userPhone || selectedOrder.address?.phone || 'N/A'}</p>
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
                      {selectedOrder.description && (
                        <p><span className="font-medium">Description:</span> {selectedOrder.description}</p>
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
                        {selectedOrder.bookingDate 
                          ? new Date(selectedOrder.bookingDate).toLocaleString() 
                          : selectedOrder.scheduledDate 
                            ? new Date(selectedOrder.scheduledDate).toLocaleString()
                            : 'Not scheduled'}
                      </p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <DollarSign className="h-4 w-4 mr-2" />
                        Total Amount
                      </h3>
                      <p className="text-lg font-bold text-primary-600">
                        ₹{selectedOrder.totalAmount || selectedOrder.payment?.total || 0}
                      </p>
                    </div>
                  </div>

                  {/* Address */}
                  {(selectedOrder.address || selectedOrder.serviceAddress) && (
                    <div className="bg-orange-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                        <MapPin className="h-5 w-5 mr-2" />
                        Service Address
                      </h3>
                      <div className="text-sm">
                        {typeof selectedOrder.address === 'object' ? (
                          <div className="space-y-1">
                            {selectedOrder.address.houseNumber && <p>{selectedOrder.address.houseNumber}</p>}
                            {selectedOrder.address.streetAddress && <p>{selectedOrder.address.streetAddress}</p>}
                            {selectedOrder.address.landmark && <p>Landmark: {selectedOrder.address.landmark}</p>}
                            {selectedOrder.address.city && selectedOrder.address.state && (
                              <p>{selectedOrder.address.city}, {selectedOrder.address.state}</p>
                            )}
                            {selectedOrder.address.pincode && <p>PIN: {selectedOrder.address.pincode}</p>}
                          </div>
                        ) : (
                          <p>{selectedOrder.address || selectedOrder.serviceAddress}</p>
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
                      <p><span className="font-medium">Created:</span> {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}</p>
                      {selectedOrder.updatedAt && (
                        <p><span className="font-medium">Last Updated:</span> {new Date(selectedOrder.updatedAt).toLocaleString()}</p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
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
                        {selectedOrder.status !== 'completed' && selectedOrder.status !== 'cancelled' && (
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
                        {selectedOrder.status !== 'cancelled' && (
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
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
