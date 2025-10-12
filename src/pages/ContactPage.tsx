import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Send, 
  MessageCircle, 
  HeadphonesIcon,
  CheckCircle,
  Users,
  Shield,
  Zap,
  ChevronDown,
  ExternalLink,
  AlertCircle
} from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    subject: '',
    priority: 'medium'
  });

  const [activeTab, setActiveTab] = useState('contact');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Form submitted:', formData);
      setSubmitStatus('success');
      setFormData({ 
        name: '', 
        email: '', 
        phone: '', 
        service: '', 
        message: '', 
        subject: '', 
        priority: 'medium' 
      });
    } catch (error) {
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 text-white py-24 overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-32 h-32 bg-white opacity-10 rounded-full"></div>
          <div className="absolute bottom-20 right-20 w-48 h-48 bg-white opacity-5 rounded-full"></div>
          <div className="absolute top-40 right-40 w-20 h-20 bg-white opacity-15 rounded-full"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="text-6xl md:text-7xl font-bold mb-8 bg-gradient-to-r from-white to-primary-100 bg-clip-text text-transparent"
            >
              Get In Touch
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-xl md:text-2xl text-primary-100 max-w-4xl mx-auto leading-relaxed"
            >
              Have questions or need assistance? We're here to help you 24/7. 
              <br className="hidden md:block" />
              Connect with our expert team and get the support you deserve.
            </motion.p>
          </div>

          {/* Quick Contact Options */}
          <motion.div 
            className="flex flex-wrap justify-center gap-4 mb-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm">
              <Phone className="h-5 w-5 text-green-400" />
              <span className="text-white font-medium">Call: +91 7018401540</span>
            </div>
            <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm">
              <Mail className="h-5 w-5 text-blue-400" />
              <span className="text-white font-medium">Email: rapsappservice@gmail.com</span>
            </div>
            <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm">
              <MessageCircle className="h-5 w-5 text-purple-400" />
              <span className="text-white font-medium">Live Chat Available</span>
            </div>
          </motion.div>

          {/* Response Time Stats */}
          <motion.div 
            className="flex flex-wrap justify-center gap-8 text-center"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <div>
              <div className="text-3xl font-bold text-white mb-1">&lt; 2 mins</div>
              <div className="text-primary-200 text-sm">Average Response Time</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-1">24/7</div>
              <div className="text-primary-200 text-sm">Customer Support</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white mb-1">99.9%</div>
              <div className="text-primary-200 text-sm">Resolution Rate</div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            
            {/* Contact Information */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div className="bg-white rounded-2xl shadow-xl p-8">
                  <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Contact Information</h2>
                  
                  <div className="space-y-6">
                    <motion.div 
                      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-primary-50 transition-colors group"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-primary-500 to-primary-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                        <MapPin className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Visit Our Office</h3>
                        <p className="text-gray-600 leading-relaxed">
                          Joginder Nagar, Mandi,<br />
                          Himachal Pradesh
                        </p>
                        <button className="text-primary-600 text-sm font-medium hover:underline mt-2 flex items-center">
                          Get Directions <ExternalLink className="h-3 w-3 ml-1" />
                        </button>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-green-50 transition-colors group"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-green-500 to-green-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                        <Phone className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Call Us Anytime</h3>
                        <p className="text-gray-600 leading-relaxed">
                          <a href="tel:+917018401540" className="hover:text-green-600 transition-colors">+91 7018401540</a>
                        </p>
                        <span className="inline-block bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full mt-2">
                          Available 24/7
                        </span>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-blue-50 transition-colors group"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                        <Mail className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Email Support</h3>
                        <p className="text-gray-600 leading-relaxed">
                          <a href="mailto:rapsappservice@gmail.com" className="hover:text-blue-600 transition-colors">rapsappservice@gmail.com</a><br />
                          <span className="text-sm text-gray-500">www.rapsapp.in</span>
                        </p>
                        <span className="inline-block bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full mt-2">
                          Response within 2 hours
                        </span>
                      </div>
                    </motion.div>
                    
                    <motion.div 
                      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-purple-50 transition-colors group"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-purple-500 to-purple-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                        <Clock className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Business Hours</h3>
                        <p className="text-gray-600 leading-relaxed">
                          Mon - Sat: 8:00 AM - 10:00 PM<br />
                          Sunday: 9:00 AM - 8:00 PM
                        </p>
                        <span className="inline-block bg-purple-100 text-purple-700 text-xs px-2 py-1 rounded-full mt-2">
                          Extended Weekend Hours
                        </span>
                      </div>
                    </motion.div>


                    <motion.div 
                      className="flex items-start space-x-4 p-4 rounded-xl hover:bg-orange-50 transition-colors group"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-xl group-hover:scale-110 transition-transform">
                        <HeadphonesIcon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Live Chat Support</h3>
                        <p className="text-gray-600 leading-relaxed">
                          Get instant help through our live chat system
                        </p>
                        <button className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors mt-2">
                          Start Chat Now
                        </button>
                      </div>
                    </motion.div>
                  </div>
                </div>
                
              </motion.div>
            </div>
            
            {/* Enhanced Contact Form */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="bg-white rounded-2xl shadow-xl p-8"
              >
                <div className="text-center mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Send us a Message</h2>
                  <p className="text-gray-600 text-lg">We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>
                </div>

                {/* Success/Error Messages */}
                {submitStatus === 'success' && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3"
                  >
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    <div>
                      <h3 className="text-green-800 font-medium">Message sent successfully!</h3>
                      <p className="text-green-700 text-sm">We'll get back to you within 24 hours.</p>
                    </div>
                  </motion.div>
                )}
                
                {submitStatus === 'error' && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3"
                  >
                    <AlertCircle className="h-6 w-6 text-red-600" />
                    <div>
                      <h3 className="text-red-800 font-medium">Failed to send message</h3>
                      <p className="text-red-700 text-sm">Please try again or contact us directly.</p>
                    </div>
                  </motion.div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                        placeholder="Enter your full name"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                        placeholder="Enter your phone number"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                        Priority Level
                      </label>
                      <select
                        id="priority"
                        name="priority"
                        value={formData.priority}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                      >
                        <option value="low">Low Priority</option>
                        <option value="medium">Medium Priority</option>
                        <option value="high">High Priority</option>
                        <option value="urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="service" className="block text-sm font-medium text-gray-700 mb-2">
                        Service Category
                      </label>
                      <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                      >
                        <option value="">Select a service</option>
                        <option value="cleaning">🏠 Home Cleaning</option>
                        <option value="plumbing">🔧 Plumbing Services</option>
                        <option value="electrical">⚡ Electrical Work</option>
                        <option value="appliance">📱 Appliance Repair</option>
                        <option value="pest-control">🐛 Pest Control</option>
                        <option value="painting">🎨 Painting Services</option>
                        <option value="carpentry">🔨 Carpentry Work</option>
                        <option value="beauty">💄 Beauty & Salon</option>
                        <option value="travel">✈️ Travel Packages</option>
                        <option value="general">💬 General Inquiry</option>
                        <option value="complaint">⚠️ Complaint/Issue</option>
                        <option value="other">🔹 Other</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                        Subject
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300 hover:border-primary-300"
                        placeholder="Brief subject of your message"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={6}
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all duration-300 hover:border-primary-300"
                      placeholder="Tell us how we can help you. Be as detailed as possible so we can provide the best assistance."
                    ></textarea>
                    <div className="text-right text-sm text-gray-500 mt-1">
                      {formData.message.length}/1000 characters
                    </div>
                  </div>

                  {/* Additional Options */}
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Preferred Response Method</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="radio" name="response" value="email" className="text-primary-600" defaultChecked />
                        <span className="text-sm text-gray-700">📧 Email</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="radio" name="response" value="phone" className="text-primary-600" />
                        <span className="text-sm text-gray-700">📞 Phone Call</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="radio" name="response" value="sms" className="text-primary-600" />
                        <span className="text-sm text-gray-700">💬 SMS</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input type="radio" name="response" value="whatsapp" className="text-primary-600" />
                        <span className="text-sm text-gray-700">📱 WhatsApp</span>
                      </label>
                    </div>
                  </div>
                  
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: isSubmitting ? 1 : 1.02 }}
                    whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                    className={`w-full py-4 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-3 ${
                      isSubmitting 
                        ? 'bg-gray-400 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 text-white shadow-lg hover:shadow-xl'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-5 w-5" />
                        <span>Send Message</span>
                      </>
                    )}
                  </motion.button>

                  <div className="text-center text-sm text-gray-500">
                    By submitting this form, you agree to our terms of service and privacy policy.
                  </div>
                </form>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Enhanced FAQ Section */}
      <div className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Find quick answers to common questions. Can't find what you're looking for? 
              <span className="text-primary-600 font-medium"> Contact our support team!</span>
            </p>
          </motion.div>

          {/* FAQ Categories */}
          <div className="mb-12 flex flex-wrap justify-center gap-4">
            {['General', 'Booking', 'Payment', 'Support'].map((category) => (
              <motion.button
                key={category}
                className={`px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                  activeTab === category.toLowerCase() 
                    ? 'bg-primary-600 text-white shadow-lg' 
                    : 'bg-gray-100 text-gray-600 hover:bg-primary-50 hover:text-primary-600'
                }`}
                onClick={() => setActiveTab(category.toLowerCase())}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {category}
              </motion.button>
            ))}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[
              {
                category: 'general',
                question: 'How do I book a service?',
                answer: 'Simply browse our services, select what you need, choose your preferred time slot, and confirm your booking. You\'ll receive instant confirmation via SMS and email, and can track your service provider in real-time through our app.'
              },
              {
                category: 'general',
                question: 'Are your service providers verified?',
                answer: 'Absolutely! All our service providers undergo comprehensive background checks, skills verification, identity verification, and professional training before joining our platform. We also maintain ongoing quality assessments to ensure consistent service standards.'
              },
              {
                category: 'support',
                question: 'What if I\'m not satisfied with the service?',
                answer: 'We offer a 100% satisfaction guarantee. If you\'re not completely happy with the service, contact us within 24 hours and we\'ll make it right - either by re-doing the work at no extra cost or providing a full refund. Your satisfaction is our priority.'
              },
              {
                category: 'booking',
                question: 'Can I reschedule or cancel my booking?',
                answer: 'Yes, you can reschedule or cancel your booking up to 2 hours before the scheduled time through our app or website. For cancellations made less than 2 hours in advance, a minimal cancellation fee may apply.'
              },
              {
                category: 'payment',
                question: 'What payment methods do you accept?',
                answer: 'We accept all major payment methods including credit/debit cards, UPI, net banking, digital wallets (Paytm, PhonePe, Google Pay), and cash payments. All online transactions are secured with 256-bit SSL encryption.'
              },
              {
                category: 'booking',
                question: 'How far in advance can I book a service?',
                answer: 'You can book services up to 30 days in advance. For same-day bookings, we recommend booking at least 2-3 hours ahead, though emergency services are available 24/7 with additional charges.'
              },
              {
                category: 'general',
                question: 'Do you provide services on weekends and holidays?',
                answer: 'Yes! We provide services 7 days a week, including weekends and most holidays. Holiday bookings may have premium pricing. Check our app for real-time availability and special holiday schedules.'
              },
              {
                category: 'support',
                question: 'How can I track my service provider?',
                answer: 'Once your booking is confirmed, you\'ll receive real-time updates via SMS and push notifications. You can track your service provider\'s location, estimated arrival time, and contact them directly through our secure platform.'
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <button
                  onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  className="w-full text-left p-6 focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-2xl"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 pr-4">{faq.question}</h3>
                    <motion.div
                      animate={{ rotate: openFAQ === index ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="flex-shrink-0"
                    >
                      <ChevronDown className="h-6 w-6 text-primary-600" />
                    </motion.div>
                  </div>
                </button>
                
                <motion.div
                  initial={false}
                  animate={{ height: openFAQ === index ? 'auto' : 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6">
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Still have questions section */}
          <motion.div 
            className="mt-16 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-2xl p-8 text-center"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Still have questions?</h3>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              Our friendly support team is here to help you 24/7. Get in touch and we'll get back to you as soon as possible.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Live Chat</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="border border-primary-600 text-primary-600 px-8 py-3 rounded-xl font-semibold hover:bg-primary-50 transition-colors flex items-center justify-center space-x-2"
              >
                <Phone className="h-5 w-5" />
                <span>Call Support</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="py-16 bg-gradient-to-br from-gray-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Choose RAPSAPP?</h2>
            <p className="text-xl text-gray-600">Trusted by thousands of customers across Chandigarh</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <motion.div 
              className="text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              <div className="bg-white p-6 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                <div className="bg-primary-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="h-8 w-8 text-primary-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">100% Verified</h3>
                <p className="text-gray-600">All professionals are background checked and identity verified</p>
              </div>
            </motion.div>

            <motion.div 
              className="text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <div className="bg-white p-6 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Satisfaction Guaranteed</h3>
                <p className="text-gray-600">100% money-back guarantee if you're not completely satisfied</p>
              </div>
            </motion.div>

            <motion.div 
              className="text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              <div className="bg-white p-6 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Zap className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Quick Response</h3>
                <p className="text-gray-600">Average response time under 2 minutes for all inquiries</p>
              </div>
            </motion.div>

            <motion.div 
              className="text-center group"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <div className="bg-white p-6 rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">50,000+ Happy Customers</h3>
                <p className="text-gray-600">Join thousands of satisfied customers who trust RAPSAPP</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
