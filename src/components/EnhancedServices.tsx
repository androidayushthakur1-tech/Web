import { motion } from 'framer-motion';
import { ArrowRight, Star, Clock, Percent, Scissors, Wrench, Zap, Hammer, Sparkles, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCategories } from '../utils/servicesUtils';

export default function EnhancedServices() {
  const categories = getCategories();

  // Enhanced service data with real pricing and features
  const enhancedServices = [
    {
      id: 'beauty',
      name: 'Beauty Services',
      icon: Scissors,
      description: 'Professional beauty services at your doorstep',
      color: 'beauty',
      bgGradient: 'from-pink-400 to-rose-500',
      services: [
        { name: 'Hydration Facial', price: 799, originalPrice: 999, time: '30min', discount: '20% OFF' },
        { name: 'Brightening Facial', price: 999, time: '30min' },
        { name: 'Deep Cleansing Facial', price: 1039, originalPrice: 1299, time: '30min', discount: '20% OFF' }
      ]
    },
    {
      id: 'plumbing',
      name: 'Plumbing',
      icon: Wrench,
      description: 'Expert plumbing solutions for your home',
      color: 'plumbing',
      bgGradient: 'from-blue-400 to-cyan-500',
      services: [
        { name: 'Pipe Repair', price: 299, originalPrice: 399, time: '30min' },
        { name: 'Bathroom Fitting', price: 899, originalPrice: 999, time: '30min' },
        { name: 'Emergency Plumbing', price: 499, originalPrice: 599, time: '30min' }
      ]
    },
    {
      id: 'electrical',
      name: 'Electricians',
      icon: Zap,
      description: 'Safe and reliable electrical services',
      color: 'electrical',
      bgGradient: 'from-yellow-400 to-orange-500',
      services: [
        { name: 'Wiring Installation', price: 599, time: '30min' },
        { name: 'Fan Installation', price: 199, time: '30min' },
        { name: 'Switch Repair', price: 149, time: '15min' }
      ]
    },
    {
      id: 'carpentry',
      name: 'Carpenters',
      icon: Hammer,
      description: 'Skilled carpentry and woodwork services',
      color: 'carpentry',
      bgGradient: 'from-purple-400 to-pink-500',
      services: [
        { name: 'Custom Furniture', price: 2500, time: '30min' },
        { name: 'Furniture Repair', price: 799, time: '30min' },
        { name: 'Door Installation', price: 999, time: '45min' }
      ]
    },
    {
      id: 'cleaning',
      name: 'Cleaning',
      icon: Sparkles,
      description: 'Professional cleaning services',
      color: 'cleaning',
      bgGradient: 'from-green-400 to-emerald-500',
      services: [
        { name: 'Deep House Cleaning', price: 1299, originalPrice: 1599, time: '30min', discount: '19% OFF' },
        { name: 'Car Wash & Detailing', price: 599, time: '30min' },
        { name: 'Bathroom Deep Clean', price: 499, time: '30min' }
      ]
    },
    {
      id: 'painting',
      name: 'Painting',
      icon: Palette,
      description: 'Professional painting services',
      color: 'painting',
      bgGradient: 'from-slate-400 to-gray-600',
      services: [
        { name: 'Wall Painting', price: 899, time: '30min' },
        { name: 'Exterior Painting', price: 1599, time: '60min' },
        { name: 'Room Makeover', price: 2999, time: '120min' }
      ]
    }
  ];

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
        ease: "easeOut"
      }
    }
  };

  return (
    <section className="py-16 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Our <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">Premium Services</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Professional services delivered to your doorstep with guaranteed quality and satisfaction.
          </p>
        </motion.div>

        {/* Enhanced Services Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16"
        >
          {enhancedServices.map((category, index) => (
            <motion.div
              key={category.id}
              // @ts-ignore - Framer Motion variants type issue
              variants={cardVariants}
              whileHover={{ 
                y: -8,
                transition: { duration: 0.3 }
              }}
              className="group"
            >
              <div className="bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden border border-gray-100">
                {/* Header with Icon and Rating */}
                <div className={`relative h-20 bg-gradient-to-r ${category.bgGradient} flex items-center justify-between px-6`}>
                  <div className="flex items-center">
                    <div className="bg-white/20 p-3 rounded-2xl">
                      <category.icon className="h-8 w-8 text-white" />
                    </div>
                  </div>
                  <div className="flex items-center bg-white/20 px-3 py-1 rounded-full">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-300 fill-current" />
                    ))}
                  </div>
                </div>

                {/* Category Title */}
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{category.name}</h3>
                  <p className="text-gray-600 text-sm">{category.description}</p>
                </div>

                {/* Services List */}
                <div className="p-6 space-y-4">
                  {category.services.map((service, serviceIndex) => (
                    <div key={serviceIndex} className="flex items-center justify-between group-hover:bg-gray-50 p-3 rounded-xl transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-gray-900">{service.name}</h4>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-4 w-4 mr-1" />
                            {service.time}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="text-2xl font-bold text-gray-900">₹{service.price}</span>
                          {service.originalPrice && (
                            <span className="text-sm text-gray-500 line-through">₹{service.originalPrice}</span>
                          )}
                          {/* @ts-ignore - discount property optional */}
                          {service.discount && (
                            <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs font-semibold flex items-center">
                              <Percent className="h-3 w-3 mr-1" />
                              {/* @ts-ignore - discount property optional */}
                              {service.discount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* View All Services Button */}
                <div className="px-6 pb-6">
                  <Link
                    to={`/services?category=${category.id}`}
                    className={`w-full bg-gradient-to-r ${category.bgGradient} text-white py-3 px-6 rounded-2xl font-semibold hover:shadow-lg transition-all duration-300 flex items-center justify-center group`}
                  >
                    View All Services
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center"
        >
          <div className="bg-gradient-to-r from-primary-600 via-purple-600 to-secondary-600 rounded-3xl p-8 md:p-12 text-white shadow-2xl">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              Ready to Experience Premium Service?
            </h3>
            <p className="text-primary-100 mb-8 max-w-2xl mx-auto text-lg">
              Join thousands of satisfied customers who trust RAPSAPP for their home service needs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/services"
                className="bg-white text-primary-600 px-8 py-4 rounded-2xl font-semibold hover:bg-gray-50 transition-colors inline-flex items-center justify-center text-lg"
              >
                Browse All Services
                <ArrowRight className="ml-2 h-6 w-6" />
              </Link>
              <Link
                to="/contact"
                className="bg-transparent border-2 border-white/30 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-white/10 transition-colors text-lg"
              >
                Get Custom Quote
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
