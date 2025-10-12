import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Calendar, Star, Users, TrendingUp, Bell, Settings, 
  MapPin, Phone, Edit, Plus, Eye, Clock,
  CheckCircle, XCircle, AlertCircle, DollarSign,
  BarChart3, Package, MessageSquare, FileText
} from 'lucide-react';

interface Booking {
  id: string;
  customerName: string;
  service: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  amount: number;
  location: string;
  phone: string;
}

interface Review {
  id: string;
  customerName: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
}

export default function ProviderDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Mock provider data
  const provider = {
    name: 'John Doe',
    businessName: 'Expert Home Services',
    category: 'Home Cleaning',
    rating: 4.8,
    totalReviews: 124,
    totalBookings: 456,
    completedJobs: 398,
    phone: '+91 9876543210',
    email: 'john@example.com',
    location: 'Mumbai, Maharashtra',
    joinDate: 'Jan 2023',
    verified: true
  };

  // Mock bookings data
  const bookings: Booking[] = [
    {
      id: '1',
      customerName: 'Priya Sharma',
      service: 'House Deep Cleaning',
      date: '2024-01-15',
      time: '10:00 AM',
      status: 'pending',
      amount: 1500,
      location: 'Bandra West, Mumbai',
      phone: '+91 9876543210'
    },
    {
      id: '2',
      customerName: 'Rahul Kumar',
      service: 'Office Cleaning',
      date: '2024-01-14',
      time: '2:00 PM',
      status: 'in-progress',
      amount: 2000,
      location: 'Andheri East, Mumbai',
      phone: '+91 8765432109'
    },
    {
      id: '3',
      customerName: 'Sneha Patel',
      service: 'Sofa Cleaning',
      date: '2024-01-13',
      time: '11:00 AM',
      status: 'completed',
      amount: 800,
      location: 'Juhu, Mumbai',
      phone: '+91 7654321098'
    }
  ];

  // Mock reviews data
  const reviews: Review[] = [
    {
      id: '1',
      customerName: 'Amit Singh',
      service: 'House Cleaning',
      rating: 5,
      comment: 'Excellent service! Very professional and thorough cleaning.',
      date: '2024-01-10'
    },
    {
      id: '2',
      customerName: 'Kavya Reddy',
      service: 'Kitchen Deep Clean',
      rating: 4,
      comment: 'Good work, arrived on time. Could improve on some details.',
      date: '2024-01-08'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <AlertCircle className="h-4 w-4" />;
      case 'confirmed': return <CheckCircle className="h-4 w-4" />;
      case 'in-progress': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const StatCard = ({ title, value, change, icon: Icon, color }: {
    title: string;
    value: string;
    change?: string;
    icon: any;
    color: string;
  }) => (
    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
          {change && (
            <p className={`text-sm font-medium mt-1 ${
              change.startsWith('+') ? 'text-green-600' : 'text-red-600'
            }`}>
              {change} from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  );

  const BookingCard = ({ booking }: { booking: Booking }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold text-gray-900">{booking.customerName}</h3>
          <p className="text-sm text-gray-600">{booking.service}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(booking.status)}`}>
          {getStatusIcon(booking.status)}
          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
        </span>
      </div>
      
      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{booking.date} at {booking.time}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>{booking.location}</span>
        </div>
        <div className="flex items-center gap-2">
          <DollarSign className="h-4 w-4" />
          <span>₹{booking.amount}</span>
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        {booking.status === 'pending' && (
          <>
            <button className="flex-1 bg-green-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-green-700 transition-colors">
              Accept
            </button>
            <button className="flex-1 bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors">
              Decline
            </button>
          </>
        )}
        {booking.status === 'confirmed' && (
          <button className="flex-1 bg-blue-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors">
            Start Job
          </button>
        )}
        {booking.status === 'in-progress' && (
          <button className="flex-1 bg-purple-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-purple-700 transition-colors">
            Complete Job
          </button>
        )}
        <button className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <Phone className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  const ReviewCard = ({ review }: { review: Review }) => (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="font-medium text-gray-900">{review.customerName}</h3>
          <p className="text-sm text-gray-600">{review.service}</p>
        </div>
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={`h-4 w-4 ${
                i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
              }`} 
            />
          ))}
        </div>
      </div>
      <p className="text-gray-700 text-sm mb-2">{review.comment}</p>
      <p className="text-xs text-gray-500">{review.date}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-2xl font-bold text-primary-600">
                RAPS<span className="text-secondary-600">APP</span>
              </Link>
              <div className="text-sm text-gray-600">
                Provider Dashboard
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900">
                <Bell className="h-6 w-6" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 text-gray-600 hover:text-gray-900">
                <Settings className="h-6 w-6" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">
                    {provider.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{provider.name}</p>
                  <p className="text-xs text-gray-600">{provider.businessName}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'bookings', label: 'Bookings', icon: Calendar },
              { id: 'reviews', label: 'Reviews', icon: Star },
              { id: 'services', label: 'My Services', icon: Package },
              { id: 'messages', label: 'Messages', icon: MessageSquare },
              { id: 'reports', label: 'Reports', icon: FileText }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center space-x-2 py-4 border-b-2 transition-colors ${
                  activeTab === id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard
                title="Total Bookings"
                value={provider.totalBookings.toString()}
                change="+12%"
                icon={Calendar}
                color="bg-blue-500"
              />
              <StatCard
                title="Completed Jobs"
                value={provider.completedJobs.toString()}
                change="+8%"
                icon={CheckCircle}
                color="bg-green-500"
              />
              <StatCard
                title="Average Rating"
                value={provider.rating.toString()}
                change="+0.2"
                icon={Star}
                color="bg-yellow-500"
              />
              <StatCard
                title="This Month Earnings"
                value="₹45,230"
                change="+15%"
                icon={DollarSign}
                color="bg-purple-500"
              />
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Plus className="h-5 w-5 text-primary-600" />
                  <span className="font-medium text-gray-900">Add Service</span>
                </button>
                <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Edit className="h-5 w-5 text-primary-600" />
                  <span className="font-medium text-gray-900">Edit Profile</span>
                </button>
                <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <Eye className="h-5 w-5 text-primary-600" />
                  <span className="font-medium text-gray-900">View Analytics</span>
                </button>
                <button className="flex items-center space-x-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <TrendingUp className="h-5 w-5 text-primary-600" />
                  <span className="font-medium text-gray-900">Boost Profile</span>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Recent Bookings */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Bookings</h2>
                    <button 
                      onClick={() => setActiveTab('bookings')}
                      className="text-primary-600 text-sm font-medium hover:text-primary-500"
                    >
                      View All
                    </button>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {bookings.slice(0, 3).map(booking => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))}
                </div>
              </div>

              {/* Recent Reviews */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Reviews</h2>
                    <button 
                      onClick={() => setActiveTab('reviews')}
                      className="text-primary-600 text-sm font-medium hover:text-primary-500"
                    >
                      View All
                    </button>
                  </div>
                </div>
                <div className="p-6 space-y-4">
                  {reviews.slice(0, 2).map(review => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              </div>
            </div>

            {/* Profile Status */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Status</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    {provider.verified ? (
                      <CheckCircle className="h-8 w-8 text-green-500" />
                    ) : (
                      <XCircle className="h-8 w-8 text-red-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Verification Status</p>
                    <p className={`text-sm ${provider.verified ? 'text-green-600' : 'text-red-600'}`}>
                      {provider.verified ? 'Verified' : 'Pending Verification'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <Star className="h-8 w-8 text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Rating</p>
                    <p className="text-sm text-gray-600">
                      {provider.rating}/5 ({provider.totalReviews} reviews)
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex-shrink-0">
                    <Users className="h-8 w-8 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Profile Views</p>
                    <p className="text-sm text-gray-600">234 this month</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Bookings Tab */}
        {activeTab === 'bookings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
              <div className="flex space-x-2">
                <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
                  <option>All Status</option>
                  <option>Pending</option>
                  <option>Confirmed</option>
                  <option>Completed</option>
                </select>
                <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
                  <option>This Month</option>
                  <option>Last Month</option>
                  <option>This Year</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {bookings.map(booking => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">Customer Reviews</h1>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-3xl font-bold text-gray-900">{provider.rating}</div>
                  <div className="flex items-center justify-end">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        className={`h-4 w-4 ${
                          i < Math.floor(provider.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`} 
                      />
                    ))}
                  </div>
                  <div className="text-sm text-gray-600">{provider.totalReviews} reviews</div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {reviews.map(review => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          </motion.div>
        )}

        {/* Other tabs content would go here */}
        {activeTab === 'services' && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Manage Your Services</h3>
            <p className="text-gray-600 mb-4">Add, edit, and manage the services you offer</p>
            <button className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700">
              Add New Service
            </button>
          </div>
        )}

        {activeTab === 'messages' && (
          <div className="text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Customer Messages</h3>
            <p className="text-gray-600">Communicate with your customers directly</p>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="text-center py-12">
            <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Business Reports</h3>
            <p className="text-gray-600">View detailed analytics and earnings reports</p>
          </div>
        )}
      </main>
    </div>
  );
}
