import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, 
  Search,
  Eye,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Layout,
  Gauge,
  FileText,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { collection, getDocs, query, orderBy, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import type { WebsiteFeedback } from '../../../types/admin';
import { useToast } from '../../../hooks/useToast';
import { ToastContainer } from '../../../components/Toast';

export default function WebsiteFeedbackView() {
  const [feedbacks, setFeedbacks] = useState<WebsiteFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedFeedback, setSelectedFeedback] = useState<WebsiteFeedback | null>(null);
  const toast = useToast();

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, 'feedback'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const feedbackData: WebsiteFeedback[] = [];
      
      querySnapshot.forEach((doc) => {
        feedbackData.push({
          id: doc.id,
          ...doc.data()
        } as WebsiteFeedback);
      });
      
      setFeedbacks(feedbackData);
    } catch (error) {
      console.error('Error fetching website feedbacks:', error);
      toast.error('Failed to fetch website feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const updateFeedbackStatus = async (id: string, status: string) => {
    try {
      const feedbackRef = doc(db, 'feedback', id);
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
    if (priorityFilter !== 'all' && feedback.priority !== priorityFilter) return false;
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        feedback.subject.toLowerCase().includes(query) ||
        feedback.message.toLowerCase().includes(query) ||
        (feedback.userName && feedback.userName.toLowerCase().includes(query)) ||
        (feedback.page && feedback.page.toLowerCase().includes(query))
      );
    }
    
    return true;
  });

  const stats = {
    total: feedbacks.length,
    new: feedbacks.filter(f => f.status === 'new').length,
    inProgress: feedbacks.filter(f => f.status === 'in_progress').length,
    resolved: feedbacks.filter(f => f.status === 'resolved').length,
    highPriority: feedbacks.filter(f => f.priority === 'high').length,
    ui: feedbacks.filter(f => f.category === 'ui_ux').length,
    performance: feedbacks.filter(f => f.category === 'performance').length,
    content: feedbacks.filter(f => f.category === 'content').length
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'ui_ux':
        return <Layout className="h-4 w-4" />;
      case 'performance':
        return <Gauge className="h-4 w-4" />;
      case 'content':
        return <FileText className="h-4 w-4" />;
      default:
        return <HelpCircle className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'ui_ux':
        return 'bg-purple-100 text-purple-800';
      case 'performance':
        return 'bg-yellow-100 text-yellow-800';
      case 'content':
        return 'bg-blue-100 text-blue-800';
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
      case 'reviewed':
        return (
          <span className="flex items-center space-x-1 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">
            <Eye className="h-3 w-3" />
            <span>Reviewed</span>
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
          <span className="flex items-center space-x-1 px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
            <XCircle className="h-3 w-3" />
            <span>Closed</span>
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-gray-100 text-gray-800'
    };
    
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${colors[priority as keyof typeof colors]}`}>
        {priority.toUpperCase()}
      </span>
    );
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

  const extractPageName = (url: string) => {
    try {
      const pathname = new URL(url).pathname;
      return pathname === '/' ? 'Home' : pathname.replace(/\//g, ' > ').trim();
    } catch {
      return url;
    }
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-green-600 rounded-xl">
              <Globe className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Website Feedback</h2>
              <p className="text-gray-600 mt-1">Feedback about website pages and features</p>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4 mt-6">
          <div className="bg-white rounded-xl p-4 border border-green-100">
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
            <div className="text-sm text-gray-600">High Priority</div>
            <div className="text-2xl font-bold text-red-600">{stats.highPriority}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-purple-100">
            <div className="text-sm text-gray-600">UI Issues</div>
            <div className="text-2xl font-bold text-purple-600">{stats.ui}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-yellow-100">
            <div className="text-sm text-gray-600">Performance</div>
            <div className="text-2xl font-bold text-yellow-600">{stats.performance}</div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="text-sm text-gray-600">Content</div>
            <div className="text-2xl font-bold text-blue-600">{stats.content}</div>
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
              placeholder="Search feedback by name, page, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Categories</option>
            <option value="navigation">Navigation</option>
            <option value="booking">Booking</option>
            <option value="payment">Payment</option>
            <option value="ui_ux">UI/UX</option>
            <option value="performance">Performance</option>
            <option value="content">Content</option>
            <option value="other">Other</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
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
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
            <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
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
                    
                    {getPriorityBadge(feedback.priority)}
                  </div>

                  {/* Subject */}
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{feedback.subject}</h3>
                  
                  {/* Page URL */}
                  {feedback.page && (
                    <div className="flex items-center space-x-2 mb-3">
                      <ExternalLink className="h-4 w-4 text-gray-400" />
                      <a 
                        href={feedback.page} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-indigo-600 hover:underline"
                      >
                        {extractPageName(feedback.page)}
                      </a>
                    </div>
                  )}

                  {/* Message */}
                  <p className="text-gray-700 mb-4">{feedback.message}</p>

                  {/* Meta Info */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Submitted by:</span>
                      <p className="font-medium text-gray-900">{feedback.userName || 'Anonymous'}</p>
                      {feedback.userEmail && (
                        <p className="text-xs text-gray-500">{feedback.userEmail}</p>
                      )}
                    </div>
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <p className="font-medium text-gray-900">{formatDate(feedback.createdAt)}</p>
                    </div>
                    {feedback.respondedAt && (
                      <div>
                        <span className="text-gray-600">Responded:</span>
                        <p className="font-medium text-green-600">{formatDate(feedback.respondedAt)}</p>
                      </div>
                    )}
                  </div>

                  {/* Browser/Device Info */}
                  {feedback.browser && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <span className="text-xs text-gray-600">Device: </span>
                      <span className="text-xs text-gray-900 capitalize">{feedback.deviceType} - {feedback.browser}</span>
                    </div>
                  )}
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
                  {feedback.page && (
                    <a
                      href={feedback.page}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 text-center"
                    >
                      Visit Page
                    </a>
                  )}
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
