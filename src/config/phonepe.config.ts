// PhonePe Payment Gateway Configuration
// SECURITY: Use environment variables - DO NOT commit credentials to GitHub

export const PHONEPE_CONFIG = {
  // Production Credentials - loaded from environment variables
  MERCHANT_ID: import.meta.env.VITE_PHONEPE_MERCHANT_ID || 'RAPSAONLINE',
  SALT_INDEX: import.meta.env.VITE_PHONEPE_SALT_INDEX || '1',
  SALT_KEY: import.meta.env.VITE_PHONEPE_SALT_KEY || 'ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3', // Fallback for development only
  
  // API Endpoints
  API_URL: import.meta.env.VITE_PHONEPE_API_URL || 'https://api.phonepe.com/apis/hermes',
  
  // Callback URLs (Update with your actual domain)
  CALLBACK_URL: import.meta.env.VITE_PHONEPE_CALLBACK_URL || 'https://www.rapsapp.in/api/phonepe/callback',
  REDIRECT_URL: import.meta.env.VITE_PHONEPE_REDIRECT_URL || 'https://www.rapsapp.in/order-confirmation',
  
  // Payment Configuration
  MERCHANT_USER_ID: 'RAPSAPP_USER',
  
  // Environment
  ENVIRONMENT: import.meta.env.VITE_PHONEPE_ENVIRONMENT || 'PRODUCTION'
};

// ⚠️ IMPORTANT: 
// 1. Replace SALT_KEY with actual value from RAPSAONLINE_1.json
// 2. Update CALLBACK_URL with your backend API endpoint
// 3. Add this file to .gitignore
