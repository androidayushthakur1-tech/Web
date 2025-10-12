import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, ShoppingBag, Clock, Settings, Star, CreditCard, MapPin, Phone, Mail } from 'lucide-react';

export default function AccountPage() {
  const [activeTab, setActiveTab] = useState('profile');

  const userOrders = [
    {
      id: '#RAP123456',
      date: '2024-01-15',
      services: ['Deep House Cleaning', 'Plumbing Repair'],
      total: 3300,
      status: 'Completed',
      rating: 5
    },
    {
      id: '#RAP123457',
      date: '2024-01-10',
      services: ['AC Service & Repair'],
      total: 1200,
      status: 'Completed',
      rating: 4
    },
    {
      id: '#RAP123458',
      date: '2024-01-08',
      services: ['Electrical Work'],
      total: 800,
      status: 'In Progress',
      rating: null
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-8">My Account</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-lg p-6"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900">John Doe</h3>
                <p className="text-gray-600">john.doe@email.com</p>
              </div>
              
              <nav className="space-y-2">
                <button
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'profile'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <User className="h-5 w-5" />
                  <span>Profile</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('orders')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'orders'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <ShoppingBag className="h-5 w-5" />
                  <span>Order History</span>
                </button>
                
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === 'settings'
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Settings className="h-5 w-5" />
                  <span>Settings</span>
                </button>
              </nav>
            </motion.div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-white rounded-2xl shadow-lg p-8"
            >
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Information</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <div className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                        <User className="h-5 w-5 text-gray-400" />
                        <span className="text-gray-900">John Doe</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                        <Mail className="h-5 w-5 text-gray-400" />
                        <span className="text-gray-900">john.doe@email.com</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <div className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                        <Phone className="h-5 w-5 text-gray-400" />
                        <span className="text-gray-900">+91 98765 43210</span>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Location
                      </label>
                      <div className="flex items-center space-x-3 p-3 border border-gray-300 rounded-lg bg-gray-50">
                        <MapPin className="h-5 w-5 text-gray-400" />
                        <span className="text-gray-900">Chandigarh, India</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-8">
                    <button className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors">
                      Edit Profile
                    </button>
                  </div>
                  
                  {/* Stats */}
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-blue-50 p-6 rounded-lg text-center">
                      <ShoppingBag className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-blue-900">12</div>
                      <div className="text-blue-700">Total Orders</div>
                    </div>
                    
                    <div className="bg-green-50 p-6 rounded-lg text-center">
                      <Star className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-green-900">4.8</div>
                      <div className="text-green-700">Average Rating</div>
                    </div>
                    
                    <div className="bg-purple-50 p-6 rounded-lg text-center">
                      <CreditCard className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-900">₹25,600</div>
                      <div className="text-purple-700">Total Spent</div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>
                  
                  <div className="space-y-6">
                    {userOrders.map((order, index) => (
                      <motion.div
                        key={order.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 * index }}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg">{order.id}</h3>
                            <p className="text-gray-600 flex items-center space-x-2 mt-1">
                              <Clock className="h-4 w-4" />
                              <span>{new Date(order.date).toLocaleDateString()}</span>
                            </p>
                          </div>
                          
                          <div className="flex items-center space-x-4 mt-4 md:mt-0">
                            <span
                              className={`px-3 py-1 rounded-full text-sm font-medium ${
                                order.status === 'Completed'
                                  ? 'bg-green-100 text-green-800'
                                  : order.status === 'In Progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}
                            >
                              {order.status}
                            </span>
                            
                            <span className="text-xl font-bold text-gray-900">
                              ₹{order.total.toLocaleString()}
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Services:</h4>
                            <ul className="space-y-1">
                              {order.services.map((service, idx) => (
                                <li key={idx} className="text-gray-600">• {service}</li>
                              ))}
                            </ul>
                          </div>
                          
                          {order.rating && (
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">Your Rating:</h4>
                              <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-5 w-5 ${
                                      i < order.rating
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                                <span className="ml-2 text-gray-600">({order.rating}/5)</span>
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className="flex space-x-4 mt-4 pt-4 border-t border-gray-200">
                          <button className="text-primary-600 hover:text-primary-700 font-medium">
                            View Details
                          </button>
                          {order.status === 'Completed' && !order.rating && (
                            <button className="text-green-600 hover:text-green-700 font-medium">
                              Rate Service
                            </button>
                          )}
                          <button className="text-blue-600 hover:text-blue-700 font-medium">
                            Reorder
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>
                  
                  <div className="space-y-8">
                    {/* Notification Settings */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">Email Notifications</p>
                            <p className="text-sm text-gray-600">Receive updates about your orders via email</p>
                          </div>
                          <button className="bg-primary-600 relative inline-flex h-6 w-11 items-center rounded-full transition-colors">
                            <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition-transform" />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">SMS Notifications</p>
                            <p className="text-sm text-gray-600">Get SMS updates for booking confirmations</p>
                          </div>
                          <button className="bg-gray-200 relative inline-flex h-6 w-11 items-center rounded-full transition-colors">
                            <span className="translate-x-1 inline-block h-4 w-4 transform rounded-full bg-white transition-transform" />
                          </button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">Marketing Communications</p>
                            <p className="text-sm text-gray-600">Receive promotional offers and updates</p>
                          </div>
                          <button className="bg-primary-600 relative inline-flex h-6 w-11 items-center rounded-full transition-colors">
                            <span className="translate-x-6 inline-block h-4 w-4 transform rounded-full bg-white transition-transform" />
                          </button>
                        </div>
                      </div>
                    </div>
                    
                    {/* Privacy Settings */}
                    <div className="border-t border-gray-200 pt-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Privacy</h3>
                      <div className="space-y-4">
                        <button className="text-primary-600 hover:text-primary-700 font-medium">
                          Download My Data
                        </button>
                        <br />
                        <button className="text-red-600 hover:text-red-700 font-medium">
                          Delete Account
                        </button>
                      </div>
                    </div>
                    
                    {/* Security */}
                    <div className="border-t border-gray-200 pt-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Security</h3>
                      <div className="space-y-4">
                        <button className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors">
                          Change Password
                        </button>
                        <div className="text-sm text-gray-600">
                          Last password change: December 15, 2023
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
