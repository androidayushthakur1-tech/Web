# PhonePe Integration - Installation & Setup

## ✅ Your Credentials Configured:
- Merchant ID: RAPSAONLINE
- Salt Key: ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3
- Salt Index: 1
- Environment: PRODUCTION

## 📦 Step 1: Install Required Package

Open a NEW terminal (don't stop the dev server) and run:

```bash
npm install crypto-js
```

OR if using yarn:
```bash
yarn add crypto-js
```

## 🔧 Step 2: Add .gitignore Entry

Add this line to your `.gitignore` file to protect your credentials:

```
src/config/phonepe.config.ts
```

## ⚙️ Step 3: PhonePe Integration Status

✅ Configuration file created: `/src/config/phonepe.config.ts`
✅ Payment service created: `/src/utils/phonepeService.ts`
⏳ Pending: Update CheckoutPage to add PhonePe option
⏳ Pending: Install crypto-js package

## 🚀 Next Steps After Installing crypto-js:

1. I'll add PhonePe as a payment option in Step 3 of checkout
2. Update payment method type to include 'phonepe'
3. Integrate PhonePe payment initiation
4. Handle payment redirects and callbacks
5. Update order confirmation flow

## 📝 Important Notes:

### Backend Required:
PhonePe requires a backend API for:
- Callback URL handling
- Payment verification
- Order status updates

**Callback URL**: You need to set up an API endpoint at:
```
https://www.rapsapp.in/api/phonepe/callback
```

### Alternative (Frontend Only):
For testing/MVP, PhonePe will redirect back to your frontend after payment, and you can verify payment status from the frontend.

## 🧪 Testing:

Once integration is complete, you can test with:
- **Test UPI**: success@phonepe (for successful payment)
- **Test UPI**: failure@phonepe (for failed payment)
- Use real UPI for production testing

---

**Action Required**: Please run `npm install crypto-js` in a new terminal, then let me know when done!
