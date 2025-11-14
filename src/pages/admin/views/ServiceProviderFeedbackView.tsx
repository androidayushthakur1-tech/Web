import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Star, 
  TrendingUp,
  Award,
  ThumbsUp,
  Search,
  Filter,
  Eye,
  BarChart3
} from 'lucide-react';
import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '../../../config/firebase';
import type { CustomerFeedback, ServiceProviderFeedback } from '../../../types/admin';
import { useToast } from '../../../hooks/useToast';
import { ToastContainer } from '../../../components/Toast';

export default function ServiceProviderFeedbackView() {
  const [providerFeedbacks, setProviderFeedbacks] = useState<ServiceProviderFeedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'reviews' | 'recommendation'>('rating');
  const toast = useToast();

  useEffect(() => {
    fetchProviderFeedbacks();
  }, []);

  const fetchProviderFeedbacks = async () => {
    try {
      setLoading(true);
      
      // Fetch all customer feedbacks
      const feedbacksQuery = query(collection(db, 'customerFeedbacks'));
      const feedbacksSnapshot = await getDocs(feedbacksQuery);
      
      const feedbacksData: CustomerFeedback[] = [];
      feedbacksSnapshot.forEach((doc) => {
        feedbacksData.push({
          id: doc.id,
          ...doc.data()
        } as CustomerFeedback);
      });

      // Group by provider and calculate stats
      const providerMap = new Map<string, ServiceProviderFeedback>();
      
      feedbacksData.forEach((feedback) => {
        const providerId = feedback.providerId;
        
        if (!providerMap.has(providerId)) {
          providerMap.set(providerId, {
            id: providerId,
            providerId: providerId,
            providerName: feedback.providerName,
            totalRatings: 0,
            averageRating: 0,
            ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            totalReviews: 0,
            verifiedReviews: 0,
            recentReviews: [],
            serviceQuality: 0,
            professionalism: 0,
            punctuality: 0,
            valueForMoney: 0,
            recommendationRate: 0
          });
        }
        
        const provider = providerMap.get(providerId)!;
        
        // Update stats
        provider.totalRatings += feedback.rating;
        provider.totalReviews += 1;
        provider.ratingBreakdown[feedback.rating as keyof typeof provider.ratingBreakdown] += 1;
        provider.serviceQuality += feedback.serviceQuality;
        provider.professionalism += feedback.professionalism;
        provider.punctuality += feedback.punctuality;
        provider.valueForMoney += feedback.valueForMoney;
        
        if (feedback.wouldRecommend) {
          provider.recommendationRate += 1;
        }
        
        if (feedback.status === 'active') {
          provider.verifiedReviews += 1;
        }
        
        // Add to recent reviews (keep last 5)
        if (provider.recentReviews.length < 5) {
          provider.recentReviews.push(feedback);
        }
      });

      // Calculate averages
      const providerFeedbacksArray: ServiceProviderFeedback[] = Array.from(providerMap.values()).map(provider => ({
        ...provider,
        averageRating: provider.totalReviews > 0 
          ? provider.totalRatings / provider.totalReviews 
          : 0,
        serviceQuality: provider.totalReviews > 0 
          ? provider.serviceQuality / provider.totalReviews 
          : 0,
        professionalism: provider.totalReviews > 0 
          ? provider.professionalism / provider.totalReviews 
          : 0,
        punctuality: provider.totalReviews > 0 
          ? provider.punctuality / provider.totalReviews 
          : 0,
        valueForMoney: provider.totalReviews > 0 
          ? provider.valueForMoney / provider.totalReviews 
          : 0,
        recommendationRate: provider.totalReviews > 0 
          ? (provider.recommendationRate / provider.totalReviews) * 100 
          : 0
      }));

      setProviderFeedbacks(providerFeedbacksArray);
    } catch (error) {
      console.error('Error fetching provider feedbacks:', error);
      toast.error('Failed to fetch provider feedbacks');
    } finally {
      setLoading(false);
    }
  };

  const filteredProviders = providerFeedbacks
    .filter(provider => {
      if (searchQuery) {
        return provider.providerName.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'rating':
          return b.averageRating - a.averageRating;
        case 'reviews':
          return b.totalReviews - a.totalReviews;
        case 'recommendation':
          return b.recommendationRate - a.recommendationRate;
        default:
          return 0;
      }
    });

  const overallStats = {
    totalProviders: providerFeedbacks.length,
    avgRating: providerFeedbacks.length > 0
      ? (providerFeedbacks.reduce((sum, p) => sum + p.averageRating, 0) / providerFeedbacks.length).toFixed(1)
      : '0',
    topRated: providerFeedbacks.filter(p => p.averageRating >= 4.5).length,
    avgRecommendation: providerFeedbacks.length > 0
      ? (providerFeedbacks.reduce((sum, p) => sum + p.recommendationRate, 0) / providerFeedbacks.length).toFixed(0)
      : '0'
  };

  return (
    <div className="space-y-6">
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-600 rounded-xl">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Service Provider Ratings</h2>
              <p className="text-gray-600 mt-1">Aggregated ratings and performance metrics</p>
            </div>
          </div>
        </div>

        {/* Overall Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <div className="bg-white rounded-xl p-4 border border-purple-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Providers</p>
                <p className="text-2xl font-bold text-gray-900">{overallStats.totalProviders}</p>
              </div>
              <Users className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-yellow-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Rating</p>
                <p className="text-2xl font-bold text-yellow-600">{overallStats.avgRating} ⭐</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Top Rated (4.5+)</p>
                <p className="text-2xl font-bold text-green-600">{overallStats.topRated}</p>
              </div>
              <Award className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 border border-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Recommendation</p>
                <p className="text-2xl font-bold text-blue-600">{overallStats.avgRecommendation}%</p>
              </div>
              <ThumbsUp className="h-8 w-8 text-blue-600" />
            </div>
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
              placeholder="Search providers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center space-x-2">
            <Filter className="h-5 w-5 text-gray-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="rating">Sort by Rating</option>
              <option value="reviews">Sort by Reviews</option>
              <option value="recommendation">Sort by Recommendation</option>
            </select>
          </div>
        </div>
      </div>

      {/* Providers Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : filteredProviders.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-gray-200">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No providers found</p>
          </div>
        ) : (
          filteredProviders.map((provider) => (
            <motion.div
              key={provider.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              {/* Provider Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Users className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{provider.providerName}</h3>
                    <p className="text-sm text-gray-600">{provider.totalReviews} reviews</p>
                  </div>
                </div>
                {provider.averageRating >= 4.5 && (
                  <Award className="h-6 w-6 text-yellow-500" />
                )}
              </div>

              {/* Average Rating */}
              <div className="flex items-center justify-center bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-4 mb-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-yellow-600">{provider.averageRating.toFixed(1)}</div>
                  <div className="flex items-center justify-center mt-2">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < Math.floor(provider.averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-gray-600 mt-1">out of 5</p>
                </div>
              </div>

              {/* Rating Distribution */}
              <div className="space-y-1 mb-4">
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} className="flex items-center space-x-2 text-xs">
                    <span className="w-8 text-gray-600">{rating}★</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-500 h-2 rounded-full"
                        style={{
                          width: `${provider.totalReviews > 0 ? (provider.ratingBreakdown[rating as keyof typeof provider.ratingBreakdown] / provider.totalReviews) * 100 : 0}%`
                        }}
                      />
                    </div>
                    <span className="w-8 text-right text-gray-600">
                      {provider.ratingBreakdown[rating as keyof typeof provider.ratingBreakdown]}
                    </span>
                  </div>
                ))}
              </div>

              {/* Detailed Metrics */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Quality</div>
                  <div className="flex items-center space-x-1">
                    {[...Array(Math.round(provider.serviceQuality))].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm font-semibold text-gray-900 ml-1">
                      {provider.serviceQuality.toFixed(1)}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Professional</div>
                  <div className="flex items-center space-x-1">
                    {[...Array(Math.round(provider.professionalism))].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm font-semibold text-gray-900 ml-1">
                      {provider.professionalism.toFixed(1)}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Punctuality</div>
                  <div className="flex items-center space-x-1">
                    {[...Array(Math.round(provider.punctuality))].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm font-semibold text-gray-900 ml-1">
                      {provider.punctuality.toFixed(1)}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-600 mb-1">Value</div>
                  <div className="flex items-center space-x-1">
                    {[...Array(Math.round(provider.valueForMoney))].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    ))}
                    <span className="text-sm font-semibold text-gray-900 ml-1">
                      {provider.valueForMoney.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recommendation Rate */}
              <div className="bg-blue-50 rounded-lg p-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ThumbsUp className="h-4 w-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Would Recommend</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">
                    {provider.recommendationRate.toFixed(0)}%
                  </span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between text-sm text-gray-600 pt-4 border-t border-gray-200">
                <div>
                  <span className="font-medium text-gray-900">{provider.verifiedReviews}</span> verified
                </div>
                <button className="flex items-center space-x-1 text-purple-600 hover:text-purple-700">
                  <Eye className="h-4 w-4" />
                  <span>View Reviews</span>
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Results Count */}
      {!loading && filteredProviders.length > 0 && (
        <div className="text-center text-sm text-gray-600">
          Showing {filteredProviders.length} of {providerFeedbacks.length} providers
        </div>
      )}
    </div>
  );
}
