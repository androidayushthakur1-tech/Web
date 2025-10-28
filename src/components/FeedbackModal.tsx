import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, X, AlertCircle, CheckCircle, Send } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { Feedback } from '../types/review';

interface FeedbackModalProps {
  orderId: string;
  serviceId: string;
  serviceName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function FeedbackModal({ orderId, serviceId, serviceName, onClose, onSuccess }: FeedbackModalProps) {
  const { user } = useAuth();
  
  // Ratings
  const [overallRating, setOverallRating] = useState(0);
  const [serviceQuality, setServiceQuality] = useState(0);
  const [professionalismRating, setProfessionalismRating] = useState(0);
  const [punctualityRating, setPunctualityRating] = useState(0);
  const [valueForMoney, setValueForMoney] = useState(0);

  // Feedback text
  const [positivePoints, setPositivePoints] = useState('');
  const [negativePoints, setNegativePoints] = useState('');
  const [suggestions, setSuggestions] = useState('');

  // Yes/No questions
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [wouldBookAgain, setWouldBookAgain] = useState<boolean | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const RatingInput = ({ 
    label, 
    value, 
    onChange 
  }: { 
    label: string; 
    value: number; 
    onChange: (val: number) => void;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="focus:outline-none transition-transform hover:scale-110"
          >
            <Star
              className={`h-7 w-7 ${
                value >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setError('Please login to submit feedback');
      return;
    }

    if (overallRating === 0) {
      setError('Please provide an overall rating');
      return;
    }

    if (wouldRecommend === null || wouldBookAgain === null) {
      setError('Please answer all yes/no questions');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const feedbackData = {
        orderId,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userEmail: user.email || '',
        serviceId,
        serviceName,
        ratings: {
          overall: overallRating,
          serviceQuality: serviceQuality || overallRating,
          professionalism: professionalismRating || overallRating,
          punctuality: punctualityRating || overallRating,
          valueForMoney: valueForMoney || overallRating
        },
        positivePoints: positivePoints.trim(),
        negativePoints: negativePoints.trim(),
        suggestions: suggestions.trim(),
        wouldRecommend,
        wouldBookAgain,
        status: 'submitted',
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'feedback'), feedbackData);

      setSuccess(true);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Error submitting feedback:', err);
      setError(err.message || 'Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="bg-white rounded-2xl p-8 max-w-md text-center"
        >
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Thank You!</h3>
          <p className="text-gray-600">
            Your feedback has been submitted successfully. It will help us improve our services.
          </p>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Service Feedback</h2>
            <p className="text-sm text-gray-600 mt-1">{serviceName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Overall Rating */}
          <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6">
            <RatingInput
              label="Overall Experience *"
              value={overallRating}
              onChange={setOverallRating}
            />
          </div>

          {/* Detailed Ratings */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Rate Different Aspects</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <RatingInput
                label="Service Quality"
                value={serviceQuality}
                onChange={setServiceQuality}
              />
              <RatingInput
                label="Professionalism"
                value={professionalismRating}
                onChange={setProfessionalismRating}
              />
              <RatingInput
                label="Punctuality"
                value={punctualityRating}
                onChange={setPunctualityRating}
              />
              <RatingInput
                label="Value for Money"
                value={valueForMoney}
                onChange={setValueForMoney}
              />
            </div>
          </div>

          {/* Text Feedback */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Tell Us More</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What did you like?
              </label>
              <textarea
                value={positivePoints}
                onChange={(e) => setPositivePoints(e.target.value)}
                placeholder="Share the positive aspects of your experience..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What could be improved?
              </label>
              <textarea
                value={negativePoints}
                onChange={(e) => setNegativePoints(e.target.value)}
                placeholder="Share any concerns or areas for improvement..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Any suggestions?
              </label>
              <textarea
                value={suggestions}
                onChange={(e) => setSuggestions(e.target.value)}
                placeholder="How can we serve you better?"
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
          </div>

          {/* Yes/No Questions */}
          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-3">
                Would you recommend this service to others? *
              </p>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setWouldRecommend(true)}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    wouldRecommend === true
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setWouldRecommend(false)}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    wouldRecommend === false
                      ? 'bg-red-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  No
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-3">
                Would you book this service again? *
              </p>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setWouldBookAgain(true)}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    wouldBookAgain === true
                      ? 'bg-green-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setWouldBookAgain(false)}
                  className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
                    wouldBookAgain === false
                      ? 'bg-red-600 text-white'
                      : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  No
                </button>
              </div>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-900">
                <p className="font-medium mb-1">Private Feedback</p>
                <p className="text-blue-800">
                  This feedback is only visible to our team and will not be published publicly. 
                  It helps us improve our service quality.
                </p>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-lg">
              <AlertCircle className="h-5 w-5" />
              <p>{error}</p>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? (
                'Submitting...'
              ) : (
                <>
                  <Send className="h-5 w-5" />
                  Submit Feedback
                </>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
