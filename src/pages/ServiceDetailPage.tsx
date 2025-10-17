import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { ReviewsList } from '../components/ReviewSystem';
import { 
  Star, 
  Clock, 
  MapPin, 
  Plus, 
  Minus, 
  Shield, 
  Award, 
  Users, 
  Phone,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Package,
  Calendar
} from 'lucide-react';

interface BookingDetails {
  serviceId: string;
  quantity: number;
  selectedDate: string;
  selectedTime: string;
  selectedAddons: string[];
  totalAmount: number;
}

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  duration: string;
  location: string;
  provider: {
    name: string;
    experience: string;
    rating: number;
    reviewCount: number;
    location: string;
    verified: boolean;
  };
  longDescription: string;
  images: string[];
  discount?: number;
  features: string[];
  includes: string[];
  hasAddons: boolean;
}

interface ServiceAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  duration?: string;
  popular?: boolean;
}

export default function ServiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addToCart } = useCart();
  
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<'success' | 'error'>('success');

  // Restore booking details if redirected from login
  useEffect(() => {
    const savedDetails = sessionStorage.getItem('pendingBooking');
    if (savedDetails) {
      const details: BookingDetails = JSON.parse(savedDetails);
      if (details.serviceId === id) {
        setQuantity(details.quantity);
        setSelectedDate(details.selectedDate);
        setSelectedTime(details.selectedTime);
        setSelectedAddons(details.selectedAddons);
      }
      sessionStorage.removeItem('pendingBooking');
    }
  }, [id]);

  // Generate service data dynamically based on ID
  const allServicesData = [
    {
      id: 1,
      name: 'Hydration Facial',
      category: 'beauty',
      price: 10,
      originalPrice: 999,
      rating: 4.9,
      reviewCount: 156,
      duration: '60 min',
      location: 'Himachal Pradesh',
      provider: {
        name: 'Beauty Expert Sarah',
        experience: '5+ years',
        rating: 4.8,
        reviewCount: 234,
        location: 'Shimla, Himachal Pradesh',
        verified: true
      },
      longDescription: 'Experience the ultimate hydration therapy for your skin with our premium facial treatment. Our expert estheticians use organic, dermatologically-tested products that deeply moisturize and rejuvenate your skin, leaving it soft, supple, and glowing. Perfect for all skin types, especially dry and sensitive skin.',
      images: [
        'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&h=400&fit=crop&crop=face',
        'https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600&h=400&fit=crop'
      ],
      discount: 20,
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
      addons: [
        {
          id: 'eye-treatment',
          name: 'Eye Treatment',
          description: 'Specialized under-eye treatment for dark circles and puffiness',
          price: 199,
          duration: '15 min',
          popular: true
        },
        {
          id: 'neck-treatment',
          name: 'Neck & Décolletage Care',
          description: 'Anti-aging treatment for neck and chest area',
          price: 299,
          duration: '20 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Expert Plumbing Services',
        experience: '8+ years',
        rating: 4.7,
        reviewCount: 320,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Get expert plumbing solutions for all your pipe-related issues. Our certified plumbers provide comprehensive inspection, leak detection, pipe repair, and preventive maintenance services. We use high-quality materials and modern tools to ensure long-lasting solutions with a satisfaction guarantee.',
      images: [
        'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&h=400&fit=crop'
      ],
      discount: 25,
      features: [
        'Complete pipe inspection',
        'Leak detection and repair',
        'Pipe replacement if needed',
        'Pressure testing',
        'Water quality check',
        'Preventive maintenance tips'
      ],
      includes: [
        'Professional inspection',
        'Quality repair materials',
        'Modern plumbing tools',
        '30-day service warranty',
        'Emergency support'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'drain-cleaning',
          name: 'Drain Cleaning',
          description: 'Complete drain cleaning and unclogging service',
          price: 199,
          duration: '30 min',
          popular: true
        },
        {
          id: 'water-filter',
          name: 'Water Filter Installation',
          description: 'Install or replace water purification filter',
          price: 499,
          duration: '45 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Power Solutions',
        experience: '10+ years',
        rating: 4.8,
        reviewCount: 580,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Professional electrical wiring services for residential and commercial properties. Our licensed electricians handle new installations, rewiring, circuit repairs, and comprehensive safety inspections. We ensure all work meets safety standards and provide detailed documentation for your peace of mind.',
      images: [
        'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=400&fit=crop'
      ],
      discount: 25,
      features: [
        'Complete wiring inspection',
        'Circuit breaker installation',
        'Safety compliance check',
        'Wire quality assessment',
        'Load calculation',
        'Electrical panel upgrade'
      ],
      includes: [
        'Licensed electrician',
        'Quality electrical materials',
        'Professional testing equipment',
        'Safety certification',
        '60-day service warranty'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'switch-replacement',
          name: 'Switch & Socket Replacement',
          description: 'Replace old switches and sockets with modern ones',
          price: 299,
          duration: '30 min',
          popular: true
        },
        {
          id: 'light-installation',
          name: 'Light Fixture Installation',
          description: 'Install ceiling lights, chandeliers, or wall lights',
          price: 399,
          duration: '45 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'CleanPro Services',
        experience: '6+ years',
        rating: 4.9,
        reviewCount: 720,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Transform your home with our comprehensive deep cleaning service. Our professional team uses eco-friendly, non-toxic products to clean every corner of your home. From kitchen degreasing to bathroom sanitization, floor polishing to window cleaning, we ensure your home is spotless and healthy.',
      images: [
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=600&h=400&fit=crop'
      ],
      discount: 25,
      features: [
        'Kitchen deep cleaning',
        'Bathroom sanitization',
        'Floor scrubbing and polishing',
        'Window and glass cleaning',
        'Furniture dusting',
        'Appliance cleaning'
      ],
      includes: [
        'Eco-friendly cleaning products',
        'Professional cleaning equipment',
        'Trained cleaning staff',
        'Quality assurance check',
        'Satisfaction guarantee'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'balcony-cleaning',
          name: 'Balcony Deep Cleaning',
          description: 'Complete balcony cleaning including walls and railings',
          price: 299,
          duration: '45 min',
          popular: true
        },
        {
          id: 'sofa-cleaning',
          name: 'Sofa & Upholstery Cleaning',
          description: 'Deep cleaning of sofas, chairs, and upholstered furniture',
          price: 599,
          duration: '60 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Style Studio At Home',
        experience: '7+ years',
        rating: 4.7,
        reviewCount: 380,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Get a fresh, stylish haircut in the comfort of your home. Our professional stylists bring salon-quality service to your doorstep with precision cutting techniques, trendy styles, and personalized consultations. We use premium hair care products and sanitized tools for a safe and luxurious experience.',
      images: [
        'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=600&h=400&fit=crop'
      ],
      discount: 29,
      features: [
        'Personalized style consultation',
        'Precision hair cutting',
        'Trendy styling options',
        'Hair wash and conditioning',
        'Blow dry and finish',
        'Styling product application'
      ],
      includes: [
        'Professional hair stylist',
        'Premium hair care products',
        'Sanitized cutting tools',
        'Style recommendation guide',
        'Hair care tips'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'hair-color',
          name: 'Hair Coloring',
          description: 'Professional hair coloring with quality products',
          price: 799,
          duration: '90 min',
          popular: true
        },
        {
          id: 'hair-treatment',
          name: 'Hair Spa Treatment',
          description: 'Deep conditioning and nourishing hair treatment',
          price: 599,
          duration: '60 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Master Carpentry',
        experience: '12+ years',
        rating: 4.8,
        reviewCount: 490,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Professional furniture assembly service for all types of furniture including beds, wardrobes, tables, chairs, and shelving units. Our skilled carpenters handle complex assemblies with precision, ensuring stability and longevity. We bring all necessary tools and clean up after completion.',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1615873968403-89e068629265?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1618220179428-22790b461013?w=600&h=400&fit=crop'
      ],
      discount: 33,
      features: [
        'Expert furniture assembly',
        'Tool and equipment included',
        'Stability and safety check',
        'Precise alignment',
        'Hardware organization',
        'Post-assembly cleanup'
      ],
      includes: [
        'Experienced carpenter',
        'Complete tool kit',
        'Assembly instructions review',
        'Quality assurance',
        'Damage protection'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'wall-mounting',
          name: 'Wall Mounting',
          description: 'Mount furniture or shelves securely on walls',
          price: 299,
          duration: '30 min',
          popular: true
        },
        {
          id: 'furniture-repair',
          name: 'Minor Furniture Repair',
          description: 'Fix loose joints, hinges, or minor damages',
          price: 399,
          duration: '45 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Perfect Paint Services',
        experience: '9+ years',
        rating: 4.7,
        reviewCount: 340,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Transform your space with our professional wall painting service. Our experienced painters provide meticulous surface preparation, premium paint application, and clean finishing. We use high-quality, low-VOC paints in your choice of colors and finishes for a beautiful, long-lasting result.',
      images: [
        'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1604709177225-055f99402ea3?w=600&h=400&fit=crop'
      ],
      discount: 19,
      features: [
        'Surface preparation and cleaning',
        'Crack filling and smoothing',
        'Primer application',
        'Premium paint application',
        'Multiple coats for coverage',
        'Clean and smooth finish'
      ],
      includes: [
        'Professional painter',
        'Premium quality paints',
        'Painting tools and equipment',
        'Surface protection',
        'Post-painting cleanup'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'texture-painting',
          name: 'Texture Painting',
          description: 'Add decorative texture patterns to walls',
          price: 599,
          duration: '90 min',
          popular: true
        },
        {
          id: 'ceiling-painting',
          name: 'Ceiling Painting',
          description: 'Professional ceiling painting service',
          price: 799,
          duration: '120 min'
        }
      ]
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
      location: 'Himachal Pradesh',
      provider: {
        name: 'Nail Studio At Home',
        experience: '5+ years',
        rating: 4.8,
        reviewCount: 520,
        location: 'Himachal Pradesh',
        verified: true
      },
      longDescription: 'Pamper yourself with our comprehensive manicure and pedicure service at home. Our nail technicians provide professional nail care including shaping, cuticle care, exfoliation, massage, and polish application. Choose from regular or gel polish for long-lasting, beautiful nails.',
      images: [
        'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=600&h=400&fit=crop',
        'https://images.unsplash.com/photo-1487412912498-0447578fcca8?w=600&h=400&fit=crop'
      ],
      discount: 25,
      features: [
        'Nail shaping and filing',
        'Cuticle care and treatment',
        'Hand and foot exfoliation',
        'Relaxing massage',
        'Polish application',
        'Nail art options available'
      ],
      includes: [
        'Professional nail technician',
        'Quality nail care products',
        'Sanitized tools',
        'Wide range of polish colors',
        'Nail care advice'
      ],
      hasAddons: true,
      addons: [
        {
          id: 'gel-polish',
          name: 'Gel Polish Upgrade',
          description: 'Long-lasting gel polish instead of regular polish',
          price: 399,
          duration: '15 min',
          popular: true
        },
        {
          id: 'nail-art',
          name: 'Custom Nail Art',
          description: 'Creative nail art design on all fingers',
          price: 499,
          duration: '30 min'
        }
      ]
    }
  ];

  // Find the service by ID or default to first service
  const serviceData = useMemo(() => {
    const numId = parseInt(id || '1');
    return allServicesData.find(s => s.id === numId) || allServicesData[0];
  }, [id]);

  const service: Service = {
    id: serviceData.id.toString(),
    name: serviceData.name,
    category: serviceData.category,
    price: serviceData.price,
    originalPrice: serviceData.originalPrice,
    rating: serviceData.rating,
    reviewCount: serviceData.reviewCount,
    duration: serviceData.duration,
    location: serviceData.location,
    provider: serviceData.provider,
    longDescription: serviceData.longDescription,
    images: serviceData.images,
    discount: serviceData.discount,
    features: serviceData.features,
    includes: serviceData.includes,
    hasAddons: serviceData.hasAddons
  };

  const addons: ServiceAddon[] = serviceData.addons;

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
    return total;
  };

  const calculateDuration = () => {
    let totalMinutes = parseInt(service.duration);
    selectedAddons.forEach(addonId => {
      const addon = addons.find(a => a.id === addonId);
      if (addon?.duration) {
        totalMinutes += parseInt(addon.duration);
      }
    });
    return `${totalMinutes} min`;
  };

  const [showValidationToast, setShowValidationToast] = useState(false);

  const handleBooking = (type: 'book' | 'cart' | 'checkout') => {
    // Validate required fields
    if (!selectedDate || !selectedTime) {
      setToastType('error');
      setToastMessage('Please select both date and time for your appointment');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      return;
    }

    if (!user) {
      // Save booking details
      const bookingDetails: BookingDetails = {
        serviceId: id!,
        quantity,
        selectedDate,
        selectedTime,
        selectedAddons,
        totalAmount: calculateTotal()
      };
      sessionStorage.setItem('pendingBooking', JSON.stringify(bookingDetails));
      
      // Redirect to login with return path
      const returnPath = location.pathname;
      navigate('/login', { state: { returnPath } });
      return;
    }

    // Handle authenticated booking
    const selectedAddonItems = selectedAddons
      .map(id => addons.find(a => a.id === id))
      .filter((addon): addon is ServiceAddon => addon !== undefined);

    const cartItem = {
      id: service.id,
      name: service.name,
      price: service.price,
      originalPrice: service.originalPrice,
      image: service.images[0],
      quantity,
      date: selectedDate,
      time: selectedTime,
      duration: calculateDuration(),
      provider: service.provider.name,
      addons: selectedAddonItems.map(addon => ({
        id: addon.id,
        name: addon.name,
        price: addon.price,
        duration: addon.duration
      }))
    };

    if (type === 'cart') {
      // Add to cart using context
      addToCart(cartItem);
      
      // Show success message
      setToastType('success');
      setToastMessage('Service added to cart successfully!');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
      // Don't redirect, just stay on the page
    } else if (type === 'checkout' || type === 'book') {
      // Add to cart first
      addToCart(cartItem);
      
      // Redirect to cart page instead of checkout
      navigate('/cart');
    }
  };

  const handleProviderContact = () => {
    setToastType('error');
    setToastMessage('Service is not available now! Starting Soon');
    setShowToast(true);
    
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Toast Notification */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-4 right-4 z-50"
        >
          <div className={`flex items-center space-x-2 px-4 py-3 rounded-lg shadow-lg ${
            toastType === 'error' 
              ? 'bg-red-50 border-2 border-red-200' 
              : 'bg-green-50'
          }`}>
            {toastType === 'error' ? (
              <AlertCircle className="h-5 w-5 text-red-500" />
            ) : (
              <CheckCircle className="h-5 w-5 text-green-500" />
            )}
            <span className={`font-medium ${
              toastType === 'error' ? 'text-red-800' : 'text-green-800'
            }`}>{toastMessage}</span>
          </div>
        </motion.div>
      )}

      <div className="max-w-7xl mx-auto px-3 md:px-4 py-4 md:py-8">
        <div className="mb-4 md:mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-gray-900 text-sm md:text-base"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Services
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {/* Left Column */}
          <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl md:rounded-2xl shadow-sm overflow-hidden mb-4 md:mb-8">
              <img
                src={service.images[0]}
                alt={service.name}
                className="w-full h-48 sm:h-64 md:h-80 lg:h-96 object-cover"
              />
            </div>

            <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 md:mb-6 space-y-3 md:space-y-0">
                <div className="flex-1">
                  <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 md:mb-3">{service.name}</h1>
                  <div className="flex flex-wrap items-center gap-2 md:gap-3 lg:gap-4 text-xs md:text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Star className="h-3.5 w-3.5 md:h-4 md:w-4 text-yellow-400 fill-current" />
                      <span>{service.rating}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className="h-3.5 w-3.5 md:h-4 md:w-4" />
                      <span>{service.duration}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="h-3.5 w-3.5 md:h-4 md:w-4" />
                      <span className="truncate max-w-[150px] sm:max-w-none">{service.location}</span>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-start md:items-end bg-primary-50 md:bg-transparent p-3 md:p-0 rounded-lg md:rounded-none -mx-4 md:mx-0">
                  <div className="text-xl md:text-2xl lg:text-3xl font-bold text-primary-600">₹{service.price}</div>
                  {service.originalPrice && (
                    <div className="text-sm md:text-base lg:text-lg text-gray-400 line-through">₹{service.originalPrice}</div>
                  )}
                  {service.discount && (
                    <div className="text-xs md:text-sm text-green-600 font-semibold">{service.discount}% OFF</div>
                  )}
                </div>
              </div>

              <div className="border-b border-gray-200 mb-4 md:mb-6">
                <nav className="-mb-px flex space-x-4 md:space-x-8">
                  {[
                    { id: 'overview', name: 'Overview' },
                    { id: 'details', name: 'What\'s Included' }
                  ].map(tab => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`py-2 px-1 border-b-2 font-medium text-xs md:text-sm ${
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

              {activeTab === 'overview' && (
                <div className="space-y-4 md:space-y-6">
                  <p className="text-gray-700 leading-relaxed text-sm md:text-base">{service.longDescription}</p>
                  
                  <div>
                    <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">Key Features</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                      {service.features.map((feature, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-green-500 flex-shrink-0" />
                          <span className="text-gray-700 text-sm md:text-base">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 md:gap-4 pt-3 md:pt-4 border-t">
                    <div className="flex items-center space-x-1.5 md:space-x-2">
                      <Shield className="h-4 w-4 md:h-5 md:w-5 text-primary-500" />
                      <span className="text-xs md:text-sm text-gray-600">100% Guaranteed</span>
                    </div>
                    <div className="flex items-center space-x-1.5 md:space-x-2">
                      <Award className="h-4 w-4 md:h-5 md:w-5 text-purple-500" />
                      <span className="text-xs md:text-sm text-gray-600">Certified Pro</span>
                    </div>
                    <div className="flex items-center space-x-1.5 md:space-x-2">
                      <Users className="h-4 w-4 md:h-5 md:w-5 text-green-500" />
                      <span className="text-xs md:text-sm text-gray-600">500+ Happy Customers</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div>
                  <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-3 md:mb-4">What's Included</h3>
                  <div className="space-y-2 md:space-y-3">
                    {service.includes.map((item, index) => (
                      <div key={index} className="flex items-center space-x-2 md:space-x-3">
                        <CheckCircle className="h-4 w-4 md:h-5 md:w-5 text-green-500 flex-shrink-0" />
                        <span className="text-gray-700 text-sm md:text-base">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {service.hasAddons && (
              <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 lg:p-8">
                <div className="flex items-center space-x-2 mb-4 md:mb-6">
                  <Package className="h-5 w-5 md:h-6 md:w-6 text-primary-600" />
                  <h2 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900">Available Add-ons</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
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
          </div>

          {/* Right Column */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl md:rounded-2xl shadow-sm p-4 md:p-6 lg:p-8 lg:sticky lg:top-8">
              <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6">Book This Service</h2>
              
              {!user ? (
                <div className="text-center py-4 md:py-6">
                  <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-2 md:mb-3">Please Login First</h3>
                  <p className="text-sm md:text-base text-gray-600 mb-3 md:mb-4">You need to be logged in to book this service</p>
                  <Link
                    to="/login"
                    state={{ returnPath: location.pathname }}
                    className="inline-block bg-primary-600 text-white px-5 py-2 md:px-6 md:py-2.5 rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base"
                  >
                    Login / Sign Up
                  </Link>
                </div>
              ) : (
                <>
                {/* Number of People */}
                <div className="mb-4 md:mb-6">
                  <label className="block text-sm md:text-base font-semibold text-primary-700 mb-2 md:mb-3">
                    Number of People
                  </label>
                <div className="flex items-center space-x-3 md:space-x-4">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 border border-gray-300 rounded-lg hover:border-primary-300"
                  >
                    <Minus className="h-3.5 w-3.5 md:h-4 md:w-4" />
                  </button>
                  <span className="text-base md:text-lg font-semibold px-3 md:px-4">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 border border-gray-300 rounded-lg hover:border-primary-300"
                  >
                    <Plus className="h-3.5 w-3.5 md:h-4 md:w-4" />
                  </button>
                </div>
              </div>

              {/* Date Selection */}
              <div className="mb-4 md:mb-6">
                <label className="block text-sm md:text-base font-semibold text-primary-700 mb-2 md:mb-3">
                  Select Date *
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    required
                    className="w-full px-3 py-3 md:px-4 md:py-3.5 pr-3 md:pr-4 border-2 border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-900 bg-white cursor-pointer text-sm md:text-base font-semibold"
                    style={{
                      colorScheme: 'light'
                    }}
                  />
                </div>
                {!selectedDate && (
                  <p className="text-xs text-gray-500 mt-1">Please select your preferred service date</p>
                )}
              </div>

              {/* Time Selection */}
              <div className="mb-4 md:mb-6">
                <label className="block text-sm md:text-base font-semibold text-primary-700 mb-2 md:mb-3">
                  Select Time *
                </label>
                <div className="relative">
                  <select
                    value={selectedTime}
                    onChange={(e) => setSelectedTime(e.target.value)}
                    required
                    className="w-full px-3 py-3 md:px-4 md:py-3.5 border-2 border-primary-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-gray-900 bg-white appearance-none cursor-pointer text-base md:text-lg font-medium"
                  >
                    <option value="">Choose a time</option>
                    <option value="09:00">9:00 AM</option>
                    <option value="10:00">10:00 AM</option>
                    <option value="11:00">11:00 AM</option>
                    <option value="14:00">2:00 PM</option>
                    <option value="15:00">3:00 PM</option>
                    <option value="16:00">4:00 PM</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-primary-600">
                    <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              </div>
              </>
              )}

              {user && (
              <>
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
                <button 
                  onClick={() => handleBooking('checkout')}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg hover:bg-primary-700 transition-colors font-semibold"
                >
                  Buy Now
                </button>
                <button 
                  onClick={() => handleBooking('cart')}
                  className="w-full bg-white text-primary-600 border-2 border-primary-600 py-3 rounded-lg hover:bg-primary-50 transition-colors font-semibold"
                >
                  Add to Cart
                </button>
              </div>
              </>
              )}

              {/* Contact Options */}
              <div className="mt-6 pt-6 border-t">
                <h4 className="font-semibold text-gray-900 mb-3">Need Help?</h4>
                <div className="space-y-2">
                  <button 
                    onClick={handleProviderContact}
                    className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
                  >
                    <Phone className="h-5 w-5 text-gray-400" />
                    <span className="text-sm">Call Provider</span>
                  </button>
                  <button 
                    onClick={handleProviderContact}
                    className="w-full flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:border-red-300 hover:bg-red-50 transition-colors"
                  >
                    <MessageSquare className="h-5 w-5 text-gray-400" />
                    <span className="text-sm">Chat with Provider</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="bg-white rounded-xl shadow-sm p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Customer Reviews</h2>
            <ReviewsList serviceId={service.id} limit={10} />
          </div>
        </div>
      </div>
    </div>
  );
}
