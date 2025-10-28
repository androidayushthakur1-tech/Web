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
