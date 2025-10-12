import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowRight, 
  Star, 
  Play, 
  CheckCircle, 
  Shield, 
  Globe,
  Calendar,
  Sparkles,
  Target,
  Crown,
  Briefcase
} from 'lucide-react';
import { Link } from 'react-router-dom';

// Hero Section Component
function Hero() {
  return (
    <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center text-white">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6"
          >
            <Star className="h-4 w-4 text-yellow-400 mr-2" />
            <span className="text-sm font-medium">Rated 4.9/5 by 50,000+ customers</span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl md:text-7xl font-bold leading-tight mb-6"
          >
            Experience
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-400">
              {' '}Doorstep Service{' '}
            </span>
            Like Never Before
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl md:text-2xl text-primary-100 mb-8 max-w-3xl mx-auto"
          >
            From beauty treatments to home repairs, get professional services 
            delivered to your doorstep with just a few clicks.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          >
            <Link
              to="/services"
              className="bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center justify-center group"
            >
              Start Booking - It's Free!
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/about"
              className="bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-xl font-semibold hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center justify-center group"
            >
              <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform" />
              How RAPSAPP Works
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { number: '50,000+', label: 'Happy Customers' },
              { number: '1000+', label: 'Service Professionals' },
              { number: '8', label: 'Service Categories' },
              { number: '24/7', label: 'Customer Support' }
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold mb-2">{stat.number}</div>
                <div className="text-primary-200">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Optimized Premium Services Section Component
function PremiumServices() {
  const premiumServices = [
    {
      id: 'beauty',
      name: 'Beauty & Wellness',
      icon: Crown,
      shortDesc: 'Premium beauty treatments by certified professionals',
      gradient: 'from-pink-500 via-rose-500 to-pink-600',
      badge: 'Most Popular',
      features: ['Certified Pros', 'Premium Products', 'Hygiene Guaranteed'],
      price: 'Starting ₹599',
      originalPrice: '₹999',
      savings: 'Save up to 40%',
      services: '15+ Services',
      rating: 4.9,
      bookings: '10k+'
    },
    {
      id: 'home-repair',
      name: 'Home Repair Pro',
      icon: Shield,
      shortDesc: 'Expert home repair with lifetime warranty',
      gradient: 'from-blue-500 via-cyan-500 to-blue-600',
      badge: 'Warranty Included',
      features: ['Lifetime Warranty', '24/7 Emergency', 'Licensed Experts'],
      price: 'Starting ₹499',
      originalPrice: '₹799',
      savings: 'Save up to 35%',
      services: '20+ Services',
      rating: 4.8,
      bookings: '15k+'
    },
    {
      id: 'premium-cleaning',
      name: 'Deep Clean Plus',
      icon: Sparkles,
      shortDesc: 'Advanced cleaning with eco-friendly products',
      gradient: 'from-emerald-500 via-green-500 to-emerald-600',
      badge: 'Eco-Friendly',
      features: ['Eco Products', 'Deep Sanitization', 'Post-Service Guarantee'],
      price: 'Starting ₹799',
      originalPrice: '₹1199',
      savings: 'Save up to 33%',
      services: '12+ Services',
      rating: 4.9,
      bookings: '8k+'
    },
    {
      id: 'travel-concierge',
      name: 'Travel Concierge',
      icon: Globe,
      shortDesc: 'Curated travel experiences with premium service',
      gradient: 'from-purple-500 via-violet-500 to-purple-600',
      badge: 'New Launch',
      features: ['Custom Itineraries', '24/7 Support', 'Local Guides'],
      price: 'Starting ₹9,999',
      originalPrice: '₹15,999',
      savings: 'Save up to 38%',
      services: '8+ Packages',
      rating: 4.9,
      bookings: '2k+'
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-primary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Enhanced Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center bg-primary-100 text-primary-700 px-4 py-2 rounded-full text-sm font-medium mb-4">
            <Crown className="h-4 w-4 mr-2" />
            Premium Service Collection
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Experience Our 
            <span className="block bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-700 bg-clip-text text-transparent">
              Premium Services
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Elevate your lifestyle with our curated collection of premium services, 
            delivered by certified professionals with a guarantee of excellence.
          </p>
        </motion.div>

        {/* Optimized Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
          {premiumServices.map((service) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              whileHover={{ y: -8, scale: 1.03 }}
              transition={{ duration: 0.3 }}
              className="group"
            >
              <div className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100 h-full">
                {/* Compact Header */}
                <div className={`relative h-20 bg-gradient-to-br ${service.gradient} overflow-hidden`}>
                  <div className="absolute inset-0 bg-black/5"></div>
                  <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/10 rounded-full"></div>
                  
                  <div className="relative flex items-center justify-between px-5 h-full">
                    <div className="flex items-center space-x-3">
                      <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                        <service.icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-white leading-tight">{service.name}</h3>
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 text-yellow-300 fill-current" />
                          <span className="text-white/90 text-xs font-medium">{service.rating}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-white/20 px-2 py-1 rounded-lg backdrop-blur-sm">
                      <span className="text-white text-xs font-medium">{service.badge}</span>
                    </div>
                  </div>
                </div>

                {/* Compact Content */}
                <div className="p-5">
                  <p className="text-gray-600 text-sm mb-4 leading-relaxed">{service.shortDesc}</p>
                  
                  {/* Key Stats Row */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-gray-50 p-2 rounded-lg">
                      <div className="text-xs text-gray-500 mb-1">Services</div>
                      <div className="text-sm font-bold text-gray-900">{service.services}</div>
                    </div>
                    <div className="bg-gray-50 p-2 rounded-lg">
                      <div className="text-xs text-gray-500 mb-1">Bookings</div>
                      <div className="text-sm font-bold text-gray-900">{service.bookings}</div>
                    </div>
                  </div>

                  {/* Features */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1 mb-2">
                      {service.features.map((feature, idx) => (
                        <div key={idx} className="flex items-center bg-gray-50 px-2 py-1 rounded-md">
                          <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
                          <span className="text-xs text-gray-700">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Pricing */}
                  <div className="mb-4 p-3 bg-gradient-to-r from-gray-50 to-primary-50 rounded-xl">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-lg font-bold text-gray-900">{service.price}</span>
                      <span className="text-sm text-gray-500 line-through">{service.originalPrice}</span>
                    </div>
                    <div className="text-xs font-medium text-green-600">{service.savings}</div>
                  </div>

                  {/* CTA Button */}
                  <Link
                    to="/services"
                    className={`w-full bg-gradient-to-r ${service.gradient} text-white py-3 px-4 rounded-xl font-bold text-sm hover:shadow-lg transition-all duration-300 flex items-center justify-center group relative overflow-hidden`}
                  >
                    <div className="absolute inset-0 bg-white/10 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></div>
                    <span className="relative">Explore Services</span>
                    <ArrowRight className="relative ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Link
            to="/services"
            className="inline-flex items-center bg-gradient-to-r from-primary-600 to-secondary-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:shadow-xl transition-all duration-300 group"
          >
            View All Premium Services
            <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-2 transition-transform duration-300" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// How It Works Section
function HowItWorks() {
  return (
    <section className="py-20 bg-gradient-to-br from-gray-900 via-primary-900 to-secondary-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-32 h-32 bg-white opacity-5 rounded-full"></div>
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-white opacity-5 rounded-full"></div>
        <div className="absolute top-1/2 left-1/4 w-20 h-20 bg-white opacity-10 rounded-full"></div>
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Briefcase className="h-4 w-4 mr-2" />
            Simple Process
          </div>
          <h2 className="text-5xl md:text-6xl font-bold mb-6">
            How It 
            <span className="block bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">
              Works
            </span>
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Getting professional services has never been easier. Follow these simple steps.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              title: "Choose Your Service",
              description: "Browse our extensive catalog of services and select what you need. From beauty to home repairs, we have it all.",
              icon: Target,
              gradient: "from-blue-400 to-cyan-400"
            },
            {
              step: "02", 
              title: "Book & Schedule",
              description: "Pick your preferred date and time. Our verified professionals will be matched to your requirements instantly.",
              icon: Calendar,
              gradient: "from-green-400 to-emerald-400"
            },
            {
              step: "03",
              title: "Enjoy Quality Service",
              description: "Sit back and relax while our professional takes care of everything. Track progress and rate your experience.",
              icon: Star,
              gradient: "from-purple-400 to-pink-400"
            }
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="text-center group"
            >
              <div className="relative mb-8">
                <div className={`w-20 h-20 mx-auto bg-gradient-to-r ${item.gradient} rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <item.icon className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 bg-white text-gray-900 text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                  {item.step}
                </div>
              </div>
              <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
              <p className="text-gray-300 leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link
            to="/services"
            className="inline-flex items-center bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:from-primary-600 hover:to-secondary-600 transition-all duration-300 group"
          >
            Start Your Journey
            <ArrowRight className="ml-2 h-6 w-6 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// E-commerce Style Service Marketplace
function ServiceFinder() {
  const [selectedFilter, setSelectedFilter] = useState('Beauty');
  
  // Category mapping for filtering
  const categoryMap: Record<string, string[]> = {
    'Beauty': ['Health & Beauty'],
    'Home Care': ['Home Care'],
    'Repair': ['Home & Living'],
    'Wellness': ['Travel & Tourism']
  };

  const allServiceCategories = [
    // Beauty & Health Services (4 services)
    {
      id: 'facial-treatment',
      name: 'Hydrating Facial Treatment',
      category: 'Health & Beauty',
      image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=200&fit=crop&crop=face',
      brand: 'RAPSAPP Premium',
      model: 'Professional Beauty Care',
      originalPrice: 1299,
      currentPrice: 899,
      discount: 31,
      rating: 4.8,
      reviewCount: 2847,
      availability: 'Available today',
      deliveryTime: '60 min',
      freeService: true,
      warranty: '30-day satisfaction guarantee',
      highlights: ['Certified Professionals', 'Premium Products', 'Home Service', 'Hygiene Maintained'],
      variants: [
        { name: 'Basic Facial', price: 599, duration: '45 min' },
        { name: 'Premium Facial', price: 899, duration: '60 min' },
        { name: 'Luxury Spa Package', price: 1299, duration: '90 min' }
      ],
      seller: 'RAPSAPP Beauty',
      inStock: true,
      fastDelivery: true,
      bestseller: true
    },
    {
      id: 'hair-styling',
      name: 'Hair Cut & Styling',
      category: 'Health & Beauty',
      image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Premium',
      model: 'Professional Hair Care',
      originalPrice: 699,
      currentPrice: 499,
      discount: 29,
      rating: 4.6,
      reviewCount: 1245,
      availability: 'Available today',
      deliveryTime: '45 min',
      freeService: false,
      warranty: 'Satisfaction guaranteed',
      highlights: ['Expert Stylists', 'Quality Products', 'Latest Trends', 'Home Service'],
      variants: [
        { name: 'Basic Cut', price: 399, duration: '30 min' },
        { name: 'Cut & Style', price: 499, duration: '45 min' },
        { name: 'Premium Package', price: 699, duration: '75 min' }
      ],
      seller: 'RAPSAPP Beauty',
      inStock: true,
      fastDelivery: true,
      bestseller: false
    },
    {
      id: 'manicure-pedicure',
      name: 'Manicure & Pedicure',
      category: 'Health & Beauty',
      image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Premium',
      model: 'Nail Care Service',
      originalPrice: 799,
      currentPrice: 599,
      discount: 25,
      rating: 4.8,
      reviewCount: 2103,
      availability: 'Available today',
      deliveryTime: '75 min',
      freeService: true,
      warranty: 'Chip-free guarantee',
      highlights: ['Gel Polish', 'Nail Art', 'Sterilized Tools', 'Premium Brands'],
      variants: [
        { name: 'Basic Mani-Pedi', price: 499, duration: '60 min' },
        { name: 'Premium Service', price: 599, duration: '75 min' },
        { name: 'Luxury Package', price: 799, duration: '90 min' }
      ],
      seller: 'RAPSAPP Beauty',
      inStock: true,
      fastDelivery: true,
      bestseller: true
    },
    {
      id: 'massage-therapy',
      name: 'Relaxing Massage Therapy',
      category: 'Health & Beauty',
      image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Wellness',
      model: 'Therapeutic Massage',
      originalPrice: 1999,
      currentPrice: 1399,
      discount: 30,
      rating: 4.9,
      reviewCount: 1876,
      availability: 'Available today',
      deliveryTime: '90 min',
      freeService: false,
      warranty: 'Relaxation guaranteed',
      highlights: ['Licensed Therapists', 'Aromatherapy', 'Stress Relief', 'Custom Oils'],
      variants: [
        { name: 'Swedish Massage', price: 1199, duration: '60 min' },
        { name: 'Deep Tissue', price: 1399, duration: '75 min' },
        { name: 'Full Body Spa', price: 1999, duration: '120 min' }
      ],
      seller: 'RAPSAPP Wellness',
      inStock: true,
      fastDelivery: false,
      bestseller: false
    },

    // Home & Living Services (4 services)
    {
      id: 'plumbing-repair',
      name: 'Plumbing Repair & Maintenance',
      category: 'Home & Living',
      image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Pro',
      model: 'Expert Plumbing Solutions', 
      originalPrice: 999,
      currentPrice: 649,
      discount: 35,
      rating: 4.7,
      reviewCount: 3621,
      availability: 'Available now',
      deliveryTime: '45 min',
      freeService: false,
      warranty: 'Lifetime warranty included',
      highlights: ['Licensed Plumbers', '24/7 Emergency', 'Quality Parts', 'Insurance Covered'],
      variants: [
        { name: 'Basic Repair', price: 499, duration: '30 min' },
        { name: 'Standard Service', price: 649, duration: '60 min' },
        { name: 'Complete Solution', price: 999, duration: '90 min' }
      ],
      seller: 'RAPSAPP Home Services',
      inStock: true,
      fastDelivery: true,
      bestseller: false
    },
    {
      id: 'electrical-work',
      name: 'Electrical Wiring & Repair',
      category: 'Home & Living',
      image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Pro',
      model: 'Electrical Solutions',
      originalPrice: 799,
      currentPrice: 599,
      discount: 25,
      rating: 4.7,
      reviewCount: 2341,
      availability: 'Available now',
      deliveryTime: '90 min',
      freeService: false,
      warranty: 'Safety guarantee included',
      highlights: ['Licensed Electricians', 'Safety Inspection', 'Quality Wiring', 'Code Compliant'],
      variants: [
        { name: 'Basic Wiring', price: 499, duration: '60 min' },
        { name: 'Standard Service', price: 599, duration: '90 min' },
        { name: 'Complete Installation', price: 799, duration: '120 min' }
      ],
      seller: 'RAPSAPP Home Services',
      inStock: true,
      fastDelivery: true,
      bestseller: true
    },
    {
      id: 'carpentry-work',
      name: 'Furniture Assembly & Carpentry',
      category: 'Home & Living',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Pro',
      model: 'Carpentry Services',
      originalPrice: 599,
      currentPrice: 399,
      discount: 33,
      rating: 4.8,
      reviewCount: 1456,
      availability: 'Available today',
      deliveryTime: '60 min',
      freeService: true,
      warranty: 'Workmanship guarantee',
      highlights: ['Expert Carpenters', 'Tool Included', 'Assembly Service', 'Custom Work'],
      variants: [
        { name: 'Basic Assembly', price: 299, duration: '45 min' },
        { name: 'Standard Service', price: 399, duration: '60 min' },
        { name: 'Custom Work', price: 599, duration: '90 min' }
      ],
      seller: 'RAPSAPP Home Services',
      inStock: true,
      fastDelivery: true,
      bestseller: false
    },
    {
      id: 'painting-service',
      name: 'Wall Painting & Decoration',
      category: 'Home & Living',
      image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Pro',
      model: 'Professional Painting',
      originalPrice: 1599,
      currentPrice: 1299,
      discount: 19,
      rating: 4.7,
      reviewCount: 876,
      availability: 'Available today',
      deliveryTime: '4 hours',
      freeService: false,
      warranty: 'Paint quality guarantee',
      highlights: ['Premium Paints', 'Expert Painters', 'Clean Finish', 'Color Consultation'],
      variants: [
        { name: 'Single Wall', price: 999, duration: '2 hours' },
        { name: 'Room Painting', price: 1299, duration: '4 hours' },
        { name: 'Complete Home', price: 1599, duration: '8 hours' }
      ],
      seller: 'RAPSAPP Home Services',
      inStock: true,
      fastDelivery: false,
      bestseller: false
    },

    // Home Care Services (4 services)
    {
      id: 'deep-cleaning',
      name: 'Deep Cleaning Services',
      category: 'Home Care',
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300&h=200&fit=crop',
      brand: 'RAPSAPP EcoClean',
      model: 'Professional Deep Clean',
      originalPrice: 1599,
      currentPrice: 1199,
      discount: 25,
      rating: 4.9,
      reviewCount: 1934,
      availability: 'Available today',
      deliveryTime: '3 hours',
      freeService: true,
      warranty: 'Redo guarantee within 24 hours',
      highlights: ['Eco-Friendly Products', 'Deep Sanitization', 'Trained Staff', 'Equipment Provided'],
      variants: [
        { name: 'Basic Cleaning', price: 799, duration: '2 hours' },
        { name: 'Deep Clean', price: 1199, duration: '3 hours' },
        { name: 'Premium Package', price: 1599, duration: '4 hours' }
      ],
      seller: 'RAPSAPP Cleaning Co.',
      inStock: true,
      fastDelivery: false,
      bestseller: true
    },
    {
      id: 'bathroom-cleaning',
      name: 'Bathroom Deep Cleaning',
      category: 'Home Care',
      image: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=300&h=200&fit=crop',
      brand: 'RAPSAPP EcoClean',
      model: 'Bathroom Specialist',
      originalPrice: 899,
      currentPrice: 599,
      discount: 33,
      rating: 4.8,
      reviewCount: 1342,
      availability: 'Available today',
      deliveryTime: '90 min',
      freeService: true,
      warranty: 'Hygiene guarantee',
      highlights: ['Anti-bacterial', 'Tile & Grout', 'Fixture Cleaning', 'Mold Removal'],
      variants: [
        { name: 'Basic Cleaning', price: 399, duration: '60 min' },
        { name: 'Deep Clean', price: 599, duration: '90 min' },
        { name: 'Premium Package', price: 899, duration: '120 min' }
      ],
      seller: 'RAPSAPP Cleaning Co.',
      inStock: true,
      fastDelivery: true,
      bestseller: false
    },
    {
      id: 'kitchen-cleaning',
      name: 'Kitchen Deep Cleaning',
      category: 'Home Care',
      image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=200&fit=crop',
      brand: 'RAPSAPP EcoClean',
      model: 'Kitchen Specialist',
      originalPrice: 1199,
      currentPrice: 899,
      discount: 25,
      rating: 4.7,
      reviewCount: 987,
      availability: 'Available today',
      deliveryTime: '2 hours',
      freeService: false,
      warranty: 'Grease-free guarantee',
      highlights: ['Appliance Cleaning', 'Cabinet Interior', 'Grease Removal', 'Sanitization'],
      variants: [
        { name: 'Basic Kitchen', price: 699, duration: '90 min' },
        { name: 'Deep Clean', price: 899, duration: '2 hours' },
        { name: 'Premium Package', price: 1199, duration: '3 hours' }
      ],
      seller: 'RAPSAPP Cleaning Co.',
      inStock: true,
      fastDelivery: true,
      bestseller: true
    },
    {
      id: 'carpet-cleaning',
      name: 'Carpet & Upholstery Cleaning',
      category: 'Home Care',
      image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=300&h=200&fit=crop',
      brand: 'RAPSAPP EcoClean',
      model: 'Fabric Care Specialist',
      originalPrice: 999,
      currentPrice: 699,
      discount: 30,
      rating: 4.6,
      reviewCount: 756,
      availability: 'Available today',
      deliveryTime: '2 hours',
      freeService: true,
      warranty: 'Stain removal guarantee',
      highlights: ['Steam Cleaning', 'Stain Removal', 'Fabric Safe', 'Quick Dry'],
      variants: [
        { name: 'Single Carpet', price: 499, duration: '90 min' },
        { name: 'Multiple Items', price: 699, duration: '2 hours' },
        { name: 'Full Home', price: 999, duration: '3 hours' }
      ],
      seller: 'RAPSAPP Cleaning Co.',
      inStock: true,
      fastDelivery: false,
      bestseller: false
    },

    // Travel & Tourism Services (4 services)
    {
      id: 'weekend-getaway',
      name: 'Weekend Hill Station Trip',
      category: 'Travel & Tourism',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Adventures',
      model: 'Weekend Package',
      originalPrice: 12999,
      currentPrice: 9999,
      discount: 23,
      rating: 4.6,
      reviewCount: 547,
      availability: 'Booking open',
      deliveryTime: 'Starts tomorrow',
      freeService: false,
      warranty: 'Flexible cancellation policy',
      highlights: ['Mountain Views', 'Hotel Stay', 'Meals Included', 'Transport Provided'],
      variants: [
        { name: 'Basic Package', price: 7999, duration: '2 days' },
        { name: 'Standard Package', price: 9999, duration: '2 days' },
        { name: 'Premium Package', price: 12999, duration: '3 days' }
      ],
      seller: 'RAPSAPP Travel',
      inStock: true,
      fastDelivery: false,
      bestseller: true
    },
    {
      id: 'adventure-tour',
      name: 'Adventure Sports Package',
      category: 'Travel & Tourism',
      image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Adventures',
      model: 'Thrill Seeker Package',
      originalPrice: 19999,
      currentPrice: 14999,
      discount: 25,
      rating: 4.8,
      reviewCount: 423,
      availability: 'Booking open',
      deliveryTime: 'Starts in 3 days',
      freeService: false,
      warranty: 'Safety equipment included',
      highlights: ['River Rafting', 'Rock Climbing', 'Expert Guides', 'Safety Gear'],
      variants: [
        { name: 'Basic Adventure', price: 12999, duration: '3 days' },
        { name: 'Standard Package', price: 14999, duration: '4 days' },
        { name: 'Ultimate Adventure', price: 19999, duration: '5 days' }
      ],
      seller: 'RAPSAPP Travel',
      inStock: true,
      fastDelivery: false,
      bestseller: false
    },
    {
      id: 'cultural-tour',
      name: 'Heritage & Cultural Tour',
      category: 'Travel & Tourism',
      image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Adventures',
      model: 'Cultural Experience',
      originalPrice: 16999,
      currentPrice: 12999,
      discount: 24,
      rating: 4.7,
      reviewCount: 634,
      availability: 'Booking open',
      deliveryTime: 'Starts in 2 days',
      freeService: false,
      warranty: 'Heritage access guaranteed',
      highlights: ['Historical Sites', 'Local Guide', 'Cultural Shows', 'Traditional Meals'],
      variants: [
        { name: 'Basic Heritage', price: 9999, duration: '2 days' },
        { name: 'Cultural Immersion', price: 12999, duration: '3 days' },
        { name: 'Premium Heritage', price: 16999, duration: '4 days' }
      ],
      seller: 'RAPSAPP Travel',
      inStock: true,
      fastDelivery: false,
      bestseller: true
    },
    {
      id: 'beach-vacation',
      name: 'Beach Resort Vacation',
      category: 'Travel & Tourism',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&h=200&fit=crop',
      brand: 'RAPSAPP Adventures',
      model: 'Beach Paradise Package',
      originalPrice: 24999,
      currentPrice: 18999,
      discount: 24,
      rating: 4.9,
      reviewCount: 892,
      availability: 'Booking open',
      deliveryTime: 'Starts in 5 days',
      freeService: false,
      warranty: 'Resort booking guarantee',
      highlights: ['Beach Resort', 'Water Sports', 'Spa Access', 'All Meals'],
      variants: [
        { name: 'Standard Resort', price: 15999, duration: '3 days' },
        { name: 'Luxury Resort', price: 18999, duration: '4 days' },
        { name: 'Premium Paradise', price: 24999, duration: '5 days' }
      ],
      seller: 'RAPSAPP Travel',
      inStock: true,
      fastDelivery: false,
      bestseller: false
    }
  ];

  // Filter services based on selected category
  const filteredServices = allServiceCategories.filter(service => 
    categoryMap[selectedFilter]?.includes(service.category)
  );

  return (
    <section className="py-12 bg-gradient-to-br from-slate-50 via-white to-blue-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-72 h-72 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full blur-3xl opacity-30 -translate-y-24 translate-x-24"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-emerald-100 to-cyan-100 rounded-full blur-3xl opacity-30 translate-y-24 -translate-x-24"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Modern Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-4">
            <Sparkles className="h-4 w-4 text-blue-500 mr-2" />
            <span className="text-sm font-medium text-slate-700">Popular Services</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 bg-clip-text text-transparent mb-3">
            What Can We Help You With Today?
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Discover our most trusted services with verified professionals and instant booking
          </p>
        </div>

        {/* Modern Category Pills */}
        <div className="flex justify-center mb-8">
          <div className="flex gap-2 p-1 bg-white/80 backdrop-blur-sm rounded-full border border-slate-200/50 shadow-sm">
            {['Beauty', 'Home Care', 'Repair', 'Wellness'].map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  selectedFilter === filter 
                    ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Horizontal Scroll Container */}
        <div className="relative">
          {/* Scroll Indicators */}
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-50/80 to-transparent z-10 pointer-events-none"></div>
          <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-50/80 to-transparent z-10 pointer-events-none"></div>
          
          {/* Scrollable Service Cards */}
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none" 
               style={{scrollbarWidth: 'none', msOverflowStyle: 'none'}}>
            {filteredServices.map((service, index) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="group flex-none w-72"
              >
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm hover:shadow-xl border border-white/50 overflow-hidden transition-all duration-500 hover:-translate-y-2">
                  {/* Modern Image Container */}
                  <div className="relative h-40 bg-gradient-to-br from-slate-100 to-slate-200 overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    
                    {/* Modern Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1">
                      {service.bestseller && (
                        <span className="bg-gradient-to-r from-amber-400 to-orange-400 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                          ⭐ Bestseller
                        </span>
                      )}
                      <span className="bg-gradient-to-r from-rose-400 to-pink-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-md">
                        {service.discount}% OFF
                      </span>
                    </div>

                    {/* Heart Icon */}
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                      <button className="bg-white/90 backdrop-blur-sm p-1.5 rounded-full shadow-md hover:bg-rose-50 hover:text-rose-500 transition-colors">
                        <Star className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Fast Service Badge */}
                    {service.fastDelivery && (
                      <div className="absolute bottom-3 left-3">
                        <span className="bg-gradient-to-r from-emerald-400 to-teal-400 text-white text-xs font-medium px-2 py-1 rounded-full shadow-md">
                          ⚡ Fast Service
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Compact Info */}
                  <div className="p-4">
                    {/* Category & Brand */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        {service.brand}
                      </span>
                      <span className="text-xs text-slate-500">{service.category}</span>
                    </div>

                    {/* Service Name */}
                    <h3 className="font-bold text-slate-900 text-sm mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {service.name}
                    </h3>

                    {/* Compact Rating & Reviews */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="flex items-center bg-amber-50 px-2 py-1 rounded-full">
                          <Star className="h-3 w-3 text-amber-400 fill-current mr-1" />
                          <span className="text-xs font-medium text-slate-700">{service.rating}</span>
                        </div>
                        <span className="ml-2 text-xs text-slate-500">
                          ({service.reviewCount.toLocaleString()})
                        </span>
                      </div>
                      <span className="text-xs text-slate-600">{service.deliveryTime}</span>
                    </div>

                    {/* Key Highlights (Compact) */}
                    <div className="mb-3">
                      <div className="flex flex-wrap gap-1">
                        {service.highlights.slice(0, 2).map((highlight, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-emerald-50 text-emerald-700 px-2 py-1 rounded-full border border-emerald-100"
                          >
                            ✓ {highlight.split(' ').slice(0, 2).join(' ')}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Modern Pricing */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline space-x-1">
                          <span className="text-lg font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                            ₹{service.currentPrice.toLocaleString()}
                          </span>
                          <span className="text-xs text-slate-400 line-through">
                            ₹{service.originalPrice.toLocaleString()}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                          Save ₹{(service.originalPrice - service.currentPrice).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Modern CTA Button */}
                    <Link 
                      to={`/services/${service.id}`}
                      className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white py-2.5 px-4 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95 block text-center"
                    >
                      Book Now
                    </Link>

                    {/* Provider Info (Compact) */}
                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-xs text-slate-500">
                        by <span className="font-medium text-slate-700">{service.seller}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* View All Button */}
          <div className="text-center mt-6">
            <Link
              to="/services"
              className="inline-flex items-center bg-gradient-to-r from-slate-800 to-slate-900 hover:from-slate-900 hover:to-black text-white px-8 py-3 rounded-xl font-semibold transition-all duration-300 hover:shadow-lg hover:scale-105 group"
            >
              View All Services
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// Advertisement Section Component
function AdvertisementSection() {
  return (
    <section className="py-16 bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-gradient-to-r from-pink-400/20 to-red-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-0 w-64 h-64 bg-gradient-to-r from-cyan-400/20 to-teal-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Side - Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-white"
          >
            {/* Badge */}
            <div className="inline-flex items-center bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
              <Sparkles className="h-4 w-4 text-yellow-300 mr-2" />
              <span className="text-sm font-semibold">Smart Service Platform</span>
            </div>

            {/* Main Heading */}
            <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Transform Your
              <span className="block bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                Daily Life!
              </span>
            </h2>

            {/* Description */}
            <p className="text-xl text-white/90 mb-8 leading-relaxed">
              Experience seamless home services with verified professionals, instant booking, and guaranteed quality. 
              Your productivity and comfort are our priorities.
            </p>

            {/* Features List */}
            <div className="space-y-4 mb-8">
              {[
                { icon: '🚀', text: 'Same-day service availability' },
                { icon: '✅', text: 'Verified & background-checked professionals' },
                { icon: '💯', text: 'Quality guarantee on all services' },
                { icon: '📱', text: 'Real-time service tracking & updates' }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-center space-x-3"
                >
                  <div className="flex-shrink-0 w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                    <span className="text-lg">{feature.icon}</span>
                  </div>
                  <span className="text-white/90">{feature.text}</span>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black font-bold py-4 px-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                Book Services Now
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-white/10 backdrop-blur-sm border border-white/30 text-white font-semibold py-4 px-8 rounded-xl hover:bg-white/20 transition-all duration-300"
              >
                View All Services
              </motion.button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 flex items-center space-x-6 text-white/70">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="font-semibold">4.9/5</span>
                <span>Rating</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-green-400" />
                <span>Trusted by 50K+</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-blue-400" />
                <span>Verified Services</span>
              </div>
            </div>
          </motion.div>

          {/* Right Side - Visual */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            {/* Main Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Service Guarantee</h3>
                <p className="text-white/80">Quality you can trust</p>
              </div>

              {/* Stats */}
              <div className="text-center mb-6">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <span className="text-3xl font-bold text-white">99.9%</span>
                  <span className="text-lg text-white/80">Success Rate</span>
                </div>
                <span className="bg-gradient-to-r from-green-400 to-emerald-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                  ✓ Satisfaction Guaranteed
                </span>
              </div>

              {/* Service Promise */}
              <div className="space-y-3 mb-6">
                {['24/7 customer support', 'Money-back guarantee', 'Instant service booking'].map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3 text-white/90">
                    <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                    <span className="text-sm">{benefit}</span>
                  </div>
                ))}
              </div>

              {/* CTA Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all duration-300"
              >
                Start Booking Today
              </motion.button>
            </div>

            {/* Floating Elements */}
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-pink-400 to-red-500 rounded-full opacity-80 blur-sm"
            ></motion.div>
            <motion.div
              animate={{ y: [10, -10, 10] }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="absolute -bottom-6 -left-6 w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-full opacity-60 blur-sm"
            ></motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// Auto-scrolling Testimonials Carousel Component
function TestimonialsCarousel({ testimonials }: { testimonials: any[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  // Infinite auto scroll every 3 seconds
  useEffect(() => {
    if (isPaused || testimonials.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        // Infinite scroll - always move to next index
        return (prevIndex + 1) % testimonials.length;
      });
    }, 3000); // Changed to 3 seconds

    return () => clearInterval(interval);
  }, [testimonials.length, isPaused]);

  // Calculate which testimonials to show for infinite scroll (2 at a time)
  const getVisibleTestimonials = () => {
    if (testimonials.length === 0) return [];
    
    const visible = [];
    // Create seamless infinite scroll by always showing 2 consecutive testimonials
    for (let i = 0; i < 2; i++) {
      const index = (currentIndex + i) % testimonials.length;
      visible.push({ 
        ...testimonials[index], 
        displayIndex: index,
        uniqueKey: `infinite-${currentIndex}-${i}-${Date.now()}`, // More unique key for infinite scroll
        position: i // Track position for animation
      });
    }
    return visible;
  };

  const visibleTestimonials = getVisibleTestimonials();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mb-16"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Testimonials Container */}
      <div className="relative">
        {/* Scroll Indicators */}
        <div className="flex justify-center mb-6">
          <div className="flex space-x-1">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`transition-all duration-300 ${
                  currentIndex === index
                    ? 'w-8 h-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full'
                    : 'w-3 h-3 bg-slate-300 hover:bg-slate-400 rounded-full'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 min-h-[400px]">
          {visibleTestimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.uniqueKey}
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -100, scale: 0.95 }}
              transition={{ 
                duration: 0.6,
                delay: index * 0.05, // Reduced delay for faster infinite feel
                ease: [0.25, 0.46, 0.45, 0.94], // Custom easing for smooth infinite scroll
                type: "spring",
                stiffness: 300,
                damping: 30
              }}
              whileHover={{ y: -8, scale: 1.02 }}
              className="group"
            >
              <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-8 border border-slate-200/50 hover:shadow-xl hover:bg-white transition-all duration-500 shadow-sm h-full">
                {/* User Info */}
                <div className="flex items-center mb-6">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full object-cover border-2 border-slate-200 shadow-lg"
                  />
                  <div className="ml-4">
                    <h4 className="font-bold text-slate-900 text-lg">{testimonial.name}</h4>
                    <p className="text-slate-600">{testimonial.role}</p>
                    <p className="text-slate-500 text-sm">{testimonial.location}</p>
                  </div>
                  <div className="ml-auto">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 px-3 py-1 rounded-full">
                      <span className="text-sm font-semibold text-green-700">{testimonial.highlight}</span>
                    </div>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-center mb-4">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="h-5 w-5 text-yellow-400 fill-current"
                    />
                  ))}
                  <span className="ml-2 text-slate-700 font-medium">Perfect Experience</span>
                </div>

                {/* Testimonial */}
                <blockquote className="text-slate-700 mb-6 leading-relaxed italic">
                  "{testimonial.story}"
                </blockquote>

                {/* Service & Results */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="text-sm text-slate-500 mb-1">Service Used</div>
                    <div className="font-semibold text-slate-900">{testimonial.service}</div>
                  </div>
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                    <div className="text-sm text-green-700 mb-1">Transformation</div>
                    <div className="text-xs text-slate-600">{testimonial.beforeAfter.before}</div>
                    <div className="text-xs text-green-600 font-medium">→ {testimonial.beforeAfter.after}</div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Consolidated Customer Trust and Testimonials Section  
function CustomerTrustAndTestimonials() {
  // Combine the best testimonials from all sections
  const featuredTestimonials = [
    {
      name: "Priya Sharma",
      role: "Homeowner",
      location: "Mumbai",
      image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face",
      story: "RAPSAPP transformed my home cleaning experience. The professional arrived on time, was thoroughly verified, and did an amazing job! I've never had such reliable service.",
      service: "Deep House Cleaning",
      rating: 5,
      beforeAfter: { before: "2+ hours searching", after: "5 minutes booking" },
      highlight: "Saved 120+ minutes"
    },
    {
      name: "Rajesh Kumar",
      role: "Business Owner", 
      location: "Delhi",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face",
      story: "Found the perfect electrician for my office in minutes. The quality of service and professionalism was outstanding! My business operations resumed immediately.",
      service: "Electrical Repair",
      rating: 5,
      beforeAfter: { before: "3 days waiting", after: "Same day service" },
      highlight: "Business saved"
    },
    {
      name: "Anita Patel",
      role: "Working Mom",
      location: "Bangalore",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face",
      story: "As a working mom, RAPSAPP is a lifesaver! Quick bookings, reliable professionals, and excellent service quality every time. It's like having a personal assistant.",
      service: "Beauty Services",
      rating: 5,
      beforeAfter: { before: "Stressful scheduling", after: "Effortless booking" },
      highlight: "Stress-free life"
    },
    {
      name: "Dr. Mehta",
      role: "Senior Citizen",
      location: "Chennai",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face",
      story: "At my age, I need reliable help. RAPSAPP's verified professionals give me peace of mind. The app is easy to use and customer service is excellent.",
      service: "Home Maintenance",
      rating: 5,
      beforeAfter: { before: "Unsafe workers", after: "Verified professionals" },
      highlight: "Peace of mind"
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-blue-50 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-blue-100/40 to-purple-100/40 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-gradient-to-tr from-pink-100/40 to-rose-100/40 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-gradient-to-br from-cyan-100/40 to-teal-100/40 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm border border-blue-200/50 rounded-full px-6 py-3 mb-6">
            <Crown className="h-5 w-5 text-yellow-500 mr-2" />
            <span className="text-sm font-semibold text-slate-700">Trusted by Thousands</span>
          </div>
          <h2 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-slate-900">
            Why 50,000+ Customers
            <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Trust RAPSAPP
            </span>
          </h2>
          <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Real stories from real customers who transformed their service experience with RAPSAPP
          </p>
        </motion.div>

        {/* Customer Testimonials - Horizontal Auto Scroll */}
        <TestimonialsCarousel testimonials={featuredTestimonials} />

      </div>
    </section>
  );
}

// Main HomePage Component
export default function HomePage() {
  return (
    <>
      <Hero />
      <PremiumServices />
      <AdvertisementSection />
      <ServiceFinder />
      <HowItWorks />
      <CustomerTrustAndTestimonials />
    </>
  );
}
