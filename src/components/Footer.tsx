import { Link } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin,
  Star,
  Globe,
  Clock,
  Shield,
  Award
} from 'lucide-react';

export default function Footer() {
  const services = [
    'Beauty Services',
    'Plumbing Services',
    'Electrical Services',
    'Carpentry Services',
    'Cleaning Services',
    'Painting Services',
    'Maid Services',
    'Travel Packages'
  ];

  const quickLinks = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'About Us', href: '/about' },
    { name: 'Contact', href: '/contact' },
    { name: 'Privacy Policy', href: '/privacy' },
    { name: 'Terms of Service', href: '/terms' },
    { name: 'FAQ', href: '/faq' },
    { name: 'Careers', href: '/careers' }
  ];

  const stats = [
    { icon: Star, value: '50,000+', label: 'Happy Customers' },
    { icon: Clock, value: '24/7', label: 'Service Available' },
    { icon: Shield, value: '100%', label: 'Service Guarantee' },
    { icon: Award, value: '5 Years', label: 'Experience' }
  ];

  return (
    <footer className="bg-gray-900 text-white">
      {/* Stats Section */}
      <div className="bg-primary-600 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary-100" />
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-primary-100">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="text-2xl font-bold mb-4 text-white">
              RAPS<span className="text-secondary-400">APP</span>
            </div>
            <p className="text-gray-300 mb-6">
              Experience doorstep service like never before! We provide reliable, 
              professional home services with 100% satisfaction guarantee.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center">
                <Phone className="h-5 w-5 mr-3 text-primary-400" />
                <span>+91 7018401540</span>
              </div>
              <div className="flex items-center">
                <Mail className="h-5 w-5 mr-3 text-primary-400" />
                <span>rapsappservice@gmail.com</span>
              </div>
              <div className="flex items-center">
                <Globe className="h-5 w-5 mr-3 text-primary-400" />
                <span>www.rapsapp.in</span>
              </div>
              <div className="flex items-start">
                <MapPin className="h-5 w-5 mr-3 text-primary-400 mt-0.5" />
                <span>Joginder Nagar, Mandi, Himachal Pradesh</span>
              </div>
            </div>

            {/* Social Media */}
            <div className="flex space-x-4 mt-6">
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Facebook className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Twitter className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Instagram className="h-6 w-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-400 transition-colors">
                <Linkedin className="h-6 w-6" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Our Services</h3>
            <ul className="space-y-2">
              {services.map((service, index) => (
                <li key={index}>
                  <Link 
                    to={`/services?category=${encodeURIComponent(service.toLowerCase().replace(' services', ''))}`}
                    className="text-gray-300 hover:text-primary-400 transition-colors"
                  >
                    {service}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link 
                    to={link.href}
                    className="text-gray-300 hover:text-primary-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & App */}
          <div>
            <h3 className="text-lg font-semibold mb-4 text-white">Stay Connected</h3>
            <p className="text-gray-300 mb-4">
              Subscribe to get updates about new services and exclusive offers.
            </p>
            
            {/* Newsletter Signup */}
            <div className="mb-6">
              <div className="flex">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-4 py-2 rounded-l-lg bg-gray-800 border border-gray-700 text-white placeholder-gray-400 focus:outline-none focus:border-primary-400"
                />
                <button className="px-4 py-2 bg-primary-600 text-white rounded-r-lg hover:bg-primary-700 transition-colors">
                  Subscribe
                </button>
              </div>
            </div>

            {/* Service Hours */}
            <div className="bg-gray-800 p-4 rounded-lg">
              <h4 className="font-semibold mb-2 text-white">Service Hours</h4>
              <div className="text-sm text-gray-300">
                <p>Monday - Saturday: 8:00 AM - 8:00 PM</p>
                <p>Sunday: 10:00 AM - 6:00 PM</p>
                <p className="text-primary-400 mt-1">Emergency services available 24/7</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="md:flex md:items-center md:justify-between">
            <div className="text-center md:text-left">
              <p className="text-gray-400 text-sm">
                © 2024 RAPSAPP. All rights reserved. | Made with ❤️ in India
              </p>
            </div>
            <div className="mt-4 md:mt-0 text-center md:text-right">
              <div className="flex flex-wrap justify-center md:justify-end items-center space-x-6 text-sm">
                <Link to="/privacy" className="text-gray-400 hover:text-primary-400">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="text-gray-400 hover:text-primary-400">
                  Terms of Service
                </Link>
                <Link to="/sitemap" className="text-gray-400 hover:text-primary-400">
                  Sitemap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
