import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import { MessageSquare, Star, Search, ThumbsUp, ThumbsDown, X } from 'lucide-react';
import LoadingSpinner from '../../../components/LoadingSpinner';

export default function FeedbackView() {
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);

  useEffect(() => {
    loadFeedback();
  }, []);

  const loadFeedback = async () => {
    try {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'feedback'));
      const feedbackData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate if feedback is new (less than 24 hours old)
      const now = new Date().getTime();
      const oneDayInMs = 24 * 60 * 60 * 1000;

      const processedFeedback = feedbackData.map((item: any) => {
        const createdAt = new Date(item.createdAt || 0).getTime();
        const isNew = (now - createdAt) < oneDayInMs;
        
        return {
          ...item,
          isNew, // Add isNew flag for display
          displayStatus: isNew && item.status === 'submitted' ? 'submitted' : 
                        item.status === 'submitted' ? 'reviewed' : 
                        item.status
        };
      });

      // Sort by created date (newest first)
      processedFeedback.sort((a: any, b: any) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();
        return dateB - dateA;
      });

      setFeedback(processedFeedback);
    } catch (error) {
      console.error('Error loading feedback:', error);
      alert('Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  const filteredFeedback = feedback.filter((item: any) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      item.serviceName?.toLowerCase().includes(search) ||
      item.userName?.toLowerCase().includes(search) ||
      item.positivePoints?.toLowerCase().includes(search) ||
      item.negativePoints?.toLowerCase().includes(search)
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
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customer Feedback</h1>
          <p className="text-gray-600 mt-1">Private feedback from completed orders</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search feedback..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Feedback List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredFeedback.length === 0 ? (
          <div className="col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
            <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No feedback found</h3>
            <p className="text-gray-600">
              {searchTerm
                ? 'Try adjusting your search terms'
                : 'No customer feedback has been submitted yet'}
            </p>
          </div>
        ) : (
          filteredFeedback.map((item: any) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm border-2 border-gray-100 hover:border-primary-200 p-6 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => setSelectedFeedback(item)}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-gray-100">
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{item.serviceName}</h3>
                  <div className="flex items-center gap-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="font-medium">Order:</span> 
                      <span className="font-mono bg-gray-100 px-2 py-0.5 rounded">#{item.orderId || 'N/A'}</span>
                    </span>
                    <span>•</span>
                    <span>{new Date(item.createdAt).toLocaleDateString('en-IN', { 
                      day: '2-digit', 
                      month: 'short', 
                      year: 'numeric' 
                    })}</span>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < (item.ratings?.overall || item.overallRating || 0)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-2xl font-bold text-primary-600">
                    {(item.ratings?.overall || item.overallRating || 0).toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Customer Info */}
              <div className="mb-4 pb-4 border-b border-gray-100">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-500 mb-0.5">Customer</p>
                    <p className="font-medium text-gray-900">{item.userName || 'Anonymous'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-0.5">Email</p>
                    <p className="font-medium text-gray-900 truncate">{item.userEmail || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Ratings Grid */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
                  <p className="text-xs text-blue-700 font-medium mb-1">Service Quality</p>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-blue-600 fill-blue-600" />
                    <span className="text-lg font-bold text-blue-900">{item.ratings?.serviceQuality || item.serviceQuality || 0}</span>
                    <span className="text-sm text-blue-600">/5</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200">
                  <p className="text-xs text-purple-700 font-medium mb-1">Professionalism</p>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-purple-600 fill-purple-600" />
                    <span className="text-lg font-bold text-purple-900">{item.ratings?.professionalism || item.professionalismRating || 0}</span>
                    <span className="text-sm text-purple-600">/5</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
                  <p className="text-xs text-green-700 font-medium mb-1">Punctuality</p>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-green-600 fill-green-600" />
                    <span className="text-lg font-bold text-green-900">{item.ratings?.punctuality || item.punctualityRating || 0}</span>
                    <span className="text-sm text-green-600">/5</span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-3 border border-orange-200">
                  <p className="text-xs text-orange-700 font-medium mb-1">Value for Money</p>
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-orange-600 fill-orange-600" />
                    <span className="text-lg font-bold text-orange-900">{item.ratings?.valueForMoney || item.valueForMoney || 0}</span>
                    <span className="text-sm text-orange-600">/5</span>
                  </div>
                </div>
              </div>

              {/* Feedback Preview */}
              {item.positivePoints && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-3 mb-3 border border-green-200">
                  <p className="text-xs font-bold text-green-800 mb-1.5 flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Positive Points
                  </p>
                  <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">{item.positivePoints}</p>
                </div>
              )}
              
              {item.negativePoints && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-lg p-3 mb-3 border border-red-200">
                  <p className="text-xs font-bold text-red-800 mb-1.5 flex items-center gap-1">
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Areas for Improvement
                  </p>
                  <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">{item.negativePoints}</p>
                </div>
              )}

              {/* Recommendations */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-200">
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  item.wouldRecommend 
                    ? 'bg-green-100 text-green-800 border border-green-200' 
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}>
                  {item.wouldRecommend ? (
                    <>
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>Would Recommend</span>
                    </>
                  ) : (
                    <>
                      <ThumbsDown className="h-3.5 w-3.5" />
                      <span>Won't Recommend</span>
                    </>
                  )}
                </div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  item.wouldBookAgain 
                    ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                    : 'bg-gray-100 text-gray-800 border border-gray-200'
                }`}>
                  {item.wouldBookAgain ? (
                    <>
                      <ThumbsUp className="h-3.5 w-3.5" />
                      <span>Would Book Again</span>
                    </>
                  ) : (
                    <>
                      <ThumbsDown className="h-3.5 w-3.5" />
                      <span>Won't Book Again</span>
                    </>
                  )}
                </div>
              </div>

              {/* Status Badge */}
              {item.isNew && (
                <div className="mt-3">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse shadow-lg">
                    🔥 NEW
                  </span>
                </div>
              )}
            </motion.div>
          ))
        )}
      </div>

      {/* Detailed Feedback Modal */}
      <AnimatePresence>
        {selectedFeedback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedFeedback(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-6 pb-6 border-b-2 border-gray-100">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-3">{selectedFeedback.serviceName}</h2>
                    <div className="flex items-center gap-4 text-sm flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600 font-medium">Order ID:</span>
                        <span 
                          className="font-mono bg-gray-100 px-3 py-1 rounded text-gray-900 border border-gray-200 cursor-pointer hover:bg-gray-200 transition-colors"
                          title="Click to copy Order ID"
                          onClick={() => {
                            navigator.clipboard.writeText(selectedFeedback.orderId || '');
                            alert('Order ID copied: ' + selectedFeedback.orderId);
                          }}
                        >
                          {selectedFeedback.orderId || 'N/A'}
                        </span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(selectedFeedback.orderId || '');
                            alert('Order ID copied to clipboard!');
                          }}
                          className="text-gray-400 hover:text-primary-600 transition-colors p-1"
                          title="Copy Order ID"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </div>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600">
                        {new Date(selectedFeedback.createdAt).toLocaleDateString('en-IN', { 
                          day: '2-digit', 
                          month: 'long', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedFeedback(null)}
                    className="p-2.5 hover:bg-gray-100 rounded-xl transition-colors ml-4"
                  >
                    <X className="h-5 w-5 text-gray-600" />
                  </button>
                </div>

                {/* Full feedback details */}
                <div className="space-y-6">
                  {/* Overall Rating */}
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-yellow-200">
                    <h3 className="font-bold text-gray-900 mb-4 text-lg">Overall Rating</h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-7 w-7 ${
                              i < (selectedFeedback.ratings?.overall || selectedFeedback.overallRating || 0)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                      <div className="text-4xl font-bold text-gray-900">
                        {(selectedFeedback.ratings?.overall || selectedFeedback.overallRating || 0).toFixed(1)}
                        <span className="text-xl text-gray-600 ml-1">/5</span>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Ratings Grid */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-4 text-lg">Detailed Ratings</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border-2 border-blue-200">
                        <p className="text-sm text-blue-700 font-bold mb-3">Service Quality</p>
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-5 w-5 ${i < (selectedFeedback.ratings?.serviceQuality || selectedFeedback.serviceQuality || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <div className="text-2xl font-bold text-blue-900">
                          {selectedFeedback.ratings?.serviceQuality || selectedFeedback.serviceQuality || 0}
                          <span className="text-sm text-blue-600 ml-1">/5</span>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border-2 border-purple-200">
                        <p className="text-sm text-purple-700 font-bold mb-3">Professionalism</p>
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-5 w-5 ${i < (selectedFeedback.ratings?.professionalism || selectedFeedback.professionalismRating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <div className="text-2xl font-bold text-purple-900">
                          {selectedFeedback.ratings?.professionalism || selectedFeedback.professionalismRating || 0}
                          <span className="text-sm text-purple-600 ml-1">/5</span>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border-2 border-green-200">
                        <p className="text-sm text-green-700 font-bold mb-3">Punctuality</p>
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-5 w-5 ${i < (selectedFeedback.ratings?.punctuality || selectedFeedback.punctualityRating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <div className="text-2xl font-bold text-green-900">
                          {selectedFeedback.ratings?.punctuality || selectedFeedback.punctualityRating || 0}
                          <span className="text-sm text-green-600 ml-1">/5</span>
                        </div>
                      </div>
                      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 border-2 border-orange-200">
                        <p className="text-sm text-orange-700 font-bold mb-3">Value for Money</p>
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`h-5 w-5 ${i < (selectedFeedback.ratings?.valueForMoney || selectedFeedback.valueForMoney || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                          ))}
                        </div>
                        <div className="text-2xl font-bold text-orange-900">
                          {selectedFeedback.ratings?.valueForMoney || selectedFeedback.valueForMoney || 0}
                          <span className="text-sm text-orange-600 ml-1">/5</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-200">
                    <h3 className="font-bold text-gray-900 mb-4 text-lg flex items-center gap-2">
                      <div className="p-2 bg-blue-600 rounded-lg">
                        <MessageSquare className="h-5 w-5 text-white" />
                      </div>
                      Customer Information
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1 font-medium">Name</p>
                        <p className="text-sm font-semibold text-gray-900">{selectedFeedback.userName || 'Anonymous'}</p>
                      </div>
                      <div className="bg-white rounded-lg p-3 border border-blue-100">
                        <p className="text-xs text-gray-500 mb-1 font-medium">Email</p>
                        <p className="text-sm font-semibold text-gray-900 truncate" title={selectedFeedback.userEmail || 'N/A'}>
                          {selectedFeedback.userEmail || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Positive Points */}
                  {selectedFeedback.positivePoints && (
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border-2 border-green-200">
                      <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-lg">
                        <div className="p-2 bg-green-600 rounded-lg">
                          <ThumbsUp className="h-5 w-5 text-white" />
                        </div>
                        What Went Well
                      </h3>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedFeedback.positivePoints}
                      </p>
                    </div>
                  )}

                  {/* Negative Points */}
                  {selectedFeedback.negativePoints && (
                    <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-5 border-2 border-red-200">
                      <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-lg">
                        <div className="p-2 bg-red-600 rounded-lg">
                          <ThumbsDown className="h-5 w-5 text-white" />
                        </div>
                        Areas for Improvement
                      </h3>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedFeedback.negativePoints}
                      </p>
                    </div>
                  )}

                  {/* Suggestions */}
                  {selectedFeedback.suggestions && (
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border-2 border-blue-200">
                      <h3 className="font-bold text-gray-900 mb-3 text-lg">💡 Suggestions for Improvement</h3>
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {selectedFeedback.suggestions}
                      </p>
                    </div>
                  )}

                  {/* Recommendations */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`rounded-xl p-5 border-2 ${
                      selectedFeedback.wouldRecommend 
                        ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-200' 
                        : 'bg-gradient-to-br from-red-50 to-orange-50 border-red-200'
                    }`}>
                      <p className="text-sm text-gray-600 font-medium mb-3">Would Recommend</p>
                      {selectedFeedback.wouldRecommend ? (
                        <div className="flex items-center gap-2 text-green-700 font-bold text-lg">
                          <ThumbsUp className="h-6 w-6" />
                          Yes
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-red-700 font-bold text-lg">
                          <ThumbsDown className="h-6 w-6" />
                          No
                        </div>
                      )}
                    </div>
                    <div className={`rounded-xl p-5 border-2 ${
                      selectedFeedback.wouldBookAgain 
                        ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200' 
                        : 'bg-gradient-to-br from-gray-50 to-gray-100 border-gray-200'
                    }`}>
                      <p className="text-sm text-gray-600 font-medium mb-3">Would Book Again</p>
                      {selectedFeedback.wouldBookAgain ? (
                        <div className="flex items-center gap-2 text-blue-700 font-bold text-lg">
                          <ThumbsUp className="h-6 w-6" />
                          Yes
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-700 font-bold text-lg">
                          <ThumbsDown className="h-6 w-6" />
                          No
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Current Status */}
                  {selectedFeedback.isNew && (
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-3">Feedback Status</h3>
                      <span className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-bold bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse shadow-lg">
                        🔥 NEW (Less than 24h old)
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
