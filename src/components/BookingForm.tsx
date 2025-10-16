import React from 'react';
import { Calendar, Clock, Users, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface BookingFormProps {
  onQuantityChange: (quantity: number) => void;
  onDateChange: (date: string) => void;
  onTimeChange: (time: string) => void;
  quantity: number;
  selectedDate: string;
  selectedTime: string;
  error?: string;
}
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, MapPin, User, Phone, MessageSquare } from 'lucide-react';

interface BookingFormProps {
  serviceId: string;
  serviceName: string;
  price: number;
}

export default function BookingForm({ serviceId, serviceName, price }: BookingFormProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    address: '',
    name: user?.displayName || '',
    phone: '',
    instructions: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      // This would be replaced with actual API call to create booking
      // Simulating API call with setTimeout
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock successful booking
      console.log('Booking created:', {
        userId: user.uid,
        serviceId,
        serviceName,
        price,
        ...formData
      });
      
      // Navigate to my orders in account page
      navigate('/account?tab=orders');
    } catch (error) {
      console.error('Error creating booking:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-white rounded-lg shadow-md p-6 space-y-6"
    >
      <h3 className="text-xl font-semibold text-gray-900">Book Service</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Date and Time Selection */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <span className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4" />
              Preferred Date
            </span>
          </label>
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            min={new Date().toISOString().split('T')[0]}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <span className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Preferred Time
            </span>
          </label>
          <input
            type="time"
            name="time"
            value={formData.time}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        {/* Contact Information */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <span className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Full Name
            </span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            <span className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number
            </span>
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            required
            pattern="[0-9]{10}"
            placeholder="Enter 10 digit number"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Address */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Service Address
          </span>
        </label>
        <input
          type="text"
          name="address"
          value={formData.address}
          onChange={handleChange}
          required
          placeholder="Enter complete address"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
      </div>

      {/* Special Instructions */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700">
          <span className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Special Instructions (Optional)
          </span>
        </label>
        <textarea
          name="instructions"
          value={formData.instructions}
          onChange={handleChange}
          rows={3}
          placeholder="Any specific requirements or instructions..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
        />
      </div>

      {/* Price Summary */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="flex justify-between items-center">
          <span className="text-gray-700">Service Price</span>
          <span className="text-lg font-semibold text-gray-900">₹{price}</span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-primary-600 text-white py-3 rounded-lg font-medium hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
      >
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
            Processing...
          </>
        ) : (
          'Confirm Booking'
        )}
      </button>
    </motion.form>
  );
}
