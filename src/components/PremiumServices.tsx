import { motion } from 'framer-motion';
import { Crown, Package2, Star, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useServices, usePackages, useCategories, type ServicePackage } from '../hooks/useFirestoreServices';
import LoadingSpinner from './LoadingSpinner';
import { useState } from 'react';

export default function PremiumServices() {
  const { services, loading: servicesLoading } = useServices();
  const { packages, loading: packagesLoading } = usePackages();
  const { categories: allCategories, loading: categoriesLoading } = useCategories();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  
  // Get categories that should show on homepage
  const homepageCategories = allCategories.filter(cat => cat.showOnHomepage);
  const homepageCategoryNames = homepageCategories.map(cat => cat.name);
  
  // Filter services that are popular AND belong to homepage categories
  const premiumServices = services.filter(service => 
    (service.showInPopularSection || service.popular) &&
    (homepageCategoryNames.length === 0 || homepageCategoryNames.includes(service.category))
  );
  
  // Filter packages that are popular (packages don't have category filter for now)
  const premiumPackages = packages.filter((pkg: ServicePackage) => 
    (pkg.showInPopularSection || pkg.popular)
  );
  
  // Get unique categories from premium services - filter out undefined/null
  const uniqueCategories = Array.from(new Set(
    premiumServices
      .map(s => s.category)
      .filter(cat => cat && cat.trim() !== '' && homepageCategoryNames.includes(cat))
  ));
  const categories = ['All', ...uniqueCategories];
  
  // Filter items based on selected category
  let filteredServices = selectedCategory === 'All' 
    ? premiumServices 
    : premiumServices.filter(s => s.category === selectedCategory);
    
  let filteredPackages = selectedCategory === 'All' ? premiumPackages : [];
  
  // Combine and limit based on category
  const premiumItems = selectedCategory === 'All'
    ? [...filteredPackages, ...filteredServices].slice(0, 8)
    : filteredServices.slice(0, 8);

  // Debug logging
  console.log('Premium Services:', premiumServices);
  console.log('Categories:', categories);
  console.log('Selected Category:', selectedCategory);
  console.log('Filtered Services:', filteredServices);
  console.log('Premium Items:', premiumItems);

  if (servicesLoading || packagesLoading) {
    return (
      <section className="py-20 bg-gradient-to-br from-gray-50 via-white to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner />
          </div>
        </div>
      </section>
    );
  }

  // If no popular services, show first 8 services instead
  const displayServices = premiumServices.length > 0 ? premiumServices : services.slice(0, 8);
  const displayPackages = premiumPackages.length > 0 ? premiumPackages : packages.slice(0, 4);
  
  // Recalculate with fallback
  const finalFilteredServices = selectedCategory === 'All' 
    ? displayServices 
    : displayServices.filter(s => s.category === selectedCategory);
    
  const finalFilteredPackages = selectedCategory === 'All' ? displayPackages : [];
  
  const finalPremiumItems = selectedCategory === 'All'
    ? [...finalFilteredPackages, ...finalFilteredServices].slice(0, 8)
    : finalFilteredServices.slice(0, 8);
  
  // Update categories from display services - only show homepage categories
  const finalUniqueCategories = Array.from(new Set(
    displayServices
      .map(s => s.category)
      .filter(cat => cat && cat.trim() !== '' && 
        (homepageCategoryNames.length === 0 || homepageCategoryNames.includes(cat))
      )
  ));
  const finalCategories = ['All', ...finalUniqueCategories];

  if (finalPremiumItems.length === 0 && !servicesLoading && !packagesLoading) {
    return null; // Don't show section if no services at all
  }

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
              Popular Services
            </span>
          </h2>
          <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            Elevate your lifestyle with our curated collection of premium services, 
            delivered by certified professionals with a guarantee of excellence.
          </p>
        </motion.div>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap justify-center gap-3 mb-12"
        >
          {finalCategories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                selectedCategory === category
                  ? 'bg-gradient-to-r from-primary-600 to-secondary-600 text-white shadow-lg scale-105'
                  : 'bg-white text-gray-700 hover:bg-gray-100 border-2 border-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </motion.div>

        {/* Optimized Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-12">
          {finalPremiumItems.map((item) => {
            // Check if this is a package or service
            const isPackage = 'serviceIds' in item;
            const service = item as any; // Type assertion for compatibility
            
            const discount = service.discount || (service.originalPrice && service.price 
              ? parseFloat((((service.originalPrice - service.price) / service.originalPrice) * 100).toFixed(1))
              : 0);

            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -6, scale: 1.02 }}
                transition={{ duration: 0.35 }}
                className="group"
              >
                <Link to={isPackage ? `/packages/${service.id}` : `/services/${service.id}`} className="block h-full">
                  <article className="h-full rounded-2xl overflow-hidden shadow-2xl relative bg-gradient-to-br from-zinc-900 via-black to-zinc-800 text-white">
                    <div className="relative h-48 md:h-56 overflow-hidden">
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 brightness-75"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>

                      <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
                        {isPackage && <span className="bg-gradient-to-r from-pink-300 to-rose-500 text-black text-xs px-2 py-1 rounded-full font-semibold shadow">Package</span>}
                        {service.popular && <span className="bg-gradient-to-r from-yellow-300 to-yellow-500 text-black text-xs px-2 py-1 rounded-full font-semibold shadow">Popular</span>}
                        {service.new && <span className="bg-gradient-to-r from-emerald-300 to-emerald-500 text-black text-xs px-2 py-1 rounded-full font-semibold shadow">New</span>}
                        {service.featured && <span className="bg-gradient-to-r from-indigo-300 to-indigo-500 text-black text-xs px-2 py-1 rounded-full font-semibold shadow">Featured</span>}
                      </div>

                      {discount > 0 && (
                        <div className="absolute top-3 right-3">
                          <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                            {discount}% OFF
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="p-4 md:p-5">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold line-clamp-1 flex-1">{service.name}</h3>
                        {!isPackage && (
                          <div className="ml-2">
                            <div className="bg-gradient-to-r from-yellow-400 to-amber-500 p-1 rounded-full shadow">
                              <Crown className="h-4 w-4 text-yellow-700" />
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <p className="text-sm text-gray-300 mb-3 line-clamp-2">{service.description}</p>

                      {/* Category Badge */}
                      {service.category && (
                        <div className="mb-3">
                          <span className="inline-block bg-primary-500/20 text-primary-300 text-xs px-2 py-1 rounded-md">
                            {service.category}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="flex items-baseline gap-2">
                            <span className="text-2xl font-bold text-amber-300">₹{service.price}</span>
                            {service.originalPrice && service.originalPrice > service.price && (
                              <span className="text-sm text-gray-400 line-through">₹{service.originalPrice}</span>
                            )}
                          </div>
                          {discount > 0 && (
                            <div className="text-xs text-green-400 font-semibold mt-1">
                              Save ₹{service.originalPrice - service.price}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {isPackage ? (
                            <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-md">
                              <Package2 className="h-4 w-4 text-pink-400" />
                              <span className="text-xs text-gray-300">{service.serviceIds?.length || 0} services</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-md">
                              <Star className="h-4 w-4 text-yellow-400" />
                              <span className="text-sm font-semibold">{service.rating ?? '—'}</span>
                              <span className="text-xs text-gray-300">({service.reviewCount ?? 0})</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-300">
                        <div>
                          {isPackage ? (
                            <span>Complete Package Deal</span>
                          ) : (
                            <span>by {service.provider || 'RAPSAPP'}</span>
                          )}
                        </div>
                        {service.duration && (
                          <div className="text-gray-400">
                            {service.duration}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {finalPremiumItems.length === 0 && (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm">
            <div className="max-w-md mx-auto">
              <Star className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                No Services Found
              </h3>
              <p className="text-gray-600 mb-4">
                {selectedCategory === 'All' 
                  ? 'No services are currently available. Please check back later.'
                  : `No services found in "${selectedCategory}" category. Try selecting a different category.`
                }
              </p>
              {displayServices.length > 0 && selectedCategory !== 'All' && (
                <button
                  onClick={() => setSelectedCategory('All')}
                  className="text-primary-600 hover:text-primary-700 font-semibold"
                >
                  View All Categories
                </button>
              )}
            </div>
          </div>
        )}

        {finalPremiumItems.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-8"
          >
            <Link
              to="/services"
              className="inline-flex items-center bg-primary-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-primary-700 hover:shadow-lg transition-all duration-300 group"
            >
              Explore All Services
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  );
}