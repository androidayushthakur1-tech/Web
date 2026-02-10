/**
 * Service Task Types
 * 
 * Service providers operate on individual tasks, not full orders.
 * This enables better scaling, fair distribution, and partial fulfillment.
 */

export type TaskStatus = 'pending' | 'offered' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'failed';
export type PayoutStatus = 'pending' | 'eligible' | 'processing' | 'settled' | 'failed';

export interface ServiceTask {
  // Identification
  taskId: string;
  orderId: string;
  serviceId: string;
  serviceName: string;
  
  // Service Details
  serviceCategory: string;
  serviceDuration: number; // in minutes
  servicePrice: number;
  
  // Scheduling
  date: string; // YYYY-MM-DD format
  timeSlot: string; // e.g., "10:00 AM"
  estimatedStartTime: Date;
  estimatedEndTime: Date;
  
  // Location
  address: {
    fullName: string;
    phone: string;
    email: string;
    fullAddress: string;
    city: string;
    state: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
  };
  
  // Provider Assignment
  providerId: string | null;
  providerName?: string;
  assignedAt?: Date;
  
  // Status & Tracking
  status: TaskStatus;
  statusHistory: {
    status: TaskStatus;
    timestamp: Date;
    note?: string;
  }[];
  
  // Financial
  payoutAmount: number; // What provider earns for this task
  payoutStatus: PayoutStatus;
  platformFee: number;
  
  // Customer Info
  customerId: string;
  customerName: string;
  quantity: number; // Number of people/units
  
  // Add-ons (if any)
  addons?: {
    id: string;
    name: string;
    price: number;
    duration?: number;
  }[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
  
  // Grouping (for multi-service orders)
  relatedTaskIds?: string[]; // Other tasks from same order
  isGroupBooking?: boolean; // Multiple services at same location
}

export interface TaskGroup {
  orderId: string;
  customerId: string;
  tasks: ServiceTask[];
  address: ServiceTask['address'];
  date: string;
  totalDuration: number;
  totalPayout: number;
  canBeGrouped: boolean; // Whether tasks have compatible timings
  timeGap?: number; // Minutes between tasks
}

export interface ProviderProfile {
  providerId: string;
  name: string;
  email: string;
  phone: string;
  skills: string[]; // Service categories they can handle
  workingHours: {
    start: string; // e.g., "09:00"
    end: string; // e.g., "18:00"
    daysOfWeek: number[]; // 0-6 (Sunday-Saturday)
  };
  serviceRadius: number; // in kilometers
  location: {
    latitude: number;
    longitude: number;
    city: string;
    state: string;
  };
  availability: {
    [date: string]: { // YYYY-MM-DD
      slots: string[]; // ["09:00-10:00", "10:00-11:00", ...]
      bookedSlots: string[];
    };
  };
  rating: number;
  completedTasks: number;
  activeTasksCount: number;
  maxConcurrentTasks: number;
}

export interface TaskAcceptanceRequest {
  taskId: string;
  providerId: string;
  acceptMultiple?: boolean; // If true, accept all related tasks
  relatedTaskIds?: string[]; // Which related tasks to accept
}

export interface TaskAcceptanceResponse {
  success: boolean;
  acceptedTaskIds: string[];
  message: string;
  lockedTasks?: string[]; // Tasks locked from other providers
  earnings: number;
  estimatedDuration: number;
}
