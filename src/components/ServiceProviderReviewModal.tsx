import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Tag, ThumbsUp, Clock, Award, Users } from 'lucide-react';
import { addDoc, collection, updateDoc, doc, increment, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { toISOString } from '../utils/firebaseHelpers';

interface ServiceProviderReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  serviceProvider: any;
  userId: string;
  onSuccess: () => void;
}

const REVIEW_TAGS = [
  'Professional',
  'On Time',
  'Quality Work',
  'Friendly',
  'Clean',
  'Expert',
  'Value for Money',
  'Communicative',
  'Thorough',
  'Reliable'
];

export default function ServiceProviderReviewModal({
  isOpen,
  onClose,
  order,
  serviceProvider,
  userId,
  onSuccess
}: ServiceProviderReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  // Aspect ratings
  const [serviceQuality, setServiceQuality] = useState(0);
  const [professionalism, setProfessionalism] = useState(0);
  const [punctuality, setPunctuality] = useState(0);
  const [valueForMoney, setValueForMoney] = useState(0);

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please provide an overall rating');
      return;
    }

    if (reviewText.trim().length < 10) {
      alert('Please write at least 10 characters in your review');
      return;
    }

    try {
      setSubmitting(true);

      // Create service provider review
      const reviewData = {
        orderId: order.id,
        serviceProviderId: serviceProvider.id,
        userId: userId,
        userName: order.customerName || 'Anonymous',
        userEmail: order.customerEmail || '',
        
        // Overall rating
        rating: rating,
        
        // Aspect ratings
        aspectRatings: {
          serviceQuality: serviceQuality || rating,
          professionalism: professionalism || rating,
          punctuality: punctuality || rating,
          valueForMoney: valueForMoney || rating
        },
        
        // Review content
        reviewText: reviewText.trim(),
        tags: selectedTags,
        
        // Service details
        serviceName: order.serviceName || 'Service',
        serviceCategory: order.category || '',
        
        // Timestamps
        createdAt: toISOString(new Date()),
        timestamp: toISOString(new Date()),
        
        // Metadata
        isVerifiedBooking: true,
        status: 'published'
      };

      // Add to service_provider_reviews collection
      await addDoc(collection(db, 'service_provider_reviews'), reviewData);

      // Update service provider's rating statistics
      const providerRef = doc(db, 'serviceProviders', serviceProvider.id);
      const providerDoc = await getDoc(providerRef);
      
      if (providerDoc.exists()) {
        const currentData = providerDoc.data();
        const currentRatingCount = currentData.ratingCount || 0;
        const currentRatingAvg = currentData.ratingAvg || 0;
        
        // Calculate new average rating
        const newRatingCount = currentRatingCount + 1;
        const newRatingAvg = ((currentRatingAvg * currentRatingCount) + rating) / newRatingCount;
        
        await updateDoc(providerRef, {
          ratingCount: newRatingCount,
          ratingAvg: parseFloat(newRatingAvg.toFixed(2)),
          lastReviewedAt: toISOString(new Date())
        });
      }

      // Update order to mark as reviewed
      await updateDoc(doc(db, 'orders', order.id), {
        providerReviewed: true,
        providerReviewedAt: toISOString(new Date())
      });

      alert('Thank you for your review!');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const StarRating = ({ 
    value, 
    onChange, 
    label 
  }: { 
    value: number; 
    onChange: (val: number) => void; 
    label?: string;
  }) => (
    <div className="flex items-center gap-2">
      {label && <span className="text-sm text-gray-600 min-w-[140px]">{label}</span>}
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            onMouseEnter={() => label ? null : setHoveredRating(star)}
            onMouseLeave={() => label ? null : setHoveredRating(0)}
            className="transition-transform hover:scale-110 focus:outline-none"
          >
            <Star
              className={`h-6 w-6 ${
                star <= (label ? value : (hoveredRating || value))
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Rate Service Provider</h2>
              <p className="text-sm text-gray-600 mt-1">{serviceProvider.name || 'Service Provider'}</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Service Provider Info */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold">
                  {(serviceProvider.name || 'S')[0].toUpperCase()}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{serviceProvider.name}</h3>
                  <p className="text-sm text-gray-600">{order.serviceName}</p>
                  {serviceProvider.ratingAvg > 0 && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-sm font-medium">{serviceProvider.ratingAvg.toFixed(1)}</span>
                      </div>
                      <span className="text-xs text-gray-500">({serviceProvider.ratingCount || 0} reviews)</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Overall Experience */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Overall Experience <span className="text-red-500">*</span>
              </label>
              <div className="flex justify-center">
                <StarRating value={rating} onChange={setRating} />
              </div>
              {rating > 0 && (
                <p className="text-center text-sm text-gray-600 mt-2">
                  {rating === 5 && '⭐ Excellent!'}
                  {rating === 4 && '👍 Great!'}
                  {rating === 3 && '😊 Good'}
                  {rating === 2 && '😐 Fair'}
                  {rating === 1 && '😞 Poor'}
                </p>
              )}
            </div>

            {/* Rate Different Aspects */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Rate Different Aspects
              </label>
              <div className="space-y-3 bg-gray-50 rounded-lg p-4">
                <StarRating 
                  value={serviceQuality} 
                  onChange={setServiceQuality} 
                  label="Service Quality"
                />
                <StarRating 
                  value={professionalism} 
                  onChange={setProfessionalism} 
                  label="Professionalism"
                />
                <StarRating 
                  value={punctuality} 
                  onChange={setPunctuality} 
                  label="Punctuality"
                />
                <StarRating 
                  value={valueForMoney} 
                  onChange={setValueForMoney} 
                  label="Value for Money"
                />
              </div>
            </div>

            {/* Review Tags */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Tag className="h-4 w-4" />
                Add Tags (Optional)
              </label>
              <div className="flex flex-wrap gap-2">
                {REVIEW_TAGS.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      selectedTags.includes(tag)
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Written Review */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2">
                Share Your Experience <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Tell us about your experience with this service provider. What did you like? What could be improved?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={5}
                minLength={10}
              />
              <p className="text-xs text-gray-500 mt-1">
                Minimum 10 characters ({reviewText.length}/10)
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || rating === 0 || reviewText.trim().length < 10}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
