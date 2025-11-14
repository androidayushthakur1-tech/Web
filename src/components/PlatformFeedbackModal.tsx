import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../config/firebase';
import { toISOString } from '../utils/firebaseHelpers';

interface PlatformFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  userId: string;
  onSuccess: () => void;
}

const PLATFORM_ASPECTS = [
  { key: 'websiteUI', label: 'Website/App UI' },
  { key: 'bookingProcess', label: 'Booking Process' },
  { key: 'paymentExperience', label: 'Payment Experience' },
  { key: 'customerSupport', label: 'Customer Support' },
  { key: 'communication', label: 'Communication' }
];

export default function PlatformFeedbackModal({
  isOpen,
  onClose,
  order,
  userId,
  onSuccess
}: PlatformFeedbackModalProps) {
  const [overallRating, setOverallRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [aspectRatings, setAspectRatings] = useState<Record<string, number>>({});
  const [feedbackText, setFeedbackText] = useState('');
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (overallRating === 0) {
      alert('Please provide an overall rating');
      return;
    }

    try {
      setSubmitting(true);

      const feedbackData = {
        // User info
        userId: userId,
        userName: order.customerName || 'Anonymous',
        userEmail: order.customerEmail || '',
        
        // Order reference
        orderId: order.id,
        serviceName: order.serviceName || '',
        
        // Ratings
        rating: overallRating,
        aspectRatings: aspectRatings,
        
        // Feedback
        feedbackText: feedbackText.trim(),
        wouldRecommend: wouldRecommend,
        
        // Metadata
        type: 'platform',
        source: 'website',
        status: 'submitted',
        createdAt: toISOString(new Date()),
        timestamp: toISOString(new Date())
      };

      // Add to feedback collection (existing platform feedback collection)
      await addDoc(collection(db, 'feedback'), feedbackData);

      alert('Thank you for your feedback! We appreciate your input.');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
      {label && <span className="text-sm text-gray-600 min-w-[160px]">{label}</span>}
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
              className={`h-5 w-5 ${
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
          <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-4 flex items-center justify-between z-10 rounded-t-xl">
            <div>
              <h2 className="text-2xl font-bold">Rate Your RapsApp Experience</h2>
              <p className="text-sm text-purple-100 mt-1">Help us improve our platform</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Overall Rating */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Overall Experience with RapsApp <span className="text-red-500">*</span>
              </label>
              <div className="flex justify-center">
                <StarRating value={overallRating} onChange={setOverallRating} />
              </div>
              {overallRating > 0 && (
                <p className="text-center text-sm text-gray-600 mt-2">
                  {overallRating === 5 && '🌟 Outstanding!'}
                  {overallRating === 4 && '👍 Great Experience'}
                  {overallRating === 3 && '😊 Satisfactory'}
                  {overallRating === 2 && '😐 Needs Improvement'}
                  {overallRating === 1 && '😞 Poor Experience'}
                </p>
              )}
            </div>

            {/* Platform Aspects */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Rate Platform Features
              </label>
              <div className="space-y-3 bg-purple-50 rounded-lg p-4">
                {PLATFORM_ASPECTS.map(aspect => (
                  <StarRating
                    key={aspect.key}
                    value={aspectRatings[aspect.key] || 0}
                    onChange={(val) => setAspectRatings(prev => ({ ...prev, [aspect.key]: val }))}
                    label={aspect.label}
                  />
                ))}
              </div>
            </div>

            {/* Would Recommend */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-3">
                Would you recommend RapsApp to others?
              </label>
              <div className="flex gap-4">
                <button
                  onClick={() => setWouldRecommend(true)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                    wouldRecommend === true
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-gray-300 hover:border-green-300'
                  }`}
                >
                  <ThumbsUp className={`h-5 w-5 ${wouldRecommend === true ? 'fill-green-500' : ''}`} />
                  Yes, I would!
                </button>
                <button
                  onClick={() => setWouldRecommend(false)}
                  className={`flex-1 py-3 px-4 rounded-lg border-2 transition-all flex items-center justify-center gap-2 ${
                    wouldRecommend === false
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-300 hover:border-red-300'
                  }`}
                >
                  <ThumbsDown className={`h-5 w-5 ${wouldRecommend === false ? 'fill-red-500' : ''}`} />
                  Not really
                </button>
              </div>
            </div>

            {/* Feedback Text */}
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Additional Comments (Optional)
              </label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                placeholder="Tell us about your experience with our platform - website, booking process, payments, support, or anything else you'd like to share..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none"
                rows={4}
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                disabled={submitting}
              >
                Skip for Now
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting || overallRating === 0}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
