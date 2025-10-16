import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ErrorMessageProps {
  message: string;
  className?: string;
}

export default function ErrorMessage({ message, className = '' }: ErrorMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2 ${className}`}
    >
      <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />
      <p className="text-red-600 text-sm">{message}</p>
    </motion.div>
  );
}
