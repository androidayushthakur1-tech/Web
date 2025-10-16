import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Award, 
  CheckCircle, 
  Calendar,
  Clock,
  Users,
  TrendingUp,
  Shield,
  Camera
} from 'lucide-react';

export default function ServiceProviderPage() {
  const [activeTab, setActiveTab] = useState('overview');

  const provider = {
    id: 1,
    name: "Sarah Johnson",
    title: "Professional Beauty Specialist",
    rating: 4.9,
    reviewCount: 247,
    experience: "5 years",
    location: "Bilaspur, Himachal Pradesh",
    phone: "+91 98765 43210",
    email: "sarah@rapsapp.in",
    avatar: "/api/placeholder/120/120",
    coverImage: "/api/placeholder/800/300",
    verified: true,
    completedJobs: 1250,
    responseTime: "< 1 hour",
    services: [
      { name: "Hydration Facial", price: 799, rating: 4.9, bookings: 156 },
      { name: "Brightening Facial", price: 999, rating: 4.8, bookings: 132 },
      { name: "Deep Cleansing Facial", price: 1039, rating: 4.9, bookings: 98 }
    ],
    about: "Professional beauty specialist with over 5 years of experience in providing premium beauty services. Certified in advanced skincare treatments and dedicated to helping clients achieve their beauty goals.",
    certifications: [
      "Advanced Skincare Specialist Certification",
      "Professional Beauty Therapy Diploma",
      "Hygiene and Safety Certification"
    ],
    gallery: [
      "/api/placeholder/200/200",
      "/api/placeholder/200/200",
      "/api/placeholder/200/200",
      "/api/placeholder/200/200"
    ]
  };

  const reviews = [
    {
      id: 1,
      user: "Priya Sharma",
      rating: 5,
      date: "2024-01-10",
      service: "Hydration Facial",
      comment: "Amazing service! Sarah is very professional and skilled. My skin feels so much better after the treatment.",
      avatar: "/api/placeholder/40/40"
    },
    {
      id: 2,
      user: "Anjali Gupta",
      rating: 5,
      date: "2024-01-08",
      service: "Deep Cleansing Facial",
      comment: "Excellent work and very punctual. Highly recommended for anyone looking for quality beauty services.",
      avatar: "/api/placeholder/40/40"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Section */}
      <div className="relative h-80 bg-gradient-to-r from-primary-600 to-secondary-600">
        <img
          src={provider.coverImage}
          alt="Cover"
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-end space-x-6">
              <div className="relative">
                <img
                  src={provider.avatar}
                  alt={provider.name}
                  className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                />
                {provider.verified && (
                  <div className="absolute -top-2 -right-2 bg-green-500 text-white p-2 rounded-full">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                )}
              </div>
              
              <div className="text-white pb-4">
                <h1 className="text-3xl md:text-4xl font-bold mb-2">{provider.name}</h1>
                <p className="text-xl text-primary-100 mb-3">{provider.title}</p>
                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 fill-current mr-1" />
                    <span className="font-semibold">{provider.rating}</span>
                    <span className="ml-1 text-primary-200">({provider.reviewCount} reviews)</span>
                  </div>
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 mr-1" />
                    <span>{provider.location}</span>
                  </div>
                  <div className="flex items-center">
                    <Award className="h-5 w-5 mr-1" />
                    <span>{provider.experience} experience</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'services', label: 'Services' },
              { id: 'reviews', label: 'Reviews' },
              { id: 'gallery', label: 'Gallery' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-2 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <Users className="h-8 w-8 text-primary-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-900">{provider.completedJobs}</div>
                    <div className="text-sm text-gray-600">Jobs Completed</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <Clock className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-900">{provider.responseTime}</div>
                    <div className="text-sm text-gray-600">Response Time</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-900">{provider.rating}</div>
                    <div className="text-sm text-gray-600">Average Rating</div>
                  </div>
                  <div className="bg-white rounded-lg shadow-md p-4 text-center">
                    <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="text-2xl font-bold text-gray-900">98%</div>
                    <div className="text-sm text-gray-600">Success Rate</div>
                  </div>
                </div>

                {/* About Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">About {provider.name}</h2>
                  <p className="text-gray-600 leading-relaxed">{provider.about}</p>
                </div>

                {/* Certifications */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Certifications</h2>
                  <div className="space-y-2">
                    {provider.certifications.map((cert, index) => (
                      <div key={index} className="flex items-center">
                        <Shield className="h-5 w-5 text-green-600 mr-3" />
                        <span className="text-gray-700">{cert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'services' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                {provider.services.map((service, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                      <span className="text-2xl font-bold text-primary-600">₹{service.price}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center">
                        <Star className="h-4 w-4 text-yellow-500 fill-current mr-1" />
                        <span>{service.rating}</span>
                      </div>
                      <span>{service.bookings} bookings</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {reviews.map(review => (
                  <div key={review.id} className="bg-white rounded-lg shadow-md p-6">
                    <div className="flex items-start space-x-4">
                      <img
                        src={review.avatar}
                        alt={review.user}
                        className="w-12 h-12 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{review.user}</h4>
                          <span className="text-sm text-gray-500">{review.date}</span>
                        </div>
                        <div className="flex items-center mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < review.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="ml-2 text-sm text-gray-600">for {review.service}</span>
                        </div>
                        <p className="text-gray-700">{review.comment}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {activeTab === 'gallery' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="grid grid-cols-2 md:grid-cols-3 gap-4"
              >
                {provider.gallery.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image}
                      alt={`Gallery ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                      <Camera className="h-8 w-8 text-white" />
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-700">{provider.phone}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-700">{provider.email}</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                  <span className="text-gray-700">{provider.location}</span>
                </div>
              </div>
            </div>

            {/* Book Service */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Book a Service</h3>
              <button className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center">
                <Calendar className="mr-2 h-5 w-5" />
                Schedule Appointment
              </button>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Member Since</span>
                  <span className="font-medium">Jan 2019</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Services Offered</span>
                  <span className="font-medium">{provider.services.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Languages</span>
                  <span className="font-medium">Hindi, English</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
