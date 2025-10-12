// Form validation utilities for better user experience
export interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export class FormValidator {
  private rules: Record<string, ValidationRule>;

  constructor(rules: Record<string, ValidationRule>) {
    this.rules = rules;
  }

  validate(data: Record<string, string>): ValidationResult {
    const errors: Record<string, string> = {};

    for (const [field, rule] of Object.entries(this.rules)) {
      const value = data[field] || '';
      const error = this.validateField(field, value, rule);
      
      if (error) {
        errors[field] = error;
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }

  validateField(fieldName: string, value: string, rule: ValidationRule): string | null {
    // Required validation
    if (rule.required && !value.trim()) {
      return `${this.formatFieldName(fieldName)} is required`;
    }

    // Skip other validations if field is empty and not required
    if (!value.trim() && !rule.required) {
      return null;
    }

    // Minimum length validation
    if (rule.minLength && value.length < rule.minLength) {
      return `${this.formatFieldName(fieldName)} must be at least ${rule.minLength} characters`;
    }

    // Maximum length validation
    if (rule.maxLength && value.length > rule.maxLength) {
      return `${this.formatFieldName(fieldName)} must not exceed ${rule.maxLength} characters`;
    }

    // Pattern validation
    if (rule.pattern && !rule.pattern.test(value)) {
      return this.getPatternErrorMessage(fieldName, rule.pattern);
    }

    // Custom validation
    if (rule.custom) {
      return rule.custom(value);
    }

    return null;
  }

  private formatFieldName(fieldName: string): string {
    return fieldName
      .split(/(?=[A-Z])/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  private getPatternErrorMessage(fieldName: string, pattern: RegExp): string {
    const commonPatterns = {
      '/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/': 'Please enter a valid email address',
      '/^[\\+]?[1-9]?[0-9]{7,12}$/': 'Please enter a valid phone number',
      '/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)[a-zA-Z\\d@$!%*?&]{8,}$/': 'Password must contain at least 8 characters, including uppercase, lowercase, and number'
    };

    const patternString = pattern.toString();
    return commonPatterns[patternString as keyof typeof commonPatterns] || 
           `Please enter a valid ${this.formatFieldName(fieldName)}`;
  }
}

// Common validation rules
export const commonValidationRules = {
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  phone: {
    required: true,
    pattern: /^[\+]?[1-9]?[0-9]{7,12}$/
  },
  name: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/
  },
  password: {
    required: true,
    minLength: 8,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/
  },
  message: {
    required: true,
    minLength: 10,
    maxLength: 500
  }
};

// Debounce utility for form inputs
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: number;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Format phone number for display
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  
  return phone;
}

// Sanitize input to prevent XSS
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .trim();
}
