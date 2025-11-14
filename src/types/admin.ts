// Admin Types
// Admin Panel Type Definitions

export type AdminRole = 'super_admin' | 'admin' | 'moderator' | 'viewer';

export interface AdminUser {
  id?: string;
  email: string;
  fullName: string;
  role: AdminRole;
  permissions: AdminPermissions;
  createdAt: string;
  lastLogin?: string;
  isActive?: boolean;
  createdBy?: string;
}

export interface AdminPermissions {
  canManageServices: boolean;
  canManageCategories: boolean;
  canManageUsers: boolean;
  canViewOrders: boolean;
  canManageOrders: boolean;
  canViewFeedback: boolean;
  canViewAnalytics: boolean;
  canManageAdmins: boolean;
}

export interface AdminStats {
  totalUsers: number;
  totalOrders: number;
  totalRevenue: number;
  activeServices: number;
  pendingOrders: number;
  completedOrders: number;
  totalReviews: number;
  pendingReviews: number;
  totalFeedback: number;
  newUsersThisMonth: number;
  ordersThisMonth: number;
  revenueThisMonth: number;
}

export interface ServiceFormData {
  name: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  originalPrice?: number;
  duration: string;
  images: string[];
  tags: string[];
  available: boolean;
  featured: boolean;
  provider: {
    name: string;
    rating: number;
    experience: string;
    profileImage?: string;
  };
  includes: string[];
  excludes?: string[];
  faqs?: Array<{
    question: string;
    answer: string;
  }>;
}

export interface CategoryFormData {
  name: string;
  description: string;
  icon: string;
  image: string;
  featured: boolean;
  active: boolean;
  order: number;
}

// Feedback Types
export interface CustomerFeedback {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  orderId: string;
  providerId: string;
  providerName: string;
  serviceId: string;
  serviceName: string;
  rating: number;
  serviceQuality: number;
  professionalism: number;
  punctuality: number;
  valueForMoney: number;
  review: string;
  wouldRecommend: boolean;
  status: 'active' | 'hidden' | 'flagged';
  createdAt: string;
  updatedAt?: string;
}

export interface ServiceProviderFeedback {
  id: string;
  providerId: string;
  providerName: string;
  totalRatings: number;
  averageRating: number;
  ratingBreakdown: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  totalReviews: number;
  verifiedReviews: number;
  recentReviews: CustomerFeedback[];
  serviceQuality: number;
  professionalism: number;
  punctuality: number;
  valueForMoney: number;
  recommendationRate: number;
}

export interface AppFeedback {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  platform: 'ios' | 'android';
  appVersion: string;
  deviceInfo: string;
  category: 'bug' | 'feature_request' | 'performance' | 'ui_ux' | 'general';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  subject: string;
  message: string;
  rating: number;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  screenshots?: string[];
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
}

export interface WebsiteFeedback {
  id: string;
  userId?: string;
  userName?: string;
  userEmail?: string;
  page: string;
  category: 'navigation' | 'booking' | 'payment' | 'ui_ux' | 'performance' | 'content' | 'other';
  priority: 'low' | 'medium' | 'high';
  subject: string;
  message: string;
  browser?: string;
  deviceType?: string;
  status: 'new' | 'reviewed' | 'in_progress' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt?: string;
  resolvedAt?: string;
  respondedAt?: string;
}
