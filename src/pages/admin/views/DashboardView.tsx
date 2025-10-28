import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  ShoppingBag, 
  DollarSign, 
  Package,
  TrendingUp,
  Star,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import StatsCard from '../../../components/admin/StatsCard';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function DashboardView() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalServices: 0,
    pendingReviews: 0,
    newFeedback: 0,
    activeOrders: 0,
    completedOrders: 0,
  });

  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentFeedback, setRecentFeedback] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      console.log('Loading dashboard data...');

      // Load users count
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const totalUsers = usersSnapshot.size;
      console.log('Total users:', totalUsers);

      // Load orders
      const ordersSnapshot = await getDocs(collection(db, 'orders'));
      const orders = ordersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const totalOrders = orders.length;
      console.log('Total orders:', totalOrders);

      // Calculate revenue
      const totalRevenue = orders.reduce((sum, order: any) => {
        return sum + (order.payment?.total || order.totalAmount || 0);
      }, 0);
      console.log('Total revenue:', totalRevenue);

      // Count active and completed orders
      const activeOrders = orders.filter((o: any) => 
        ['pending', 'confirmed', 'in-progress'].includes(o.status)
      ).length;
      const completedOrders = orders.filter((o: any) => o.status === 'completed').length;
      console.log('Active orders:', activeOrders, 'Completed:', completedOrders);

      // Load services count
      const servicesSnapshot = await getDocs(collection(db, 'services'));
      const totalServices = servicesSnapshot.size;
      console.log('Total services:', totalServices);

      // Load pending reviews
      const reviewsQuery = query(collection(db, 'reviews'), where('status', '==', 'pending'));
      const reviewsSnapshot = await getDocs(reviewsQuery);
      const pendingReviews = reviewsSnapshot.size;
      console.log('Pending reviews:', pendingReviews);

      // Load new feedback (only count submissions less than 24 hours old)
      const feedbackQuery = query(collection(db, 'feedback'), where('status', '==', 'submitted'));
      const feedbackSnapshot = await getDocs(feedbackQuery);
      
      // Filter for truly new feedback (less than 24 hours old)
      const now = new Date().getTime();
      const oneDayInMs = 24 * 60 * 60 * 1000;
      const allFeedback = feedbackSnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      
      const trulyNewFeedback = allFeedback.filter((item: any) => {
        const createdAt = new Date(item.createdAt || 0).getTime();
        return (now - createdAt) < oneDayInMs;
      });
      
      const newFeedback = trulyNewFeedback.length;
      console.log('New feedback (less than 24h):', newFeedback);

      // Get recent orders (last 5)
      const sortedOrders = orders.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      }).slice(0, 5);

      // Get recent feedback (last 5, with isNew flag)
      const sortedFeedback = allFeedback.map((item: any) => {
        const createdAt = new Date(item.createdAt || 0).getTime();
        const isNew = (now - createdAt) < oneDayInMs;
        return { ...item, isNew };
      }).sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      }).slice(0, 5);

      setStats({
        totalUsers,
        totalOrders,
        totalRevenue,
        totalServices,
        pendingReviews,
        newFeedback,
        activeOrders,
        completedOrders,
      });

      setRecentOrders(sortedOrders);
      setRecentFeedback(sortedFeedback);

      console.log('Dashboard data loaded successfully!');
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      alert('Failed to load dashboard data: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome to your admin dashboard</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers.toLocaleString()}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Total Orders"
          value={stats.totalOrders.toLocaleString()}
          icon={ShoppingBag}
          color="green"
        />
        <StatsCard
          title="Total Revenue"
          value={`₹${stats.totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          color="purple"
        />
        <StatsCard
          title="Total Services"
          value={stats.totalServices.toLocaleString()}
          icon={Package}
          color="orange"
        />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Active Orders"
          value={stats.activeOrders.toLocaleString()}
          icon={TrendingUp}
          color="blue"
        />
        <StatsCard
          title="Completed Orders"
          value={stats.completedOrders.toLocaleString()}
          icon={ShoppingBag}
          color="green"
        />
        <StatsCard
          title="Pending Reviews"
          value={stats.pendingReviews.toLocaleString()}
          icon={Star}
          color="orange"
        />
        <StatsCard
          title="New Feedback"
          value={stats.newFeedback.toLocaleString()}
          icon={MessageSquare}
          color="purple"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order: any) => (
                <div 
                  key={order.id} 
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Order #{order.id.slice(-8)}</p>
                    <p className="text-sm text-gray-500">
                      {order.items?.length || 0} item(s) • ₹{order.payment?.total?.toLocaleString() || 0}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    order.status === 'completed' ? 'bg-green-100 text-green-700' :
                    order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {order.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Recent Feedback */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Feedback</h2>
          {recentFeedback.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No feedback yet</p>
          ) : (
            <div className="space-y-4">
              {recentFeedback.map((feedback: any) => (
                <div 
                  key={feedback.id} 
                  className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-purple-600" />
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-gray-900 truncate">{feedback.serviceName}</p>
                      {feedback.isNew && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse">
                          🔥 NEW
                        </span>
                      )}
                    </div>
                    <div className="flex items-center mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < (feedback.ratings?.overall || feedback.overallRating || 0)
                              ? 'text-yellow-400 fill-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="text-xs text-gray-500 ml-2">
                        {feedback.ratings?.overall || feedback.overallRating || 0}/5
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-6 text-white"
      >
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <Package className="h-8 w-8 mb-2" />
            <p className="font-medium">Add New Service</p>
            <p className="text-sm text-white/80">Create a new service listing</p>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <Star className="h-8 w-8 mb-2" />
            <p className="font-medium">Moderate Reviews</p>
            <p className="text-sm text-white/80">{stats.pendingReviews} pending reviews</p>
          </button>
          <button className="bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg p-4 text-left transition-colors">
            <MessageSquare className="h-8 w-8 mb-2" />
            <p className="font-medium">View Feedback</p>
            <p className="text-sm text-white/80">{stats.newFeedback} new feedback</p>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
