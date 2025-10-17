# 🎯 RAPS App - Features Quick Reference

## 📦 Order Management Features

### 🔄 Rebook Button
**Location**: Account Page → My Orders  
**How it works**:
1. Click "Rebook" on any order
2. All items automatically added to cart
3. Navigates to /cart
4. User can modify and checkout

**Code**: `src/pages/AccountPage.tsx` - `handleRebook()`

---

### 📄 Download Invoice
**Location**: Account Page → My Orders  
**How it works**:
1. Click "Download Invoice"
2. PDF generated with:
   - Company header
   - Order details
   - Itemized services
   - Tax breakdown
3. Auto-downloads to device

**Code**: `src/utils/invoiceGenerator.ts` - `generateInvoicePDF()`

---

### 📤 Share Order
**Location**: Account Page → My Orders  
**How it works**:
1. Click "Share" button
2. On mobile: Native share dialog
3. On desktop: Copies to clipboard
4. Shares: Order ID, Date, Items, Amount

**Code**: `src/utils/invoiceGenerator.ts` - `shareOrderDetails()`

---

## ⭐ Review System

### ✍️ Write Review
**Location**: Order Confirmation Page (completed orders only)  
**Features**:
- ⭐ 1-5 star rating (required)
- 💬 Text comment (10-1000 chars)
- 📸 Upload up to 5 photos
- ✅ Automatic verified purchase badge

**Code**: `src/components/ReviewSystem.tsx` - `ReviewForm`

---

### 📊 View Reviews
**Location**: Service Detail Pages  
**Features**:
- Average rating display
- 5-star breakdown chart
- Individual reviews with:
  - Star ratings
  - User name
  - Verified purchase badge
  - Photos
  - Date
  - Helpful votes

**Code**: `src/components/ReviewSystem.tsx` - `ReviewsList`

---

### 👍 Vote on Reviews
**Location**: Service Detail Pages → Each Review  
**How it works**:
1. Click "Yes" (helpful) or "No" (not helpful)
2. Vote saved to Firestore
3. Counts updated in real-time
4. One vote per user per review

**Code**: `ReviewsList` - `handleVote()`

---

## 🔔 Push Notifications

### 🔧 Setup Required
1. Get VAPID key from Firebase Console
2. Add to `.env`: `VITE_FIREBASE_VAPID_KEY=...`
3. Request permission on login

### 📱 How it Works
1. User grants notification permission
2. FCM token saved to Firestore
3. Service worker handles background notifications
4. Clicking notification → navigates to order

**Files**:
- `src/utils/fcmService.ts` - FCM logic
- `public/firebase-messaging-sw.js` - Service worker

---

## 🔐 Security & Rate Limiting

### ⏱️ Order Rate Limit
- **Limit**: 10 orders per hour per user
- **Implementation**: Firestore metadata collection
- **Reset**: Automatic hourly

### ✅ Validation Rules
- **Email**: Regex pattern validation
- **Phone**: Indian format (+91, 10 digits)
- **Orders**: 1-20 items, valid payment
- **Reviews**: Verified purchase required

**File**: `firestore.rules`

---

## 📊 Database Collections

### New Collections Created

```
/reviews/{reviewId}
├── userId, userName, serviceId, orderId
├── rating (1-5), comment, photos[]
├── helpfulCount, notHelpfulCount
├── verifiedPurchase, createdAt
└── /votes/{userId}
    └── type: 'helpful' | 'notHelpful'

/fcmTokens/{tokenId}
├── userId, token
├── deviceInfo
└── createdAt

/users/{userId}/metadata/orderCount
├── count
└── lastReset

/notifications/{notificationId}
├── userId, type, title, message
├── orderId, read
└── createdAt
```

---

## 🎨 UI Components

### ReviewForm Props
```typescript
{
  orderId: string;      // Required
  serviceId: string;    // Required
  serviceName: string;  // Required
  onSuccess?: () => void;
  onCancel?: () => void;
}
```

### ReviewsList Props
```typescript
{
  serviceId: string;    // Required
  limit?: number;       // Default: 10
}
```

---

## 🚀 Deployment Commands

```bash
# Deploy Firestore rules
firebase deploy --only firestore:rules

# Deploy Storage rules
firebase deploy --only storage

# Build and deploy app
npm run build
firebase deploy --only hosting

# Deploy everything
firebase deploy
```

---

## 🧪 Testing URLs

After deployment, test:

1. **Reviews**: `/services/:id` → Scroll to reviews
2. **Write Review**: `/order-confirmation/:id` → Click "Write a Review"
3. **Rebook/Invoice/Share**: `/account` → My Orders tab
4. **FCM**: Enable notifications → Send test from console

---

## 📱 Mobile Features

All features fully responsive:
- ✅ Touch-optimized star ratings
- ✅ Photo upload from camera/gallery
- ✅ Native mobile sharing
- ✅ Responsive invoice layout
- ✅ Mobile-friendly notification handling

---

## 🎯 User Flow Examples

### Flow 1: Complete Order → Review
1. Customer completes order
2. Order status → "completed"
3. Navigate to Order Confirmation
4. "Write a Review" button appears
5. Fill form → Upload photos → Submit
6. Review appears on service page

### Flow 2: Browse → Review Decision
1. Customer views service
2. Scrolls to "Customer Reviews"
3. Sees rating breakdown
4. Reads reviews with photos
5. Votes helpful/not helpful
6. Makes informed booking decision

### Flow 3: Repeat Order
1. Customer in Account → My Orders
2. Finds previous order
3. Clicks "Rebook"
4. Items added to cart
5. Modify if needed → Checkout

---

## 💡 Pro Tips

1. **Photo Upload**: Compress images client-side before upload (future enhancement)
2. **FCM Debugging**: Check DevTools → Application → Service Workers
3. **Rate Limiting**: Test with multiple rapid orders
4. **Invoice**: Customizable template in `invoiceGenerator.ts`
5. **Reviews**: Consider pagination for 100+ reviews

---

## 🔧 Customization Points

### Invoice Template
File: `src/utils/invoiceGenerator.ts`
- Change logo/header
- Modify colors
- Add custom fields
- Change formatting

### Review Display
File: `src/components/ReviewSystem.tsx`
- Adjust limit (default 10)
- Change sorting (currently by date)
- Customize star colors
- Modify rating breakdown

### Notification Messages
File: `public/firebase-messaging-sw.js`
- Customize notification title/body
- Change click action behavior
- Add notification actions

---

## ✅ Checklist Before Go-Live

- [ ] VAPID key configured in .env
- [ ] Firestore rules deployed
- [ ] Storage rules deployed
- [ ] Firebase Storage enabled
- [ ] Test review submission
- [ ] Test photo upload
- [ ] Test invoice download
- [ ] Test share functionality
- [ ] Test rebook feature
- [ ] Test FCM notifications
- [ ] Test rate limiting
- [ ] Mobile testing complete
- [ ] Build and deploy app

---

**Everything is ready! Just follow the setup steps in SETUP_GUIDE.md** 🚀
