import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ThumbsUp, ThumbsDown, Camera, X, Check, AlertCircle } from 'lucide-react';
import { collection, addDoc, updateDoc, doc, getDocs, query, where, orderBy, limit, serverTimestamp, increment } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';

interface Review {
  id: string;
  userId: string;
  userName: string;
  serviceId: string;
  orderId: string;
  rating: number;
  comment: string;
  photos?: string[];
  createdAt: any;
  helpfulCount: number;
  notHelpfulCount: number;
  verifiedPurchase: boolean;
}

interface ReviewFormProps {
  orderId: string;
  serviceId: string;
  serviceName: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const ReviewForm: React.FC<ReviewFormProps> = ({
  orderId,
  serviceId,
  serviceName,
  onSuccess,
  onCancel
}) => {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoURLs, setPhotoURLs] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (photos.length + files.length > 5) {
      setError('Maximum 5 photos allowed');
      return;
    }

    setPhotos([...photos, ...files]);
    
    // Create preview URLs
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoURLs(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = (index: number) => {
    setPhotos(photos.filter((_: File, i: number) => i !== index));
    setPhotoURLs(photoURLs.filter((_: string, i: number) => i !== index));
  };

  const uploadPhotos = async (): Promise<string[]> => {
    const uploadPromises = photos.map(async (photo) => {
      const photoRef = ref(storage, `reviews/${orderId}/${Date.now()}_${photo.name}`);
      await uploadBytes(photoRef, photo);
      return getDownloadURL(photoRef);
    });

    return Promise.all(uploadPromises);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('You must be logged in to submit a review');
      return;
    }

    if (rating === 0) {
      setError('Please select a rating');
      return;
    }

    if (comment.length < 10) {
      setError('Review must be at least 10 characters');
      return;
    }

    try {
      setUploading(true);
      setError(null);

      // Upload photos if any
      let photoUrls: string[] = [];
      if (photos.length > 0) {
        photoUrls = await uploadPhotos();
      }

      // Add review to Firestore
      await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhoto: user.photoURL || null,
        serviceId,
        serviceName,
        orderId,
        rating,
        comment,
        photos: photoUrls,
        helpfulCount: 0,
        notHelpfulCount: 0,
        verifiedPurchase: true,
        createdAt: serverTimestamp()
      });

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting review:', err);
      setError(err.message || 'Failed to submit review');
    } finally {
      setUploading(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <Check className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
        <p className="text-gray-600">Your review has been submitted successfully</p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">Rate Your Experience</h3>
        <p className="text-sm text-gray-600 mb-4">Service: {serviceName}</p>
        
        {/* Star Rating */}
        <div className="flex items-center space-x-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="focus:outline-none transition-transform hover:scale-110"
            >
              <Star
                className={`h-10 w-10 ${
                  star <= (hoverRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="ml-4 text-lg font-medium text-gray-700">
              {rating === 5 ? 'Excellent!' : rating === 4 ? 'Good' : rating === 3 ? 'Average' : rating === 2 ? 'Below Average' : 'Poor'}
            </span>
          )}
        </div>
      </div>

      {/* Comment */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Review *
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience with this service..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          rows={5}
          required
          minLength={10}
          maxLength={1000}
        />
        <p className="mt-1 text-xs text-gray-500">{comment.length}/1000 characters</p>
      </div>

      {/* Photo Upload */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Photos (Optional)
        </label>
        <div className="flex flex-wrap gap-4">
          {photoURLs.map((url: string, index: number) => (
            <div key={index} className="relative">
              <img
                src={url}
                alt={`Preview ${index + 1}`}
                className="w-24 h-24 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
          
          {photos.length < 5 && (
            <label className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary-500 transition-colors">
              <Camera className="h-8 w-8 text-gray-400" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </label>
          )}
        </div>
        <p className="mt-1 text-xs text-gray-500">Add up to 5 photos</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Buttons */}
      <div className="flex space-x-4">
        <button
          type="submit"
          disabled={uploading || rating === 0}
          className="flex-1 bg-primary-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {uploading ? 'Submitting...' : 'Submit Review'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

interface ReviewsListProps {
  serviceId: string;
  limit?: number;
}

export const ReviewsList: React.FC<ReviewsListProps> = ({ serviceId, limit: reviewLimit = 10 }) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [userVotes, setUserVotes] = useState<Record<string, 'helpful' | 'notHelpful'>>({});

  useEffect(() => {
    fetchReviews();
  }, [serviceId]);

  const fetchReviews = async () => {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('serviceId', '==', serviceId),
        orderBy('createdAt', 'desc'),
        limit(reviewLimit)
      );

      const snapshot = await getDocs(q);
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Review[];

      setReviews(reviewsData);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (reviewId: string, voteType: 'helpful' | 'notHelpful') => {
    if (!user) return;

    try {
      const reviewRef = doc(db, 'reviews', reviewId);
      const voteRef = doc(db, 'reviews', reviewId, 'votes', user.uid);

      const currentVote = userVotes[reviewId];

      if (currentVote === voteType) {
        // Remove vote
        await updateDoc(reviewRef, {
          [`${voteType}Count`]: increment(-1)
        });
        setUserVotes(prev => {
          const updated = { ...prev };
          delete updated[reviewId];
          return updated;
        });
      } else {
        // Add or change vote
        if (currentVote) {
          await updateDoc(reviewRef, {
            [`${currentVote}Count`]: increment(-1),
            [`${voteType}Count`]: increment(1)
          });
        } else {
          await updateDoc(reviewRef, {
            [`${voteType}Count`]: increment(1)
          });
        }
        setUserVotes(prev => ({ ...prev, [reviewId]: voteType }));
      }

      fetchReviews();
    } catch (err) {
      console.error('Error voting on review:', err);
    }
  };

  const getRatingBreakdown = () => {
    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      breakdown[review.rating as keyof typeof breakdown]++;
    });
    return breakdown;
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  if (loading) {
    return <div className="text-center py-8">Loading reviews...</div>;
  }

  const ratingBreakdown = getRatingBreakdown();
  const averageRating = getAverageRating();

  return (
    <div className="space-y-6">
      {/* Rating Summary */}
      <div className="bg-gray-50 rounded-xl p-6">
        <div className="flex items-center space-x-8">
          <div className="text-center">
            <div className="text-5xl font-bold text-gray-900">{averageRating}</div>
            <div className="flex items-center justify-center mt-2">
              {[...Array(5)].map((_, i: number) => (
                <Star
                  key={i}
                  className={`h-5 w-5 ${
                    i < Math.round(parseFloat(averageRating.toString()))
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-gray-600 mt-1">{reviews.length} reviews</p>
          </div>

          {/* Rating Breakdown */}
          <div className="flex-1 space-y-2">
            {[5, 4, 3, 2, 1].map(rating => {
              const count = ratingBreakdown[rating as keyof typeof ratingBreakdown];
              const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;

              return (
                <div key={rating} className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600 w-12">{rating} stars</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-6">
        {reviews.map((review) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border border-gray-200 rounded-xl p-6"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <span className="text-primary-600 font-semibold">
                    {review.userName.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-gray-900">{review.userName}</h4>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        <Check className="h-3 w-3 mr-1" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {review.createdAt?.toDate().toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-gray-700 leading-relaxed mb-4">{review.comment}</p>

            {/* Review Photos */}
            {review.photos && review.photos.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {review.photos.map((photo, index) => (
                  <img
                    key={index}
                    src={photo}
                    alt={`Review photo ${index + 1}`}
                    className="w-24 h-24 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity"
                  />
                ))}
              </div>
            )}

            {/* Helpful Buttons */}
            <div className="flex items-center space-x-4 pt-4 border-t">
              <span className="text-sm text-gray-600">Was this helpful?</span>
              <button
                onClick={() => handleVote(review.id, 'helpful')}
                className={`flex items-center space-x-1 text-sm ${
                  userVotes[review.id] === 'helpful'
                    ? 'text-primary-600 font-medium'
                    : 'text-gray-600 hover:text-primary-600'
                } transition-colors`}
              >
                <ThumbsUp className="h-4 w-4" />
                <span>Yes ({review.helpfulCount})</span>
              </button>
              <button
                onClick={() => handleVote(review.id, 'notHelpful')}
                className={`flex items-center space-x-1 text-sm ${
                  userVotes[review.id] === 'notHelpful'
                    ? 'text-red-600 font-medium'
                    : 'text-gray-600 hover:text-red-600'
                } transition-colors`}
              >
                <ThumbsDown className="h-4 w-4" />
                <span>No ({review.notHelpfulCount})</span>
              </button>
            </div>
          </motion.div>
        ))}

        {reviews.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Star className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <p>No reviews yet. Be the first to review this service!</p>
          </div>
        )}
      </div>
    </div>
  );
};
