# PhonePe Payment Gateway - Network Error Fix

## Problem
When clicking "Proceed to PhonePe Payment", you're getting a **network error** because:
1. **CORS Restriction**: PhonePe API cannot be called directly from browser due to Cross-Origin Resource Sharing restrictions
2. **Security Requirement**: PhonePe requires all API calls to come from a backend server, not from client-side JavaScript

## Current Testing Solution

For testing purposes, I've implemented a **simulated PhonePe payment flow**:

### What Happens Now:
1. ✅ User clicks "Proceed to PhonePe Payment"
2. ✅ System simulates the PhonePe API call (no actual network request)
3. ✅ User is redirected to a test payment page (`/phonepe-payment`)
4. ✅ Test page simulates payment processing (2 seconds)
5. ✅ 90% success rate simulation
6. ✅ Redirects back with payment status
7. ✅ Order is created in Firebase if successful

### Test URLs:
- **Test Payment Page**: `https://your-domain.com/phonepe-payment`
- **Order Confirmation**: `https://your-domain.com/order-confirmation`

## Production Implementation Required

To use **real PhonePe payments** in production, you need:

### 1. Backend API Server
Create a backend service (Node.js, Python, PHP, etc.) with these endpoints:

#### Endpoint 1: Initiate Payment
```
POST /api/phonepe/initiate
Body: {
  orderId: string,
  amount: number,
  customerName: string,
  customerEmail: string,
  customerPhone: string
}
```

**Backend Code Example (Node.js):**
```javascript
const crypto = require('crypto');
const axios = require('axios');

app.post('/api/phonepe/initiate', async (req, res) => {
  const { orderId, amount, customerName, customerEmail, customerPhone } = req.body;
  
  const merchantTransactionId = `RAPS_${orderId}_${Date.now()}`;
  const amountInPaise = Math.round(amount * 100);
  
  const payload = {
    merchantId: process.env.PHONEPE_MERCHANT_ID,
    merchantTransactionId: merchantTransactionId,
    merchantUserId: `USER_${Date.now()}`,
    amount: amountInPaise,
    redirectUrl: `${process.env.FRONTEND_URL}/order-confirmation?orderId=${orderId}&txnId=${merchantTransactionId}`,
    redirectMode: 'POST',
    callbackUrl: `${process.env.BACKEND_URL}/api/phonepe/callback`,
    mobileNumber: customerPhone,
    paymentInstrument: {
      type: 'PAY_PAGE'
    }
  };
  
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString('base64');
  const string = base64Payload + '/pg/v1/pay' + process.env.PHONEPE_SALT_KEY;
  const sha256 = crypto.createHash('sha256').update(string).digest('hex');
  const checksum = sha256 + '###' + process.env.PHONEPE_SALT_INDEX;
  
  try {
    const response = await axios.post(
      'https://api.phonepe.com/apis/hermes/pg/v1/pay',
      { request: base64Payload },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});
```

#### Endpoint 2: Payment Callback
```
POST /api/phonepe/callback
Body: PhonePe callback data (encrypted)
```

**Backend Code Example:**
```javascript
app.post('/api/phonepe/callback', async (req, res) => {
  const { response } = req.body;
  
  // Verify checksum
  const string = response + process.env.PHONEPE_SALT_KEY;
  const sha256 = crypto.createHash('sha256').update(string).digest('hex');
  const calculatedChecksum = sha256 + '###' + process.env.PHONEPE_SALT_INDEX;
  
  if (req.headers['x-verify'] !== calculatedChecksum) {
    return res.status(400).json({ success: false, message: 'Invalid checksum' });
  }
  
  // Decode response
  const decodedResponse = JSON.parse(Buffer.from(response, 'base64').toString());
  
  // Update order status in your database
  if (decodedResponse.code === 'PAYMENT_SUCCESS') {
    // Update order status to 'paid'
    // Send confirmation email
    // Clear cart
  }
  
  res.json({ success: true });
});
```

### 2. Update Frontend Code

Once backend is ready, uncomment the production code in `src/utils/phonepeService.ts`:

```typescript
// Replace the simulated response with:
const response = await fetch('/api/phonepe/initiate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    orderId: request.orderId,
    amount: request.amount,
    customerName: request.customerName,
    customerEmail: request.customerEmail,
    customerPhone: request.customerPhone
  })
});
```

### 3. Environment Variables

Create `.env` file in backend:
```env
PHONEPE_MERCHANT_ID=RAPSAONLINE
PHONEPE_SALT_KEY=ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3
PHONEPE_SALT_INDEX=1
FRONTEND_URL=https://your-domain.com
BACKEND_URL=https://api.your-domain.com
```

### 4. Update phonepe.config.ts

Change REDIRECT_URL back to production:
```typescript
REDIRECT_URL: 'https://your-domain.com/order-confirmation',
```

## Testing Current Setup

### How to Test Now:
1. ✅ Add Hydration Facial (₹10) to cart
2. ✅ Add addons (₹5 each) if desired
3. ✅ Go to checkout
4. ✅ Fill in details (all steps)
5. ✅ Select **PhonePe** payment method
6. ✅ Click "Proceed to PhonePe Payment"
7. ✅ You'll be redirected to test payment page
8. ✅ Wait 2 seconds for simulated processing
9. ✅ 90% chance of success (10% failure for testing)
10. ✅ Check order in "My Account" → "Orders"

### What You'll See:
- ⏳ "Processing Payment" spinner
- ✅ "Payment Successful!" (or ❌ "Payment Failed")
- 🔄 Auto-redirect to order confirmation

### Console Logs:
Open browser console (F12) to see:
- ⚠️ Warning about CORS and testing mode
- 📝 Payment request details
- ✅ Simulated response
- 💾 Transaction stored in localStorage

## Cash on Delivery (COD)

**COD works perfectly** and requires no backend setup:
1. Select "Cash" payment method
2. Click "Place Order"
3. Order is created immediately
4. Customer pays when service is delivered

## Next Steps

### For Production:
1. ⬜ Set up backend server (Node.js/Express recommended)
2. ⬜ Implement `/api/phonepe/initiate` endpoint
3. ⬜ Implement `/api/phonepe/callback` endpoint
4. ⬜ Update frontend to call backend API
5. ⬜ Test with PhonePe sandbox environment
6. ⬜ Go live with production credentials

### For Now (Testing):
- ✅ Use the simulated flow
- ✅ Test with COD for real orders
- ✅ Verify order creation in Firebase
- ✅ Check email notifications

## Files Modified

1. ✅ `src/utils/phonepeService.ts` - Added simulation mode
2. ✅ `src/pages/PhonePeTestPage.tsx` - Created test payment page
3. ✅ `src/config/phonepe.config.ts` - Updated redirect URL
4. ✅ `src/App.tsx` - Added test page route

## Support

If you need help setting up the backend:
1. Let me know which backend technology you prefer (Node.js, Python, PHP, etc.)
2. I can provide complete backend code
3. I can help deploy to Heroku, Vercel, or AWS

For now, **use COD for real orders** and **PhonePe simulation for testing the flow**.
