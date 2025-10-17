// PhonePe Payment Gateway Configuration
// DO NOT COMMIT THIS FILE TO GITHUB - Add to .gitignore

export const PHONEPE_CONFIG = {
  // Production Credentials
  MERCHANT_ID: 'RAPSAONLINE',
  SALT_INDEX: '1', // Production API Key Index
  SALT_KEY: 'ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3', // Production salt key
  
  // API Endpoints
  API_URL: 'https://api.phonepe.com/apis/hermes',
  
  // Callback URLs (Update with your actual domain)
  CALLBACK_URL: 'https://www.rapsapp.in/api/phonepe/callback',
  // PhonePe redirects user back to this URL after payment
  // Note: PhonePe will add ?txnId=xxx to this URL
  REDIRECT_URL: 'https://www.rapsapp.in/order-confirmation',
  
  // Payment Configuration
  MERCHANT_USER_ID: 'RAPSAPP_USER',
  
  // Environment
  ENVIRONMENT: 'PRODUCTION'
};

// ⚠️ IMPORTANT: 
// 1. Replace SALT_KEY with actual value from RAPSAONLINE_1.json
// 2. Update CALLBACK_URL with your backend API endpoint
// 3. Add this file to .gitignore
