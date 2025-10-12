import { useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  Plus, 
  Minus, 
  Shield, 
  Award, 
  Users, 
  Phone,
  MessageSquare,
  CheckCircle,
  ArrowLeft,
  Package,
  Plane,
  Calendar,
  Car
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
  image: string;
}

export default function TravelServiceDetailPage() {
  const { id } = useParams();
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [customRequest, setCustomRequest] = useState('');
  const [quoteAmount, setQuoteAmount] = useState('');
  const [showQuoteForm, setShowQuoteForm] = useState(false);

  // Mock travel service data
  const service = {
    id: id || 'travel-1',
    name: 'Complete Travel & Tourism Package',
    category: 'travel',
    price: 2999,
    originalPrice: 3999,
    rating: 4.8,
    reviewCount: 287,
    duration: 'Customizable',
    description: 'Explore incredible destinations with our comprehensive travel packages. From mountain adventures to beach retreats, we offer customized travel experiences with professional guides.',
    longDescription: 'Our travel and tourism service offers complete packages for domestic and international destinations. We handle everything from accommodation bookings to guided tours, ensuring you have a memorable and hassle-free travel experience. Choose from our pre-designed packages or let us create a custom itinerary just for you.',
    provider: 'Wanderlust Travel Co.',
    location: 'Pan India Service',
    images: [
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&h=400&fit=crop',
      'https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=600&h=400&fit=crop'
    ],
    discount: 25,
    popular: true,
    features: [
      'Custom itinerary planning',
      'Accommodation booking',
      'Transportation arrangements',
      'Professional tour guides',
      'Travel insurance included',
      '24/7 support during travel'
    ],
    includes: [
      'Travel planning consultation',
      'Destination research',
      'Booking assistance',
      'Travel documentation help',
      'Emergency support'
    ],
    hasAddons: true,
    hasTravelPackages: true,
    allowsCustomQuote: true
  };

  const addons: ServiceAddon[] = [
    {
      id: 'photography',
      name: 'Professional Photography',
      description: 'Dedicated photographer for your entire trip',
      price: 5999,
      popular: true
    },
    {
      id: 'guide',
      name: 'Private Tour Guide',
      description: 'Personal guide for exclusive tours',
      price: 2999
    },
    {
      id: 'transport',
      name: 'Premium Transportation',
      description: 'Luxury car rental for the duration',
      price: 8999
    },
    {
      id: 'meals',
      name: 'Gourmet Meal Package',
      description: 'Fine dining experiences at best restaurants',
      price: 4999
    }
  ];

  const travelPackages: TravelPackage[] = [
    {
      id: 'goa-beach',
      name: 'Goa Beach Paradise',
      description: 'Ultimate beach experience with water sports and luxury stays',
      basePrice: 15999,
      duration: '4 Days / 3 Nights',
      image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=300&h=200&fit=crop',
      includes: [
        '4-star beachfront resort stay',
        'Daily breakfast and dinner',
        'Water sports activities',
        'Sunset cruise with dinner',
        'Airport transfers',
        'Local sightseeing tours'
      ],
      popular: true
    },
    {
      id: 'himachal-adventure',
      name: 'Himachal Mountain Adventure',
      description: 'Thrilling mountain experience with trekking and camping',
      basePrice: 12999,
      duration: '5 Days / 4 Nights',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
      includes: [
        'Mountain resort accommodation',
        'All meals included',
        'Guided trekking tours',
        'Camping experience',
        'Bonfire and BBQ nights',
        'Transportation from Delhi'
      ]
    },
    {
      id: 'rajasthan-heritage',
      name: 'Rajasthan Heritage Tour',
      description: 'Royal palaces, forts, and cultural immersion',
      basePrice: 18999,
      duration: '6 Days / 5 Nights',
      image: 'https://images.unsplash.com/photo-1599661046827-dacff0ec6c2d?w=300&h=200&fit=crop',
      includes: [
        'Heritage hotel stays',
        'Palace and fort visits',
        'Cultural performances',
        'Camel safari experience',
        'Traditional Rajasthani meals',
        'Professional guide services'
      ],
      popular: true
    },
    {
      id: 'kerala-backwaters',
      name: 'Kerala Backwater Bliss',
      description: 'Serene houseboat experience in God\'s own country',
      basePrice: 14999,
      duration: '4 Days / 3 Nights',
      image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=300&h=200&fit=crop',
      includes: [
        'Luxury houseboat stay',
        'Traditional Kerala cuisine',
        'Backwater cruises',
        'Ayurvedic spa treatments',
        'Village tours',
        'Airport transfers'
      ]
    },
    {
      id: 'ladakh-expedition',
      name: 'Ladakh High Altitude Expedition',
      description: 'Ultimate adventure in the land of high passes',
      basePrice: 22999,
      duration: '7 Days / 6 Nights',
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=300&h=200&fit=crop',
      includes: [
        'Leh accommodation',
        'High altitude acclimatization',
        'Monastery visits',
        'Nubra Valley excursion',
        'Pangong Lake trip',
        'All permits and guides'
      ]
    },
    {
      id: 'andaman-islands',
      name: 'Andaman Island Paradise',
      description: 'Pristine beaches and underwater adventures',
      basePrice: 19999,
      duration: '5 Days / 4 Nights',
      image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=300&h=200&fit=crop',
      includes: [
        'Beach resort accommodation',
        'Scuba diving sessions',
        'Snorkeling tours',
        'Island hopping',
        'Seafood dining experiences',
        'Flight transfers from mainland'
      ]
    }
  ];



  const handleAddonToggle = (addonId: string) => {
    setSelectedAddons(prev => 
      prev.includes(addonId) 
        ? prev.filter(id => id !== addonId)
        : [...prev, addonId]
    );
  };

  const calculateTotal = () => {
    let total = 0;
    
    if (selectedPackage) {
      const pkg = travelPackages.find(p => p.id === selectedPackage);
      if (pkg) total += pkg.basePrice * quantity;
    } else {
      total = service.price * quantity;
    }

    selectedAddons.forEach(addonId => {
      const addon = addons.find(a => a.id === addonId);
      if (addon) total += addon.price;
    });

    return total;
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

            {/* Hero Section */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl p-8 mb-8">
              <div className="flex items-center space-x-3 mb-4">
                <Plane className="h-8 w-8" />
                <h1 className="text-4xl font-bold">{service.name}</h1>
              </div>
              <p className="text-xl text-blue-100 mb-6">{service.description}</p>
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-1">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span>{service.rating} ({service.reviewCount} reviews)</span>
                </div>
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>{service.location}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Shield className="h-4 w-4" />
                  <span>Fully Insured</span>
                </div>
              </div>
            </div>

            {/* Travel Packages Grid */}
            <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Featured Travel Packages</h2>
                  <p className="text-gray-600 mt-2">Choose from our carefully curated travel experiences</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {travelPackages.map(pkg => (
                  <motion.div
                    key={pkg.id}
                    whileHover={{ y: -5 }}
                    className={`border rounded-2xl overflow-hidden cursor-pointer transition-all ${
                      selectedPackage === pkg.id
                        ? 'border-primary-500 ring-2 ring-primary-200'
                        : 'border-gray-200 hover:border-primary-300'
                    }`}
                    onClick={() => setSelectedPackage(selectedPackage === pkg.id ? null : pkg.id)}
                  >
                    <div className="relative">
                      <img
                        src={pkg.image}
                        alt={pkg.name}
                        className="w-full h-48 object-cover"
                      />
                      {pkg.popular && (
                        <div className="absolute top-3 right-3 bg-yellow-400 text-gray-900 px-2 py-1 rounded-lg text-xs font-semibold">
                          Most Popular
                        </div>
                      )}
                      <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full">
                        <span className="text-sm font-semibold">{pkg.duration}</span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-bold text-gray-900">{pkg.name}</h3>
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
                      
                      <p className="text-gray-600 mb-4 text-sm">{pkg.description}</p>
                      
                      <div className="text-2xl font-bold text-primary-600 mb-4">₹{pkg.basePrice}</div>
                      
                      <div className="space-y-2">
                        <h4 className="font-semibold text-gray-900 text-sm">Package Includes:</h4>
                        <ul className="space-y-1">
                          {pkg.includes.slice(0, 3).map((item, index) => (
                            <li key={index} className="flex items-center space-x-2 text-xs text-gray-600">
                              <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                          {pkg.includes.length > 3 && (
                            <li className="text-xs text-primary-600 font-medium">
                              +{pkg.includes.length - 3} more inclusions
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Selected Package Details */}
            {selectedPackage && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-sm p-8 mb-8 border border-primary-200"
              >
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  Selected Package: {travelPackages.find(p => p.id === selectedPackage)?.name}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Complete Package Includes:</h4>
                    <ul className="space-y-2">
                      {travelPackages.find(p => p.id === selectedPackage)?.includes.map((item, index) => (
                        <li key={index} className="flex items-center space-x-2 text-gray-700">
                          <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h4 className="font-semibold text-gray-900 mb-4">Package Highlights</h4>
                    <div className="space-y-3">
                      <div className="flex items-center space-x-3">
                        <Calendar className="h-5 w-5 text-primary-600" />
                        <span className="text-sm">Flexible booking dates</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Shield className="h-5 w-5 text-green-600" />
                        <span className="text-sm">Travel insurance included</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Phone className="h-5 w-5 text-blue-600" />
                        <span className="text-sm">24/7 support during travel</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Car className="h-5 w-5 text-purple-600" />
                        <span className="text-sm">Transportation included</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Add-ons for Travel */}
            <div className="bg-white rounded-2xl shadow-sm p-8 mb-8">
              <div className="flex items-center space-x-2 mb-6">
                <Package className="h-6 w-6 text-primary-600" />
                <h2 className="text-2xl font-bold text-gray-900">Enhance Your Experience</h2>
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
                        <div className="text-lg font-semibold text-primary-600">₹{addon.price}</div>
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

            {/* Custom Quote Section */}
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Need a Custom Travel Plan?</h2>
                  <p className="text-gray-600 mt-1">Tell us your dream destination and we'll create a perfect itinerary</p>
                </div>
                <button
                  onClick={() => setShowQuoteForm(!showQuoteForm)}
                  className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
                >
                  {showQuoteForm ? 'Close Form' : 'Get Custom Quote'}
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
                        Your Budget Range
                      </label>
                      <input
                        type="text"
                        value={quoteAmount}
                        onChange={(e) => setQuoteAmount(e.target.value)}
                        placeholder="e.g., ₹50,000 - ₹1,00,000"
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Preferred Travel Date
                      </label>
                      <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Number of Travelers
                      </label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                        <option>1 Person</option>
                        <option>2 People</option>
                        <option>3-5 People</option>
                        <option>6+ People</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Trip Duration
                      </label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500">
                        <option>2-3 Days</option>
                        <option>4-5 Days</option>
                        <option>1 Week</option>
                        <option>2+ Weeks</option>
                      </select>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Describe Your Dream Trip
                    </label>
                    <textarea
                      value={customRequest}
                      onChange={(e) => setCustomRequest(e.target.value)}
                      rows={5}
                      placeholder="Tell us about your preferred destinations, activities, accommodation type, special requirements, etc. The more details you provide, the better we can customize your package."
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                  </div>

                  <button className="bg-primary-600 text-white px-8 py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold">
                    Submit Custom Quote Request
                  </button>
                </motion.div>
              )}
            </div>
          </div>

          {/* Right Column - Booking Sidebar */}
          <div className="lg:w-96">
            <div className="sticky top-8 space-y-6">
              {/* Quick Booking Card */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Booking</h3>
                
                {selectedPackage ? (
                  <div className="mb-6 p-4 bg-primary-50 rounded-lg border border-primary-200">
                    <h4 className="font-semibold text-primary-900 mb-2">Selected Package</h4>
                    <p className="text-primary-700 text-sm">
                      {travelPackages.find(p => p.id === selectedPackage)?.name}
                    </p>
                    <p className="text-2xl font-bold text-primary-600 mt-2">
                      ₹{travelPackages.find(p => p.id === selectedPackage)?.basePrice}
                    </p>
                  </div>
                ) : (
                  <div className="mb-6 text-center text-gray-500">
                    <Plane className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                    <p>Select a travel package above to book</p>
                  </div>
                )}

                {/* Quantity Selection */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Number of Travelers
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
                    Departure Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </div>

                {/* Add-ons Summary */}
                {selectedAddons.length > 0 && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Selected Add-ons</h4>
                    <div className="space-y-2">
                      {selectedAddons.map(addonId => {
                        const addon = addons.find(a => a.id === addonId);
                        return addon ? (
                          <div key={addonId} className="flex justify-between text-sm">
                            <span className="text-gray-600">{addon.name}</span>
                            <span className="font-semibold">₹{addon.price}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="border-t pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary-600">₹{calculateTotal()}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {quantity} traveler{quantity > 1 ? 's' : ''} • All inclusive
                  </p>
                </div>

                {/* Booking Actions */}
                <div className="space-y-3">
                  <button 
                    className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                      selectedPackage 
                        ? 'bg-primary-600 text-white hover:bg-primary-700' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!selectedPackage}
                  >
                    {selectedPackage ? `Book Now - ₹${calculateTotal()}` : 'Select Package to Book'}
                  </button>
                  <button 
                    className={`w-full py-3 rounded-lg font-semibold transition-colors border ${
                      selectedPackage 
                        ? 'border-primary-600 text-primary-600 hover:bg-primary-50' 
                        : 'border-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!selectedPackage}
                  >
                    Add to Wishlist
                  </button>
                </div>

                {/* Contact Options */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-900 mb-3">Need Help Planning?</h4>
                  <div className="space-y-2">
                    <button className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                      <Phone className="h-5 w-5 text-gray-400" />
                      <span className="text-sm">Call Travel Expert</span>
                    </button>
                    <button className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-primary-300 transition-colors">
                      <MessageSquare className="h-5 w-5 text-gray-400" />
                      <span className="text-sm">Chat with Planner</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Provider Info */}
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Travel Partner</h3>
                <div className="flex items-center space-x-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Plane className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{service.provider}</h4>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span>{service.rating} • {service.reviewCount} reviews</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex items-center space-x-2">
                    <Award className="h-4 w-4 text-green-500" />
                    <span>Certified Travel Agency</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>IATA Approved</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Users className="h-4 w-4 text-purple-500" />
                    <span>10+ Years Experience</span>
                  </div>
                </div>
                <button className="w-full border border-gray-300 py-2 rounded-lg hover:border-primary-300 transition-colors text-sm font-medium">
                  View All Packages
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
