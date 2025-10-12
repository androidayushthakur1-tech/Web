import { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, 
  Clock, 
  MapPin, 
  Plus, 
  Minus, 
  Heart, 
  Share2, 
  Shield, 
  Award, 
  Users, 
  Phone,
  MessageSquare,
  CheckCircle,
  ArrowLeft,
  Package,
  Plane
} from 'lucide-react';

interface ServiceAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  duration?: string;
  popular?: boolean;
}

interface TravelPackage {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  duration: string;
  includes: string[];
  popular?: boolean;
}

export default function ServiceDetailPage() {
  const { id } = useParams();
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [customRequest, setCustomRequest] = useState('');
  const [quoteAmount, setQuoteAmount] = useState('');
  const [showQuoteForm, setShowQuoteForm] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock service data - in real app, fetch based on ID
  const service = {
    id: id || '1',
    name: 'Premium Hydration Facial',
    category: 'beauty',
    price: 799,
    originalPrice: 999,
    rating: 4.9,
    reviewCount: 156,
    duration: '60 min',
    description: 'Experience our signature hydration facial treatment that rejuvenates your skin with premium organic products. Our expert beauticians provide personalized care to give you glowing, healthy skin.',
    longDescription: 'Our Premium Hydration Facial is a comprehensive skincare treatment designed to deeply moisturize and revitalize your skin. Using cutting-edge techniques and premium organic products, our certified beauticians will cleanse, exfoliate, and hydrate your skin, leaving you with a radiant, youthful glow.',
    provider: 'Beauty Expert Sarah',
    location: 'Chandigarh',
    images: [
      'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&fit=crop&crop=face',
      'https://images.unsplash.com/photo-1596178065887-1198b6148b2b?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&h=400&fit=crop'
    ],
    discount: 20,
    popular: true,
    features: [
      'Deep cleansing and exfoliation',
      'Organic product application',
      'Professional skin analysis',
      'Relaxing facial massage',
      'Moisturizing treatment',
      'UV protection application'
    ],
    includes: [
      'Pre-treatment consultation',
      'Premium organic products',
      'Professional equipment',
      'Post-treatment skincare guide',
      '7-day follow-up support'
    ],
    hasAddons: true,
    hasTravelPackages: false,
    allowsCustomQuote: true
  };

  const addons: ServiceAddon[] = [
    {
      id: 'eye-treatment',
      name: 'Eye Treatment',
      description: 'Specialized under-eye treatment for dark circles and puffiness',
      price: 299,
      duration: '15 min',
      popular: true
    },
    {
      id: 'neck-treatment',
      name: 'Neck & Décolletage Care',
      description: 'Anti-aging treatment for neck and chest area',
      price: 399,
      duration: '20 min'
    },
    {
      id: 'lip-treatment',
      name: 'Lip Hydration Treatment',
      description: 'Intensive lip moisturizing and plumping treatment',
      price: 199,
      duration: '10 min'
    },
    {
      id: 'hair-mask',
      name: 'Hair Conditioning Mask',
      description: 'Deep conditioning treatment for healthy, shiny hair',
      price: 499,
      duration: '30 min'
    }
  ];

  const travelPackages: TravelPackage[] = [
    {
      id: 'goa-wellness',
      name: 'Goa Wellness Retreat',
      description: 'Complete beauty and wellness package in beautiful Goa',
      basePrice: 15999,
      duration: '3 Days / 2 Nights',
      includes: [
        'Accommodation in 4-star resort',
        'Daily beauty treatments',
        'Healthy meals included',
        'Beach yoga sessions',
        'Spa access',
        'Transportation'
      ],
      popular: true
    },
    {
      id: 'rishikesh-detox',
      name: 'Rishikesh Detox Package',
      description: 'Spiritual and physical cleansing in the yoga capital',
      basePrice: 12999,
      duration: '4 Days / 3 Nights',
      includes: [
        'Ashram accommodation',
        'Ayurvedic treatments',
        'Yoga and meditation sessions',
        'Organic vegetarian meals',
        'Ganges aarti experience',
        'Guide services'
      ]
    }
  ];

  const reviews = [
    {
      id: 1,
      name: 'Priya Sharma',
      rating: 5,
      date: '2024-01-15',
      comment: 'Absolutely amazing service! Sarah is so professional and my skin has never looked better.',
      helpful: 12,
      verified: true
    },
    {
      id: 2,
      name: 'Anjali Gupta',
      rating: 5,
      date: '2024-01-10',
      comment: 'The hydration facial was incredible. Worth every penny! Will definitely book again.',
      helpful: 8,
      verified: true
    },
    {
      id: 3,
      name: 'Meera Singh',
      rating: 4,
      date: '2024-01-05',
      comment: 'Great service and very relaxing. The organic products made my skin glow.',
      helpful: 5,
      verified: false
    }
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handleAddonToggle = (addonId: string) => {
    setSelectedAddons(prev => 
      prev.includes(addonId) 
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const calculateTotal = () => {
    let total = service.price * quantity;
    
    selectedAddons.forEach(addonId => {
      const addon = addons.find(a => a.id === addonId);
      if (addon) total += addon.price * quantity;
    });

    if (selectedPackage) {
      const pkg = travelPackages.find(p => p.id === selectedPackage);
      if (pkg) total += pkg.basePrice;
    }

    return total;
  };

  const calculateDuration = () => {
    let totalMinutes = parseInt(service.duration.split(' ')[0]);
    
    selectedAddons.forEach(addonId => {
      const addon = addons.find(a => a.id === addonId);
      if (addon?.duration) {
        totalMinutes += parseInt(addon.duration.split(' ')[0]);
      }
    });

    return `${totalMinutes} min`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-primary-600">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-primary-600">Services</Link>
            <span>/</span>
            <span className="text-gray-900">{service.name}</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Left Column - Service Details */}
          <div className="flex-1">
            {/* Back Button */}
            <Link 
              to="/services"
              className="inline-flex items-center space-x-2 text-gray-600 hover:text-primary-600 mb-6"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Services</span>
            </Link>

            {/* Image Gallery */}
            <div className="mb-8">
              <div className="relative">
                <img
                  src={service.images[currentImageIndex]}
                  alt={service.name}
                  className="w-full h-96 object-cover rounded-2xl"
                />
                <div className="absolute top-4 right-4 flex space-x-2">
                  <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                    <Heart className="h-5 w-5" />
                  </button>
                  <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                    <Share2 className="h-5 w-5" />
                  </button>
                </div>
                {service.popular && (
                  <div className="absolute top-4 left-4 bg-yellow-400 text-gray-900 px-3 py-1 rounded-full text-sm font-semibold">
                    Popular Choice
                  </div>
                )}
              </div>
              
              {/* Thumbnail Gallery */}
              <div className="flex space-x-4 mt-4 overflow-x-auto">
                {service.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                      currentImageIndex === index ? 'border-primary-500' : 'border-gray-200'
                    }`}
                  >
                    <img src={image} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Service Information */}
            <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{service.name}</h1>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{service.rating}</span>
                      <span>({service.reviewCount} reviews)</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{service.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{service.location}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary-600">₹{service.price}</div>
                  {service.originalPrice && (
                    <div className="text-lg text-gray-400 line-through">₹{service.originalPrice}</div>
                  )}
                  {service.discount && (
                    <div className="text-sm text-green-600 font-semibold">{service.discount}% OFF</div>
                  )}
                </div>
              </div>

              {/* Tabs */}
              <div className="border-b border-gray-200 mb-6">
                <nav className="-mb-px flex space-x-8">
                  {[
                    { id: 'overview', name: 'Overview' },
                    { id: 'details', name: 'What\'s Included' },
                    { id: 'reviews', name: 'Reviews' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-1 border-b-2 font-medium text-sm ${
                        activeTab === tab.id
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      {tab.name}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <p className="text-gray-700 leading-relaxed">{service.longDescription}</p>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Key Features</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {service.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <span className="text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 pt-4 border-t">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-blue-500" />
                      <span className="text-sm text-gray-600">Satisfaction Guaranteed</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Award className="h-5 w-5 text-purple-500" />
                      <span className="text-sm text-gray-600">Certified Professional</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-gray-600">500+ Happy Customers</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">What's Included</h3>
                  <div className="space-y-3">
                    {service.includes.map((item, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  {reviews.map(review => (
                    <div key={review.id} className="border-b border-gray-200 pb-6 last:border-0">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-semibold text-gray-900">{review.name}</span>
                            {review.verified && (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                Verified
                              </span>
                            )}
                          </div>
                          <div className="flex items-center space-x-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-4 w-4 ${
                                  i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                            <span className="text-sm text-gray-500 ml-2">{review.date}</span>
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-700 mb-3">{review.comment}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <button className="hover:text-primary-600">
                          👍 Helpful ({review.helpful})
                        </button>
                        <button className="hover:text-primary-600">Reply</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add-ons Section */}
            {service.hasAddons && (
              <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                <div className="flex items-center space-x-2 mb-6">
                  <Package className="h-6 w-6 text-primary-600" />
                  <h2 className="text-2xl font-bold text-gray-900">Available Add-ons</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addons.map(addon => (
                    <div
                      key={addon.id}
                      className={`border rounded-xl p-4 cursor-pointer transition-colors ${
                        selectedAddons.includes(addon.id)
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                      onClick={() => handleAddonToggle(addon.id)}
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold text-gray-900">{addon.name}</h3>
                            {addon.popular && (
                              <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                                Popular
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm mb-2">{addon.description}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="font-semibold text-primary-600">₹{addon.price}</span>
                            {addon.duration && (
                              <span className="flex items-center space-x-1">
                                <Clock className="h-3 w-3" />
                                <span>{addon.duration}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedAddons.includes(addon.id)
                            ? 'border-primary-500 bg-primary-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedAddons.includes(addon.id) && (
                            <CheckCircle className="h-4 w-4 text-white" />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Travel Packages */}
            {service.hasTravelPackages && (
              <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
                <div className="flex items-center space-x-2 mb-6">
                  <Plane className="h-6 w-6 text-primary-600" />
                  <h2 className="text-2xl font-bold text-gray-900">Travel Packages</h2>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {travelPackages.map(pkg => (
                    <div
                      key={pkg.id}
                      className={`border rounded-xl p-6 cursor-pointer transition-colors ${
                        selectedPackage === pkg.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-primary-300'
                      }`}
                      onClick={() => setSelectedPackage(selectedPackage === pkg.id ? null : pkg.id)}
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{pkg.name}</h3>
                            {pkg.popular && (
                              <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                                Most Popular
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 mb-3">{pkg.description}</p>
                          <div className="flex items-center space-x-4 mb-4">
                            <span className="text-2xl font-bold text-primary-600">₹{pkg.basePrice}</span>
                            <span className="text-gray-500">{pkg.duration}</span>
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          selectedPackage === pkg.id
                            ? 'border-primary-500 bg-primary-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedPackage === pkg.id && (
                            <CheckCircle className="h-4 w-4 text-white" />
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-2">Package Includes:</h4>
                        <ul className="space-y-1">
                          {pkg.includes.map((item, index) => (
                            <li key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                              <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Quote Request */}
            {service.allowsCustomQuote && (
              <div className="bg-white rounded-2xl shadow-sm p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Need Something Custom?</h2>
                    <p className="text-gray-600 mt-1">Tell us what you need and get a personalized quote</p>
                  </div>
                  <button
                    onClick={() => setShowQuoteForm(!showQuoteForm)}
                    className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    {showQuoteForm ? 'Close Form' : 'Request Quote'}
                  </button>
                </div>

                {showQuoteForm && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Budget Range (Optional)
                        </label>
                        <input
                          type="text"
                          value={quoteAmount}
                          onChange={(e) => setQuoteAmount(e.target.value)}
                          placeholder="e.g., ₹5000 - ₹10000"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Preferred Date
                        </label>
                        <input
                          type="date"
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Describe Your Requirements
                      </label>
                      <textarea
                        value={customRequest}
                        onChange={(e) => setCustomRequest(e.target.value)}
                        rows={4}
                        placeholder="Please describe what you're looking for, any special requirements, location preferences, etc."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>

                    <button className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold">
                      Submit Quote Request
                    </button>
                  </motion.div>
                )}
              </div>
            )}
          </div>

          {/* Right Column - Booking Sidebar */}
          <div className="lg:w-96">
            <div className="sticky top-8 space-y-6">
              {/* Booking Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Book This Service</h3>
                
                {/* Quantity Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Number of People
                  </label>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 border border-gray-300 rounded-lg hover:border-primary-300"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-lg font-semibold px-4">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 border border-gray-300 rounded-lg hover:border-primary-300"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Date Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                {/* Time Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Select Time
                  </label>
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="">Choose a time</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                  </select>
                </div>

                {/* Price Breakdown */}
                <div className="border-t pt-4 mb-6">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Service ({quantity}x)</span>
                      <span>₹{service.price * quantity}</span>
                    </div>
                    
                    {selectedAddons.map(addonId => {
                      const addon = addons.find(a => a.id === addonId);
                      return addon ? (
                        <div key={addonId} className="flex justify-between text-gray-600">
                          <span>{addon.name} ({quantity}x)</span>
                          <span>₹{addon.price * quantity}</span>
                        </div>
                      ) : null;
                    })}

                    {selectedPackage && (
                      <div className="flex justify-between text-gray-600">
                        <span>{travelPackages.find(p => p.id === selectedPackage)?.name}</span>
                        <span>₹{travelPackages.find(p => p.id === selectedPackage)?.basePrice}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="border-t mt-4 pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold">Total</span>
                      <span className="text-2xl font-bold text-primary-600">₹{calculateTotal()}</span>
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      Duration: {calculateDuration()}
                    </div>
                  </div>
                </div>

                {/* Booking Actions */}
                <div className="space-y-3">
                  <button className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold">
                    Book Now - ₹{calculateTotal()}
                  </button>
                  <button className="w-full border border-primary-600 text-primary-600 py-3 rounded-lg hover:bg-primary-50 transition-colors font-semibold">
                    Add to Cart
                  </button>
                </div>

                {/* Contact Options */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-900 mb-3">Need Help?</h4>
                  <div className="space-y-2">
                    <button className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <span className="text-sm">Call Provider</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                      <MessageSquare className="h-5 w-5 text-gray-400" />
                      <span className="text-sm">Chat with Provider</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Provider Info */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Service Provider</h3>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-primary-600 font-semibold">
                      {service.provider.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{service.provider}</h4>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span>{service.rating} • {service.reviewCount} reviews</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 text-sm text-gray-500 mb-4">
                  <MapPin className="h-4 w-4" />
                  <span>{service.location}</span>
                </div>
                <button className="w-full border border-gray-300 py-2 rounded-lg hover:border-primary-300 transition-colors text-sm font-medium">
                  View Provider Profile
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
