import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Star, Clock, MapPin, ArrowRight, Filter, Grid, List } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

export default function ServicesPage() {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [viewMode, setViewMode] = useState('grid');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });
  const [quickFilters, setQuickFilters] = useState({
    popular: false,
    discount: false,
    rating: false,
    quick: false
  });

  const allServices = [
    {
      id: 1,
      name: 'Hydration Facial',
      category: 'beauty',
      price: 799,
      originalPrice: 999,
      rating: 4.9,
      reviewCount: 156,
      duration: '60 min',
      description: 'Deep hydrating facial treatment for glowing skin with premium products',
      provider: 'Beauty Expert Sarah',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=300&h=200&fit=crop&crop=face',
      discount: 20,
      popular: true
    },
    {
      id: 2,
      name: 'Pipe Repair & Maintenance',
      category: 'plumbing',
      price: 299,
      originalPrice: 399,
      rating: 4.8,
      reviewCount: 89,
      duration: '45 min',
      description: 'Professional pipe repair and maintenance service with warranty',
      provider: 'Plumber Raj Kumar',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=300&h=200&fit=crop',
      discount: 25
    },
    {
      id: 3,
      name: 'Electrical Wiring',
      category: 'electrical',
      price: 599,
      originalPrice: 799,
      rating: 4.7,
      reviewCount: 234,
      duration: '90 min',
      description: 'Complete electrical wiring and safety inspection service',
      provider: 'Electrician Amit',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=300&h=200&fit=crop',
      discount: 25
    },
    {
      id: 4,
      name: 'Home Deep Cleaning',
      category: 'cleaning',
      price: 899,
      originalPrice: 1199,
      rating: 4.9,
      reviewCount: 312,
      duration: '3 hours',
      description: 'Complete home deep cleaning service with eco-friendly products',
      provider: 'CleanPro Team',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=300&h=200&fit=crop',
      discount: 25,
      popular: true
    },
    {
      id: 5,
      name: 'Hair Cut & Styling',
      category: 'beauty',
      price: 499,
      originalPrice: 699,
      rating: 4.6,
      reviewCount: 98,
      duration: '45 min',
      description: 'Professional hair cutting and styling service at home',
      provider: 'Stylist Priya',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&h=200&fit=crop',
      discount: 29
    },
    {
      id: 6,
      name: 'Furniture Assembly',
      category: 'carpentry',
      price: 399,
      originalPrice: 599,
      rating: 4.8,
      reviewCount: 145,
      duration: '60 min',
      description: 'Expert furniture assembly and installation service',
      provider: 'Carpenter Singh',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&h=200&fit=crop',
      discount: 33
    },
    {
      id: 7,
      name: 'Wall Painting',
      category: 'painting',
      price: 1299,
      originalPrice: 1599,
      rating: 4.7,
      reviewCount: 76,
      duration: '4 hours',
      description: 'Professional wall painting service with premium paints',
      provider: 'Painter Suresh',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=300&h=200&fit=crop',
      discount: 19
    },
    {
      id: 8,
      name: 'Manicure & Pedicure',
      category: 'beauty',
      price: 599,
      originalPrice: 799,
      rating: 4.8,
      reviewCount: 203,
      duration: '75 min',
      description: 'Complete nail care service with gel polish options',
      provider: 'Nail Artist Riya',
      location: 'Himachal Pradesh',
      image: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=300&h=200&fit=crop',
      discount: 25,
      popular: true
    }
  ];

  // Calculate category counts dynamically
  const getCategoryCount = (categoryId: string) => {
    if (categoryId === 'all') return allServices.length;
    return allServices.filter(service => service.category === categoryId).length;
  };

  const categories = [
    { id: 'all', name: 'All Services', icon: '🏠', count: getCategoryCount('all') },
    { id: 'beauty', name: 'Beauty Services', icon: '💅', count: getCategoryCount('beauty') },
    { id: 'plumbing', name: 'Plumbing', icon: '🔧', count: getCategoryCount('plumbing') },
    { id: 'electrical', name: 'Electrical', icon: '⚡', count: getCategoryCount('electrical') },
    { id: 'carpentry', name: 'Carpentry', icon: '🔨', count: getCategoryCount('carpentry') },
    { id: 'cleaning', name: 'Cleaning', icon: '🧹', count: getCategoryCount('cleaning') },
    { id: 'painting', name: 'Painting', icon: '🎨', count: getCategoryCount('painting') }
  ];

  // Handle URL parameters
  useEffect(() => {
    // Handle search parameter
    const searchQuery = searchParams.get('search');
    if (searchQuery) {
      setSearchTerm(searchQuery);
    }
    
    // Handle category parameter
    const categoryParam = searchParams.get('category');
    if (categoryParam && categories.some(cat => cat.id === categoryParam)) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  const filteredServices = allServices.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    const matchesPrice = service.price >= priceRange.min && service.price <= priceRange.max;
    
    // Quick filters logic
    const matchesQuickFilters = 
      (!quickFilters.popular || service.popular) &&
      (!quickFilters.discount || service.discount) &&
      (!quickFilters.rating || service.rating >= 4.5) &&
      (!quickFilters.quick || service.duration.includes('min') && parseInt(service.duration) < 60);
    
    return matchesSearch && matchesCategory && matchesPrice && matchesQuickFilters;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price-low': return a.price - b.price;
      case 'price-high': return b.price - a.price;
      case 'rating': return b.rating - a.rating;
      case 'popular': return (b.popular ? 1 : 0) - (a.popular ? 1 : 0);
      default: return b.reviewCount - a.reviewCount;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent">
              All Services
            </h1>
            <p className="text-xl md:text-2xl text-primary-100 max-w-3xl mx-auto mb-8">
              Discover our complete range of professional home services delivered to your doorstep
            </p>
            <div className="flex flex-wrap justify-center items-center gap-8 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                <span>500+ Services</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-pulse"></div>
                <span>Expert Professionals</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-pulse"></div>
                <span>Same Day Service</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-pink-400 rounded-full animate-pulse"></div>
                <span>Satisfaction Guaranteed</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 md:py-8">
        <div className="flex flex-col lg:flex-row gap-4 md:gap-8">
          
          {/* Left Side - Filters */}
          <div className="lg:w-80">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 lg:sticky lg:top-8"
            >
              <div className="flex items-center space-x-2 mb-4 md:mb-6">
                <Filter className="h-4 w-4 md:h-5 md:w-5 text-primary-600" />
                <h3 className="text-base md:text-lg font-semibold text-gray-900">Filters</h3>
              </div>

              {/* Categories */}
              <div className="mb-4 md:mb-6">
                <h4 className="font-semibold text-gray-900 mb-2 md:mb-3 text-sm md:text-base">Categories</h4>
                <div className="space-y-1.5 md:space-y-2">
                  {categories.map(category => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full flex items-center justify-between p-2.5 md:p-3 rounded-lg text-left transition-colors ${
                        selectedCategory === category.id 
                          ? 'bg-primary-50 text-primary-700 border border-primary-200' 
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-2 md:space-x-3">
                        <span className="text-lg md:text-xl">{category.icon}</span>
                        <span className="font-medium text-sm md:text-base">{category.name}</span>
                      </div>
                      <span className="text-xs md:text-sm text-gray-500">({category.count})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mb-4 md:mb-6">
                <h4 className="font-semibold text-gray-900 mb-2 md:mb-3 text-sm md:text-base">Price Range</h4>
                <div className="space-y-2 md:space-y-3">
                  <div className="flex items-center space-x-2 md:space-x-3">
                    <div className="relative flex-1">
                      <span className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm md:text-base">₹</span>
                      <input
                        type="number"
                        placeholder="Min"
                        value={priceRange.min || ''}
                        onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value ? Number(e.target.value) : 0 })}
                        className="w-full pl-6 md:pl-7 pr-2 md:pr-3 py-2 md:py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 font-medium shadow-sm hover:border-primary-300 transition-colors text-sm md:text-base"
                      />
                    </div>
                    <span className="text-gray-400 font-medium text-sm">—</span>
                    <div className="relative flex-1">
                      <span className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm md:text-base">₹</span>
                      <input
                        type="number"
                        placeholder="Max"
                        value={priceRange.max || ''}
                        onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value ? Number(e.target.value) : 2000 })}
                        className="w-full pl-6 md:pl-7 pr-2 md:pr-3 py-2 md:py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 font-medium shadow-sm hover:border-primary-300 transition-colors text-sm md:text-base"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5 md:gap-2">
                    {[
                      { label: 'Under ₹500', min: 0, max: 500 },
                      { label: '₹500-₹1000', min: 500, max: 1000 },
                      { label: '₹1000+', min: 1000, max: 2000 }
                    ].map(range => (
                      <button
                        key={range.label}
                        onClick={() => setPriceRange({ min: range.min, max: range.max })}
                        className={`px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium border-2 rounded-lg transition-all shadow-sm ${
                          priceRange.min === range.min && priceRange.max === range.max
                            ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-md'
                            : 'border-gray-200 bg-white hover:border-primary-300 hover:text-primary-600 hover:shadow-md'
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                  <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-lg px-3 md:px-4 py-2 md:py-2.5 border border-primary-100">
                    <div className="text-xs md:text-sm font-medium text-primary-700">
                      Selected: <span className="font-bold">₹{priceRange.min}</span> - <span className="font-bold">₹{priceRange.max}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sort By */}
              <div className="mb-4 md:mb-6">
                <h4 className="font-semibold text-gray-900 mb-2 md:mb-3 text-sm md:text-base">Sort By</h4>
                <div className="relative">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 md:px-4 py-2 md:py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-800 font-medium appearance-none cursor-pointer shadow-sm hover:border-primary-300 transition-colors text-sm md:text-base"
                  >
                    <option value="popular">Most Popular</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="reviews">Most Reviewed</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 md:px-3 text-gray-700">
                    <svg className="fill-current h-4 w-4 md:h-5 md:w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Quick Filters */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Quick Filters</h4>
                <div className="space-y-2">
                  {[
                    { label: 'Popular Services', key: 'popular' as keyof typeof quickFilters },
                    { label: 'Discounted', key: 'discount' as keyof typeof quickFilters },
                    { label: 'Highly Rated (4.5+)', key: 'rating' as keyof typeof quickFilters },
                    { label: 'Quick Service (<1hr)', key: 'quick' as keyof typeof quickFilters }
                  ].map(filter => (
                    <label key={filter.key} className="flex items-center space-x-3 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={quickFilters[filter.key]}
                        onChange={(e) => setQuickFilters(prev => ({
                          ...prev,
                          [filter.key]: e.target.checked
                        }))}
                        className="rounded text-primary-600 focus:ring-primary-500" 
                      />
                      <span className="text-sm text-gray-700">{filter.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setPriceRange({ min: 0, max: 2000 });
                  setSortBy('popular');
                  setSearchTerm('');
                  setQuickFilters({
                    popular: false,
                    discount: false,
                    rating: false,
                    quick: false
                  });
                }}
                className="w-full mt-6 py-2 text-sm text-gray-600 hover:text-primary-600 transition-colors"
              >
                Clear All Filters
              </button>
            </motion.div>
          </div>

          {/* Right Side - Services Grid */}
          <div className="flex-1 lg:pl-8">
            {/* Search Bar */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 md:mb-6"
            >
              <div className="relative">
                <Search className="absolute left-3 md:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 md:h-6 md:w-6" />
                <input
                  type="text"
                  placeholder="Search services..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 md:pl-12 pr-3 md:pr-4 py-3 md:py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 shadow-sm text-sm md:text-lg"
                />
              </div>
            </motion.div>

            {/* Results Header */}
            <div className="flex justify-between items-center mb-4 md:mb-6">
              <div>
                <h2 className="text-lg md:text-2xl font-bold text-gray-900">Available Services</h2>
                <p className="text-xs md:text-base text-gray-600 mt-0.5 md:mt-1">
                  {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''} found
                  {selectedCategory !== 'all' && ` in ${categories.find(c => c.id === selectedCategory)?.name}`}
                </p>
              </div>
              <div className="flex items-center space-x-1 md:space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 md:p-2 rounded-lg ${viewMode === 'grid' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid className="h-4 w-4 md:h-5 md:w-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 md:p-2 rounded-lg ${viewMode === 'list' ? 'bg-primary-100 text-primary-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <List className="h-4 w-4 md:h-5 md:w-5" />
                </button>
              </div>
            </div>

            {/* Services Grid/List */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className={viewMode === 'grid' 
                ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-3 md:gap-6"
                : "space-y-3 md:space-y-4"
              }
            >
              {filteredServices.map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`bg-white rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden group ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}
                >
                  <div className={viewMode === 'list' ? 'w-32 md:w-48 flex-shrink-0' : ''}>
                    <div className="relative">
                      <img
                        src={service.image}
                        alt={service.name}
                        className={`object-cover group-hover:scale-105 transition-transform duration-300 ${
                          viewMode === 'list' ? 'w-full h-32 md:h-40' : 'w-full h-40 md:h-48'
                        }`}
                      />
                      {service.discount && (
                        <div className="absolute top-2 md:top-3 left-2 md:left-3 bg-red-500 text-white px-1.5 md:px-2 py-0.5 md:py-1 rounded-md md:rounded-lg text-xs md:text-sm font-semibold">
                          {service.discount}% OFF
                        </div>
                      )}
                      {service.popular && (
                        <div className="absolute top-2 md:top-3 right-2 md:right-3 bg-yellow-400 text-gray-900 px-1.5 md:px-2 py-0.5 md:py-1 rounded-md md:rounded-lg text-xs md:text-sm font-semibold">
                          Popular
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 md:p-6 flex-1">
                    <div className="flex justify-between items-start mb-2 md:mb-3">
                      <div className="flex-1 min-w-0 pr-2">
                        <h3 className="text-base md:text-xl font-bold text-gray-900 mb-1 group-hover:text-primary-600 transition-colors line-clamp-1">
                          {service.name}
                        </h3>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-lg md:text-2xl font-bold text-primary-600">₹{service.price}</div>
                        {service.originalPrice && (
                          <div className="text-gray-400 line-through text-xs md:text-sm">₹{service.originalPrice}</div>
                        )}
                      </div>
                    </div>

                    <p className="text-xs md:text-base text-gray-600 mb-2 md:mb-4 line-clamp-2">{service.description}</p>

                    <div className="flex items-center justify-between mb-2 md:mb-4 text-xs md:text-sm text-gray-500">
                      <div className="flex items-center space-x-2 md:space-x-4">
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 md:h-4 md:w-4 text-yellow-400 fill-current" />
                          <span className="font-medium text-gray-700">{service.rating}</span>
                          <span className="hidden sm:inline">({service.reviewCount})</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 md:h-4 md:w-4" />
                          <span>{service.duration}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 hidden md:flex">
                        <MapPin className="h-3 w-3 md:h-4 md:w-4" />
                        <span className="text-xs md:text-sm truncate">{service.location}</span>
                      </div>
                    </div>

                    <div className="flex space-x-2 md:space-x-3">
                      <Link
                        to={`/services/${service.id}`}
                        className="flex-1 bg-primary-600 text-white py-2 md:py-3 px-3 md:px-4 rounded-lg hover:bg-primary-700 transition-colors font-medium text-center text-sm md:text-base"
                      >
                        Book Now
                      </Link>
                      <Link
                        to={`/services/${service.id}`}
                        className="flex items-center justify-center px-3 md:px-4 py-2 md:py-3 border border-gray-200 rounded-lg hover:border-primary-300 hover:text-primary-600 transition-colors"
                      >
                        <ArrowRight className="h-3 w-3 md:h-4 md:w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {filteredServices.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No services found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria</p>
              </motion.div>
            )}
          </div>


        </div>
      </div>
    </div>
  );
}
