import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  Star, 
  ThumbsUp, 
  ThumbsDown,
  User,
  Calendar,
  Filter,
  Search,
  Eye,
  Flag,
  CheckCircle,
  XCircle,
  TrendingUp,
  Award
} from 'lucide-react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import type { CustomerFeedback } from '../../../types/admin';
import { useToast } from '../../../hooks/useToast';
import { ToastContainer } from '../../../components/Toast';

export default function CustomerFeedbackView() {
  const [feedbacks, setFeedbacks] = useState<CustomerFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<'all' | '5' | '4' | '3' | '2' | '1'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'hidden' | 'flagged'>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<CustomerFeedback | null>(null);
  const toast = useToast();

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, 'customerFeedbacks'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const feedbackData: CustomerFeedback[] = [];
      
      querySnapshot.forEach((doc) => {
        feedbackData.push({
          id: doc.id,
          ...doc.data()
        } as CustomerFeedback);
      });
      
      setFeedbacks(feedbackData);
    } catch (error) {
      console.error('Error fetching customer feedbacks:', error);
      toast.error('Failed to fetch customer feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedbacks = feedbacks.filter(feedback => {
    // Rating filter
    if (ratingFilter !== 'all' && feedback.rating !== parseInt(ratingFilter)) {
      return false;
    }
    
    // Status filter
    if (statusFilter !== 'all' && feedback.status !== statusFilter) {
      return false;
    }
    
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        feedback.customerName.toLowerCase().includes(query) ||
        feedback.providerName.toLowerCase().includes(query) ||
        feedback.serviceName.toLowerCase().includes(query) ||
        feedback.review.toLowerCase().includes(query)
      );
    }
    
    return true;
  });

  const stats = {
    total: feedbacks.length,
    averageRating: feedbacks.length > 0 
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : '0',
    positive: feedbacks.filter(f => f.rating >= 4).length,
    negative: feedbacks.filter(f => f.rating <= 2).length,
    wouldRecommend: feedbacks.length > 0
      ? ((feedbacks.filter(f => f.wouldRecommend).length / feedbacks.length) * 100).toFixed(0)
      : '0'
  };

  const ratingDistribution = {
    5: feedbacks.filter(f => f.rating === 5).length,
    4: feedbacks.filter(f => f.rating === 4).length,
    3: feedbacks.filter(f => f.rating === 3).length,
    2: feedbacks.filter(f => f.rating === 2).length,
    1: feedbacks.filter(f => f.rating === 1).length,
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

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating === 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Active</span>;
      case 'hidden':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">Hidden</span>;
      case 'flagged':
        return <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">Flagged</span>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <MessageSquare className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Customer Feedback</h2>
              <p className="text-gray-600 mt-1">Reviews from customers about service providers</p>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-6">
          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-yellow-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.averageRating} ⭐</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Positive</p>
                <p className="text-2xl font-bold text-green-600">{stats.positive}</p>
              </div>
              <ThumbsUp className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-red-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Negative</p>
                <p className="text-2xl font-bold text-red-600">{stats.negative}</p>
              </div>
              <ThumbsDown className="h-8 w-8 text-red-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-purple-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Would Recommend</p>
                <p className="text-2xl font-bold text-purple-600">{stats.wouldRecommend}%</p>
              </div>
              <Award className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div className="bg-white rounded-xl p-4 mt-4 border border-blue-100">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Rating Distribution</h3>
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => (
              <div key={rating} className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-600 w-8">{rating}★</span>
                <div className="flex-1 bg-gray-200 rounded-full h-4">
                  <div
                    className={`h-4 rounded-full ${
                      rating >= 4 ? 'bg-green-500' : rating === 3 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{
                      width: `${feedbacks.length > 0 ? (ratingDistribution[rating as keyof typeof ratingDistribution] / feedbacks.length) * 100 : 0}%`
                    }}
                  />
                </div>
                <span className="text-sm text-gray-600 w-12 text-right">
                  {ratingDistribution[rating as keyof typeof ratingDistribution]}
                </span>
              </div>
            ))}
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
              placeholder="Search by customer, provider, service, or review..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Rating Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
            <option value="flagged">Flagged</option>
          </select>
        </div>
      </div>

      {/* Feedbacks Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-200">
            <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No feedback found</p>
            <p className="text-gray-500 text-sm mt-2">
              {searchQuery || ratingFilter !== 'all' || statusFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Customer feedback will appear here'}
            </p>
          </div>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <motion.div
              key={feedback.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{feedback.customerName}</h3>
                    <p className="text-sm text-gray-600">{feedback.customerEmail}</p>
                  </div>
                </div>
                {getStatusBadge(feedback.status)}
              </div>

              {/* Rating */}
              <div className="flex items-center space-x-2 mb-3">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < feedback.rating
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className={`text-lg font-bold ${getRatingColor(feedback.rating)}`}>
                  {feedback.rating}.0
                </span>
              </div>

              {/* Service Info */}
              <div className="bg-gray-50 rounded-lg p-3 mb-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Service:</span>
                    <p className="font-medium text-gray-900">{feedback.serviceName}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Provider:</span>
                    <p className="font-medium text-gray-900">{feedback.providerName}</p>
                  </div>
                </div>
              </div>

              {/* Detailed Ratings */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="text-sm">
                  <span className="text-gray-600">Quality:</span>
                  <div className="flex items-center space-x-1">
                    {[...Array(feedback.serviceQuality)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-gray-600">Professional:</span>
                  <div className="flex items-center space-x-1">
                    {[...Array(feedback.professionalism)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-gray-600">Punctuality:</span>
                  <div className="flex items-center space-x-1">
                    {[...Array(feedback.punctuality)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
                <div className="text-sm">
                  <span className="text-gray-600">Value:</span>
                  <div className="flex items-center space-x-1">
                    {[...Array(feedback.valueForMoney)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                </div>
              </div>

              {/* Review */}
              <p className="text-gray-700 mb-4 text-sm line-clamp-3">{feedback.review}</p>

              {/* Recommendation */}
              {feedback.wouldRecommend && (
                <div className="flex items-center space-x-2 text-sm text-green-600 mb-4">
                  <CheckCircle className="h-4 w-4" />
                  <span>Would recommend this provider</span>
                </div>
              )}

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Calendar className="h-4 w-4" />
                  <span>{formatDate(feedback.createdAt)}</span>
                </div>
                <button
                  onClick={() => setSelectedFeedback(feedback)}
                  className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Eye className="h-4 w-4" />
                  <span>View Details</span>
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Results Count */}
      {!loading && filteredFeedbacks.length > 0 && (
        <div className="text-center text-sm text-gray-600">
          Showing {filteredFeedbacks.length} of {feedbacks.length} reviews
        </div>
      )}
    </div>
  );
}
