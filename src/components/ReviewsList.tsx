import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, ThumbsUp, ThumbsDown, CheckCircle, ChevronDown } from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc, increment, orderBy } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { Review, ReviewStats } from '../types/review';

interface ReviewsListProps {
  serviceId: string;
}

export function ReviewsList({ serviceId }: ReviewsListProps) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'rating-high' | 'rating-low' | 'helpful'>('recent');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [displayCount, setDisplayCount] = useState(5);

  useEffect(() => {
    fetchReviews();
  }, [serviceId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const reviewsRef = collection(db, 'reviews');
      const q = query(
        reviewsRef,
        where('serviceId', '==', serviceId),
        where('status', '==', 'approved')
      );

      const snapshot = await getDocs(q);
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];

      setReviews(reviewsData);
      calculateStats(reviewsData);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (reviewsData: Review[]) => {
    if (reviewsData.length === 0) {
      setStats(null);
      return;
    }

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalRating = 0;
    let verifiedCount = 0;
    let totalHelpful = 0;

    reviewsData.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
      totalRating += review.rating;
      if (review.verified) verifiedCount++;
      totalHelpful += review.helpful;
    });

    setStats({
      totalReviews: reviewsData.length,
      averageRating: totalRating / reviewsData.length,
      ratingDistribution: distribution,
      verifiedPurchases: verifiedCount,
      totalHelpful
    });
  };

  const handleHelpful = async (reviewId: string, isHelpful: boolean) => {
    if (!user) return;

    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      await updateDoc(reviewRef, {
        [isHelpful ? 'helpful' : 'notHelpful']: increment(1)
      });

      // Update local state
      setReviews(prev => prev.map(review => 
        review.id === reviewId
          ? {
              ...review,
              [isHelpful ? 'helpful' : 'notHelpful']: review[isHelpful ? 'helpful' : 'notHelpful'] + 1
            }
          : review
      ));
    } catch (err) {
      console.error('Error updating helpful count:', err);
    }
  };

  const getSortedAndFilteredReviews = () => {
    let filtered = filterRating
      ? reviews.filter(r => r.rating === filterRating)
      : reviews;

    switch (sortBy) {
      case 'rating-high':
        return [...filtered].sort((a, b) => b.rating - a.rating);
      case 'rating-low':
        return [...filtered].sort((a, b) => a.rating - b.rating);
      case 'helpful':
        return [...filtered].sort((a, b) => b.helpful - a.helpful);
      case 'recent':
      default:
        return [...filtered].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  };

  const displayedReviews = getSortedAndFilteredReviews().slice(0, displayCount);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!stats || stats.totalReviews === 0) {
    return (
      <div className="text-center py-12">
        <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Summary */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Average Rating */}
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900">
              {stats.averageRating.toFixed(1)}
            </div>
            <div className="flex justify-center my-2">
              {[1, 2, 3, 4, 5].map(star => (
                <Star
                  key={star}
                  className={`h-6 w-6 ${
                    star <= Math.round(stats.averageRating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-gray-600">
              Based on {stats.totalReviews} review{stats.totalReviews > 1 ? 's' : ''}
            </p>
          </div>

          {/* Rating Distribution */}
          <div className="md:col-span-2">
            <h4 className="font-semibold text-gray-900 mb-3">Rating Distribution</h4>
            {[5, 4, 3, 2, 1].map(rating => {
              const count = stats.ratingDistribution[rating as keyof typeof stats.ratingDistribution];
              const percentage = (count / stats.totalReviews) * 100;
              
              return (
                <button
                  key={rating}
                  onClick={() => setFilterRating(filterRating === rating ? null : rating)}
                  className={`flex items-center gap-3 w-full mb-2 p-2 rounded-lg transition-colors ${
                    filterRating === rating ? 'bg-white shadow-md' : 'hover:bg-white/50'
                  }`}
                >
                  <span className="text-sm font-medium w-12 text-right">{rating} star</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full transition-all"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Verified Purchases */}
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span>{stats.verifiedPurchases} verified purchase{stats.verifiedPurchases > 1 ? 's' : ''}</span>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="flex gap-2 flex-wrap">
          {filterRating && (
            <button
              onClick={() => setFilterRating(null)}
              className="px-4 py-2 bg-primary-100 text-primary-700 rounded-lg text-sm font-medium hover:bg-primary-200 transition-colors"
            >
              {filterRating} Star ✕
            </button>
          )}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="recent">Most Recent</option>
          <option value="rating-high">Highest Rating</option>
          <option value="rating-low">Lowest Rating</option>
          <option value="helpful">Most Helpful</option>
        </select>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {displayedReviews.map((review, index) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                {review.userPhoto ? (
                  <img
                    src={review.userPhoto}
                    alt={review.userName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-semibold text-lg">
                      {review.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold text-gray-900">{review.userName}</h4>
                    {review.verified && (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                        <CheckCircle className="h-3 w-3" />
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(review.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {/* Rating */}
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star
                    key={star}
                    className={`h-5 w-5 ${
                      star <= review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Title */}
            {review.title && (
              <h5 className="font-semibold text-gray-900 mb-2">{review.title}</h5>
            )}

            {/* Comment */}
            <p className="text-gray-700 mb-4 leading-relaxed">{review.comment}</p>

            {/* Images */}
            {review.images && review.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-4">
                {review.images.map((image, idx) => (
                  <img
                    key={idx}
                    src={image}
                    alt={`Review image ${idx + 1}`}
                    className="w-full h-24 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  />
                ))}
              </div>
            )}

            {/* Helpful Buttons */}
            <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
              <span className="text-sm text-gray-600">Was this helpful?</span>
              <button
                onClick={() => handleHelpful(review.id, true)}
                className="flex items-center gap-1 text-sm text-gray-600 hover:text-primary-600 transition-colors"
                disabled={!user}
              >
                <ThumbsUp className="h-4 w-4" />
                <span>{review.helpful}</span>
              </button>
              <button
                onClick={() => handleHelpful(review.id, false)}
                className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600 transition-colors"
                disabled={!user}
              >
                <ThumbsDown className="h-4 w-4" />
                <span>{review.notHelpful}</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Load More */}
      {displayCount < getSortedAndFilteredReviews().length && (
        <div className="text-center">
          <button
            onClick={() => setDisplayCount(prev => prev + 5)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Load More Reviews
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
