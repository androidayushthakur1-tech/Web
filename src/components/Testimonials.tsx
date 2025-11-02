import { motion } from 'framer-motion';
import { Star, Quote, MapPin } from 'lucide-react';

export default function Testimonials() {
  const testimonials = [
    {
      id: 1,
      name: "Mr. Rohit",
      location: "Kangra",
      service: "Plumbing Service",
      rating: 5,
      comment: "Excellent service! The plumber arrived on time and fixed my bathroom fitting perfectly. Very professional and reasonably priced.",
      avatar: "/api/placeholder/60/60"
    },
    {
      id: 2,
      name: "Dr. Ankush",
      location: "Hamirpur",
      service: "Electrical Work",
      rating: 5,
      comment: "Outstanding electrical service. The technician was knowledgeable and completed the wiring installation efficiently. Highly recommended!",
      avatar: "/api/placeholder/60/60"
    },
    {
      id: 3,
      name: "Mrs. Neha Sharma",
      location: "Sundernagar",
      service: "Beauty Treatment",
      rating: 5,
      comment: "Amazing facial treatment at home! Sarah was very professional and the results were fantastic. Will definitely book again.",
      avatar: "/api/placeholder/60/60"
    },
    {
      id: 4,
      name: "Rajesh Kumar",
      location: "Bilaspur",
      service: "House Cleaning",
      rating: 5,
      comment: "Deep cleaning service was thorough and excellent. The team was punctual and did an amazing job. Very satisfied with the service.",
      avatar: "/api/placeholder/60/60"
    },
    {
      id: 5,
      name: "Priya Singh",
      location: "Hamirpur",
      service: "Carpentry",
      rating: 5,
      comment: "Custom furniture service exceeded my expectations. The carpenter was skilled and delivered exactly what I wanted. Great quality work!",
      avatar: "/api/placeholder/60/60"
    },
    {
      id: 6,
      name: "Amit Gupta",
      location: "Kangra",
      service: "Painting",
      rating: 5,
      comment: "Wall painting service was fantastic! The painter was professional, neat, and the finish quality is excellent. Highly recommended service.",
      avatar: "/api/placeholder/60/60"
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
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <section className="py-12 md:py-16 bg-gradient-to-br from-gray-50 to-primary-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 md:mb-12"
        >
          <h2 className="text-2xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3 md:mb-4 px-2">
            What Our <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">Customers Say</span>
          </h2>
          <p className="text-base md:text-xl text-gray-600 max-w-3xl mx-auto px-4">
            Don't just take our word for it. Here's what our satisfied customers have to say about our services.
          </p>
        </motion.div>

        {/* Testimonials Grid - Mobile: Horizontal scroll, Desktop: Grid */}
        <div className="md:hidden">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex gap-4 overflow-x-auto pb-4 px-2 snap-x snap-mandatory scroll-smooth -mx-4"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            <style>{`.flex::-webkit-scrollbar { display: none; }`}</style>
            {/* Left padding spacer */}
            <div className="w-2 flex-shrink-0"></div>
            {testimonials.map((testimonial) => (
              <motion.div
                key={testimonial.id}
                // @ts-ignore - Framer Motion variants type issue
                variants={cardVariants}
                className="flex-none w-[85%] snap-center"
              >
                <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-5 relative overflow-hidden h-full border border-gray-200">
                  {/* Decorative elements */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary-100 rounded-full opacity-20"></div>
                  <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-secondary-100 rounded-full opacity-20"></div>
                  
                  {/* Quote Icon */}
                  <div className="absolute top-3 right-3 text-primary-200">
                    <Quote className="h-10 w-10" />
                  </div>

                  {/* Rating */}
                  <div className="flex items-center mb-4 relative z-10">
                    <div className="flex items-center bg-yellow-50 px-3 py-1.5 rounded-full border border-yellow-200">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < testimonial.rating
                              ? 'text-yellow-400 fill-current'
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-sm font-bold text-yellow-700">
                        {testimonial.rating}.0
                      </span>
                    </div>
                  </div>

                  {/* Comment */}
                  <p className="text-gray-800 mb-4 leading-relaxed text-sm font-medium relative z-10">
                    "{testimonial.comment}"
                  </p>

                  {/* Service */}
                  <div className="mb-4 relative z-10">
                    <span className="bg-gradient-to-r from-primary-500 to-secondary-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md">
                      {testimonial.service}
                    </span>
                  </div>

                  {/* Author Info */}
                  <div className="flex items-center pt-4 border-t-2 border-gray-200 relative z-10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold text-base mr-3 flex-shrink-0 shadow-lg">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-sm truncate">
                        {testimonial.name}
                      </h4>
                      <p className="text-xs text-gray-600 truncate flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {testimonial.location}
                      </p>
                    </div>
                  </div>

                  {/* Decorative gradient bar */}
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-600"></div>
                </div>
              </motion.div>
            ))}
            {/* Right padding spacer */}
            <div className="w-2 flex-shrink-0"></div>
          </motion.div>
          {/* Scroll Indicator */}
          <div className="text-center mt-3">
            <div className="inline-flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full">
              <span className="text-xs text-gray-600 font-medium">Swipe for more</span>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-primary-600"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
                <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="hidden md:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {testimonials.map((testimonial) => (
            <motion.div
              key={testimonial.id}
              // @ts-ignore - Framer Motion variants type issue
              variants={cardVariants}
              whileHover={{ 
                y: -5,
                transition: { duration: 0.2 }
              }}
              className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 p-6 relative overflow-hidden"
            >
              {/* Quote Icon */}
              <div className="absolute top-4 right-4 text-primary-200">
                <Quote className="h-8 w-8" />
              </div>

              {/* Rating */}
              <div className="flex items-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < testimonial.rating
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
                <span className="ml-2 text-sm font-medium text-gray-600">
                  {testimonial.rating}.0
                </span>
              </div>

              {/* Comment */}
              <p className="text-gray-700 mb-6 leading-relaxed">
                "{testimonial.comment}"
              </p>

              {/* Service */}
              <div className="mb-4">
                <span className="bg-primary-100 text-primary-700 px-3 py-1 rounded-full text-sm font-medium">
                  {testimonial.service}
                </span>
              </div>

              {/* Author Info */}
              <div className="flex items-center">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {testimonial.name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {testimonial.location}
                  </p>
                </div>
              </div>

              {/* Decorative gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-400 to-secondary-400"></div>
            </motion.div>
          ))}
        </motion.div>

        {/* Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 md:mt-16"
        >
          <div className="bg-white rounded-xl md:rounded-2xl shadow-lg p-6 md:p-8 max-w-4xl mx-auto">
            <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6 text-center">
              Trusted by Thousands of Customers
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary-600 mb-1 md:mb-2">4.9</div>
                <div className="text-xs md:text-sm text-gray-600">Average Rating</div>
                <div className="flex justify-center mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 md:h-4 md:w-4 text-yellow-400 fill-current" />
                  ))}
                </div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary-600 mb-1 md:mb-2">50K+</div>
                <div className="text-xs md:text-sm text-gray-600">Happy Customers</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary-600 mb-1 md:mb-2">98%</div>
                <div className="text-xs md:text-sm text-gray-600">Satisfaction Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-primary-600 mb-1 md:mb-2">24/7</div>
                <div className="text-xs md:text-sm text-gray-600">Support Available</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
