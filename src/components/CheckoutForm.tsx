import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin, User, Phone, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface CheckoutFormProps {
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  bookingDate: string;
  bookingTime: string;
}

interface ValidationErrors {
  [key: string]: string;
}

export default function CheckoutForm({ onSubmit, isLoading = false }: CheckoutFormProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentBooking, setCurrentBooking] = useState<any>(null);

  const [formData, setFormData] = useState<FormData>({
    fullName: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    bookingDate: '',
    bookingTime: ''
  });

  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [errors, setErrors] = useState<ValidationErrors>({});

  useEffect(() => {
    // Get booking details from localStorage
    const booking = localStorage.getItem('currentBooking');
    if (booking) {
      const parsedBooking = JSON.parse(booking);
      setCurrentBooking(parsedBooking);
      setFormData(prev => ({
        ...prev,
        bookingDate: parsedBooking.bookingDate,
        bookingTime: parsedBooking.bookingTime
      }));
    } else {
      navigate('/services');
    }
  }, [navigate]);

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'fullName':
        return value.trim().length < 2 ? 'Name must be at least 2 characters' : '';
      case 'email':
        return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Invalid email address' : '';
      case 'phone':
        return !/^[0-9]{10}$/.test(value) ? 'Phone number must be 10 digits' : '';
      case 'address':
        return value.trim().length < 5 ? 'Please enter a valid address' : '';
      case 'city':
        return value.trim().length < 2 ? 'Please enter a valid city' : '';
      case 'state':
        return value.trim().length < 2 ? 'Please enter a valid state' : '';
      case 'pincode':
        return !/^[0-9]{6}$/.test(value) ? 'Pincode must be 6 digits' : '';
      default:
        return '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const isFormValid = () => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key as keyof FormData]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allTouched = Object.keys(formData).reduce((acc, key) => ({
      ...acc,
      [key]: true
    }), {});
    setTouched(allTouched);

    if (isFormValid()) {
      onSubmit({ ...formData, ...currentBooking });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personal Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Personal Information</h3>
          
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <User className="h-4 w-4 mr-2" />
              Full Name
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your full name"
              className={`w-full px-4 py-2 border rounded-lg transition-all ${
                errors.fullName && touched.fullName ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.fullName && touched.fullName && (
              <p className="text-red-500 text-sm">{errors.fullName}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <Mail className="h-4 w-4 mr-2" />
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your email"
              className={`w-full px-4 py-2 border rounded-lg transition-all ${
                errors.email && touched.email ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.email && touched.email && (
              <p className="text-red-500 text-sm">{errors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <Phone className="h-4 w-4 mr-2" />
              Phone Number
            </label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter 10-digit number"
              className={`w-full px-4 py-2 border rounded-lg transition-all ${
                errors.phone && touched.phone ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.phone && touched.phone && (
              <p className="text-red-500 text-sm">{errors.phone}</p>
            )}
          </div>
        </div>

        {/* Service Address */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Service Address</h3>
          
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <MapPin className="h-4 w-4 mr-2" />
              Address
            </label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your address"
              className={`w-full px-4 py-2 border rounded-lg transition-all ${
                errors.address && touched.address ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.address && touched.address && (
              <p className="text-red-500 text-sm">{errors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">City</label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter city"
                className={`w-full px-4 py-2 border rounded-lg transition-all ${
                  errors.city && touched.city ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.city && touched.city && (
                <p className="text-red-500 text-sm">{errors.city}</p>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">State</label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter state"
                className={`w-full px-4 py-2 border rounded-lg transition-all ${
                  errors.state && touched.state ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.state && touched.state && (
                <p className="text-red-500 text-sm">{errors.state}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">Pincode</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter 6-digit pincode"
              className={`w-full px-4 py-2 border rounded-lg transition-all ${
                errors.pincode && touched.pincode ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.pincode && touched.pincode && (
              <p className="text-red-500 text-sm">{errors.pincode}</p>
            )}
          </div>
        </div>
      </div>

      {/* Booking Schedule */}
      <div className="bg-gray-50 p-4 rounded-lg space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Booking Schedule</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <CalendarDays className="h-4 w-4 mr-2" />
              Date
            </label>
            <input
              type="date"
              value={formData.bookingDate}
              onChange={(e) => setFormData(prev => ({ ...prev, bookingDate: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center text-sm font-medium text-gray-700">
              <Clock className="h-4 w-4 mr-2" />
              Time
            </label>
            <input
              type="time"
              value={formData.bookingTime}
              onChange={(e) => setFormData(prev => ({ ...prev, bookingTime: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || Object.keys(errors).length > 0}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {isLoading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
            Processing...
          </>
        ) : (
          'Continue to Payment'
        )}
      </button>
    </form>
  );
}
