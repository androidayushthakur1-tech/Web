# PhonePe Payment Gateway Integration Guide

## 📋 What You Need From PhonePe

To integrate PhonePe Payment Gateway, you need to get the following credentials from PhonePe:

### 1. **Sign Up for PhonePe Business Account**
- Visit: https://business.phonepe.com/
- Sign up as a merchant
- Complete KYC verification (Business documents required)

### 2. **Get API Credentials**

Once your account is approved, you'll receive:

#### **For UAT/Testing Environment:**
```
Merchant ID: PGTESTPAYUAT (or similar)
Salt Key: 099eb0cd-02cf-4e2a-8aca-3e6c6aff0399 (sample)
Salt Index: 1
API Endpoint: https://api-preprod.phonepe.com/apis/pg-sandbox
```

#### **For Production Environment:**
```
Merchant ID: Your unique merchant ID
Salt Key: Your unique salt key
Salt Index: Usually 1
API Endpoint: https://api.phonepe.com/apis/hermes
```

### 3. **Callback URL Configuration**
You need to provide PhonePe with:
- **Callback URL**: Where PhonePe will send payment status
  - Example: `https://yourdomain.com/api/phonepe/callback`
- **Redirect URL**: Where user returns after payment
  - Example: `https://yourdomain.com/order-confirmation/{orderId}`

### 4. **Required Information From You:**

Please provide me with:

1. ✅ **Merchant ID** (e.g., `M123ABC456DEF`)
2. ✅ **Salt Key** (e.g., `a1b2c3d4-e5f6-1234-5678-abcdefghijkl`)
3. ✅ **Salt Index** (usually `1`)
4. ✅ **Environment** (`UAT` for testing or `PRODUCTION`)
5. ✅ **Website Domain** (e.g., `www.rapsapp.in`)

---

## 🚀 How PhonePe Integration Will Work

### Flow:
1. User selects "PhonePe" payment method in Step 3
2. User clicks "Place Order"
3. Backend creates PhonePe payment request
4. User redirected to PhonePe payment page
5. User completes payment (UPI/Card/Wallet)
6. PhonePe redirects back to success/failure page
7. Backend verifies payment status
8. Order confirmed and emails sent

### Payment Methods Supported by PhonePe:
- ✅ UPI (Google Pay, PhonePe, Paytm, BHIM, etc.)
- ✅ Credit/Debit Cards
- ✅ Net Banking
- ✅ PhonePe Wallet

---

## 📝 Implementation Options

### **Option 1: Backend Integration (Recommended)**
- Requires Node.js/Python backend
- More secure (Salt key not exposed)
- Better for production

### **Option 2: Frontend Only (Current Setup)**
- Works with current React setup
- Uses PhonePe's Web SDK
- Good for testing/MVP

---

## 🔐 Security Notes

⚠️ **IMPORTANT**: 
- Never expose Salt Key in frontend code
- Use environment variables
- Implement backend API for payment processing
- Verify all callbacks from PhonePe

---

## 📞 Next Steps

Once you provide the credentials, I will:

1. ✅ Add PhonePe as a payment option in Step 3
2. ✅ Create PhonePe payment service
3. ✅ Implement payment initiation
4. ✅ Add callback handling
5. ✅ Update order flow with payment status
6. ✅ Add payment verification

---

## 🧪 Testing

PhonePe provides test cards and UPI IDs:
- Test UPI: `success@upi` (for successful payment)
- Test UPI: `failure@upi` (for failed payment)
- Test Card: 4242 4242 4242 4242

---

## 📚 Documentation Links

- PhonePe Developer Docs: https://developer.phonepe.com/
- PhonePe Merchant Integration: https://developer.phonepe.com/v1/docs/payment-gateway
- API Reference: https://developer.phonepe.com/v1/reference/pay-api-1

---

## ❓ Alternative: Use Test Credentials First

If you don't have PhonePe credentials yet, I can:
1. Set up with PhonePe Sandbox/Test credentials
2. You can test the full flow
3. Later replace with your production credentials

**Test Credentials Available:**
```
Merchant ID: PGTESTPAYUAT
Salt Key: 099eb0cd-02cf-4e2a-8aca-3e6c6aff0399
Salt Index: 1
Environment: UAT
```

Should I proceed with test credentials for now? (Y/N)
