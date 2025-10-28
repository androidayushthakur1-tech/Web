// Public Review Types
export interface Review {
  id: string;
  serviceId: string;
  serviceName: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhoto?: string;
  rating: number;
  title: string;
  comment: string;
  images?: string[];
  helpful: number;
  notHelpful: number;
  verified: boolean; // User has booked this service
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
}

// Private Feedback Types (only visible to admin)
export interface Feedback {
  id: string;
  orderId: string;
  userId: string;
  userName: string;
  userEmail: string;
  serviceId: string;
  serviceName: string;
  
  // Rating categories
  overallRating: number;
  serviceQuality: number;
  professionalismRating: number;
  punctualityRating: number;
  valueForMoney: number;
  
  // Feedback content
  positivePoints: string;
  negativePoints: string;
  suggestions: string;
  
  // Additional info
  wouldRecommend: boolean;
  wouldBookAgain: boolean;
  
  status: 'submitted' | 'reviewed' | 'acted_upon';
  adminNotes?: string;
  createdAt: string;
  reviewedAt?: string;
}

// Review Statistics
export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  ratingDistribution: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  verifiedPurchases: number;
  totalHelpful: number;
}
