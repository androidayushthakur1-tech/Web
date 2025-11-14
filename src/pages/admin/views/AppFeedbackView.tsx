import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Smartphone, 
  Star, 
  Bug,
  Lightbulb,
  MessageSquare,
  TrendingDown,
  Zap,
  Search,
  Filter,
  Calendar,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { collection, getDocs, query, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import type { AppFeedback } from '../../../types/admin';
import { useToast } from '../../../hooks/useToast';
import { ToastContainer } from '../../../components/Toast';

export default function AppFeedbackView() {
  const [feedbacks, setFeedbacks] = useState<AppFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<AppFeedback | null>(null);
  const toast = useToast();

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, 'platformFeedback'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const feedbackData: AppFeedback[] = [];
      
      querySnapshot.forEach((doc) => {
        feedbackData.push({
          id: doc.id,
          ...doc.data()
        } as AppFeedback);
      });
      
      setFeedbacks(feedbackData);
    } catch (error) {
      console.error('Error fetching app feedbacks:', error);
      toast.error('Failed to fetch app feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const updateFeedbackStatus = async (id: string, status: string) => {
    try {
      const feedbackRef = doc(db, 'platformFeedback', id);
      await updateDoc(feedbackRef, {
        status,
        ...(status === 'resolved' && { resolvedAt: new Date().toISOString() })
      });
      
      setFeedbacks(feedbacks.map(f => 
        f.id === id ? { ...f, status: status as any } : f
      ));
      
      toast.success(`Feedback marked as ${status}`);
    } catch (error) {
      console.error('Error updating feedback status:', error);
      toast.error('Failed to update status');
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    if (categoryFilter !== 'all' && feedback.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && feedback.status !== statusFilter) return false;
    if (platformFilter !== 'all' && feedback.platform !== platformFilter) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        feedback.subject.toLowerCase().includes(query) ||
        feedback.message.toLowerCase().includes(query) ||
        (feedback.userName && feedback.userName.toLowerCase().includes(query))
      );
    }
    
    return true;
  });

  const stats = {
    total: feedbacks.length,
    new: feedbacks.filter(f => f.status === 'new').length,
    inProgress: feedbacks.filter(f => f.status === 'in_progress').length,
    resolved: feedbacks.filter(f => f.status === 'resolved').length,
    avgRating: feedbacks.length > 0 
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : '0',
    bugs: feedbacks.filter(f => f.category === 'bug').length,
    features: feedbacks.filter(f => f.category === 'feature_request').length
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'bug':
        return <Bug className="h-4 w-4" />;
      case 'feature_request':
        return <Lightbulb className="h-4 w-4" />;
      case 'performance':
        return <Zap className="h-4 w-4" />;
      case 'ui_ux':
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'bug':
        return 'bg-red-100 text-red-800';
      case 'feature_request':
        return 'bg-blue-100 text-blue-800';
      case 'performance':
        return 'bg-yellow-100 text-yellow-800';
      case 'ui_ux':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return (
          <span className="flex items-center space-x-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            <AlertCircle className="h-3 w-3" />
            <span>New</span>
          </span>
        );
      case 'in_progress':
        return (
          <span className="flex items-center space-x-1 px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
            <Clock className="h-3 w-3" />
            <span>In Progress</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            <CheckCircle className="h-3 w-3" />
            <span>Resolved</span>
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Closed</span>
        );
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'text-red-600 font-bold';
      case 'high':
        return 'text-orange-600 font-semibold';
      case 'medium':
        return 'text-yellow-600';
      default:
        return 'text-gray-600';
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-2xl p-6 border border-indigo-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-indigo-600 rounded-xl">
              <Smartphone className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">App Feedback</h2>
              <p className="text-gray-600 mt-1">Feedback from mobile app users (iOS & Android)</p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
          <div className="bg-white rounded-xl p-4 border border-indigo-100">
            <div className="text-sm text-gray-600">Total</div>
            <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-gray-600">New</div>
            <div className="text-2xl font-bold text-blue-600">{stats.new}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-yellow-100">
            <div className="text-sm text-gray-600">In Progress</div>
            <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-green-100">
            <div className="text-sm text-gray-600">Resolved</div>
            <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-red-100">
            <div className="text-sm text-gray-600">Bugs</div>
            <div className="text-2xl font-bold text-red-600">{stats.bugs}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-purple-100">
            <div className="text-sm text-gray-600">Features</div>
            <div className="text-2xl font-bold text-purple-600">{stats.features}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search feedback..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Platform Filter */}
          <select
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Platforms</option>
            <option value="ios">iOS</option>
            <option value="android">Android</option>
          </select>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Categories</option>
            <option value="bug">Bugs</option>
            <option value="feature_request">Feature Requests</option>
            <option value="performance">Performance</option>
            <option value="ui_ux">UI/UX</option>
            <option value="general">General</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <Smartphone className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No feedback found</p>
          </div>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <motion.div
              key={feedback.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {/* Header */}
                  <div className="flex items-center flex-wrap gap-3 mb-3">
                    <span className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-sm ${getCategoryColor(feedback.category)}`}>
                      {getCategoryIcon(feedback.category)}
                      <span className="capitalize">{feedback.category.replace('_', ' ')}</span>
                    </span>
                    
                    {getStatusBadge(feedback.status)}
                    
                    <span className={`text-sm ${getPriorityColor(feedback.priority)}`}>
                      {feedback.priority.toUpperCase()}
                    </span>
                    
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-lg capitalize">
                      {feedback.platform}
                    </span>
                  </div>

                  {/* Content */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feedback.subject}</h3>
                  <p className="text-gray-700 mb-4">{feedback.message}</p>

                  {/* Meta Info */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">User:</span>
                      <p className="font-medium text-gray-900">{feedback.userName || 'Anonymous'}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">App Version:</span>
                      <p className="font-medium text-gray-900">{feedback.appVersion}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Rating:</span>
                      <div className="flex items-center space-x-1">
                        {[...Array(feedback.rating)].map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <p className="font-medium text-gray-900">{formatDate(feedback.createdAt)}</p>
                    </div>
                  </div>

                  {/* Device Info */}
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <span className="text-xs text-gray-600">Device: </span>
                    <span className="text-xs text-gray-900">{feedback.deviceInfo}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-2">
                  {feedback.status !== 'resolved' && (
                    <>
                      {feedback.status === 'new' && (
                        <button
                          onClick={() => updateFeedbackStatus(feedback.id, 'in_progress')}
                          className="px-4 py-2 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700"
                        >
                          Start Working
                        </button>
                      )}
                      {feedback.status === 'in_progress' && (
                        <button
                          onClick={() => updateFeedbackStatus(feedback.id, 'resolved')}
                          className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                        >
                          Mark Resolved
                        </button>
                      )}
                    </>
                  )}
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50">
                    View Details
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Results Count */}
      {!loading && filteredFeedbacks.length > 0 && (
        <div className="text-center text-sm text-gray-600">
          Showing {filteredFeedbacks.length} of {feedbacks.length} feedback items
        </div>
      )}
    </div>
  );
}
