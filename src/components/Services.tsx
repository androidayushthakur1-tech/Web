import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCategories, useServices } from '../hooks/useFirestoreServices';
import LoadingSpinner from './LoadingSpinner';

export default function Services() {
  const { categories, loading: categoriesLoading } = useCategories();
  const { services, loading: servicesLoading } = useServices();

  const loading = categoriesLoading || servicesLoading;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 30,
      scale: 0.95 
    },
    visible: { 
      opacity: 1, 
      y: 0,
      scale: 1,
      transition: {
        duration: 0.5,
        ease: "easeOut" as const
      }
    }
  };

  // Helper function to get service count for a category (only count active services)
  const getServiceCount = (categoryId: string) => {
    return services.filter(s => 
      s.categoryId === categoryId && s.isActive !== false
    ).length;
  };

  // Helper function to calculate average rating for a category
  const getCategoryRating = (categoryId: string) => {
    const categoryServices = services.filter(s => 
      s.categoryId === categoryId && s.isActive !== false
    );
    if (categoryServices.length === 0) return null;
    
    const totalRating = categoryServices.reduce((sum, service) => sum + (service.rating || 0), 0);
    const avgRating = totalRating / categoryServices.length;
    const totalReviews = categoryServices.reduce((sum, service) => sum + (service.reviewCount || service.reviews || 0), 0);
    
    return {
      rating: Math.round(avgRating * 10) / 10,
      reviewCount: totalReviews
    };
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <LoadingSpinner />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our <span className="text-primary-600">Popular Services</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From beauty treatments to home repairs, we've got you covered with 
            professional services delivered right to your doorstep.
          </p>
        </motion.div>

        {/* Services Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          {categories.map((category) => {
            const serviceCount = getServiceCount(category.id);
            const categoryStats = getCategoryRating(category.id);
            
            return (
              <motion.div
                key={category.id}
                variants={cardVariants}
                whileHover={{ 
                  y: -8, 
                  transition: { duration: 0.2 } 
                }}
                className="group"
              >
                <Link
                  to={`/services?category=${category.id}`}
                  className="block bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden"
                >
                  {/* Category Image */}
                  <div className="relative h-48 bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center">
                    <div className="text-6xl group-hover:scale-110 transition-transform duration-300">
                      {category.icon}
                    </div>
                    {serviceCount > 2 && (
                      <div className="absolute top-3 right-3 bg-yellow-400 text-yellow-900 px-2 py-1 rounded-full text-xs font-semibold">
                        Popular
                      </div>
                    )}
                  </div>

                  {/* Category Content */}
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                      {category.description}
                    </p>

                    {/* Services Count */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {serviceCount} services available
                      </span>
                      <div className="flex items-center text-primary-600 group-hover:translate-x-1 transition-transform">
                        <span className="text-sm font-medium mr-1">View Services</span>
                        <ArrowRight className="h-4 w-4" />
                      </div>
                    </div>

                    {/* Rating */}
                    {categoryStats && (
                      <div className="flex items-center mt-3 pt-3 border-t border-gray-100">
                        <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                        <span className="text-sm font-medium text-gray-700">
                          {categoryStats.rating}
                        </span>
                        <span className="text-sm text-gray-500 ml-1">
                          ({categoryStats.reviewCount} reviews)
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-2xl p-8 md:p-12 text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Need a Custom Service?
            </h3>
            <p className="text-primary-100 mb-6 max-w-2xl mx-auto">
              Can't find what you're looking for? Contact us for custom service requests. 
              Our team will help you find the perfect solution for your needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/services"
                className="bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-50 transition-colors inline-flex items-center justify-center"
              >
                Browse All Services
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/contact"
                className="bg-transparent border-2 border-white/30 text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
              >
                Request Custom Service
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Service Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          <div className="text-center">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">🏠</div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Doorstep Service</h3>
            <p className="text-gray-600">
              All services delivered directly to your home for maximum convenience.
            </p>
          </div>

          <div className="text-center">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">⚡</div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick Booking</h3>
            <p className="text-gray-600">
              Book services in just a few clicks with instant confirmation.
            </p>
          </div>

          <div className="text-center">
            <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="text-2xl">🛡️</div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Trusted Professionals</h3>
            <p className="text-gray-600">
              All service providers are verified, trained, and insured for your peace of mind.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
