# ✅ Testing Checklist - RAPS App New Features

## Before Testing
- [ ] Firebase Storage enabled in console
- [ ] Storage rules deployed
- [ ] App built and deployed
- [ ] Browser cache cleared

---

## 1. Push Notifications Test

### Setup (First Time)
- [ ] Open app in browser
- [ ] Login with test account
- [ ] Wait 2 seconds
- [ ] Notification permission prompt appears
- [ ] Click "Allow"
- [ ] Check console for "FCM Token: xxx"

### Send Test Notification
- [ ] Go to Firebase Console → Cloud Messaging
- [ ] Click "Send test message"
- [ ] Copy FCM token from browser console
- [ ] Paste token in Firebase Console
- [ ] Enter title: "Test Order Update"
- [ ] Enter body: "Your order is ready!"
- [ ] Click "Test"
- [ ] Notification appears in browser ✅

### Click Notification
- [ ] Click the notification
- [ ] Should navigate to order page ✅

**Expected Results**:
- ✅ Permission prompt shows
- ✅ Token saved to `/fcmTokens` collection
- ✅ Notification displays
- ✅ Click opens correct page

---

## 2. Review System Test

### Submit Review
- [ ] Complete an order (set status to "completed" in Firestore)
- [ ] Go to Order Confirmation page
- [ ] "Write a Review" section appears
- [ ] Click "Write a Review" button
- [ ] Select 5 stars
- [ ] Enter comment: "Excellent service! Very professional."
- [ ] Click camera icon to add photo
- [ ] Select 1-3 photos
- [ ] Click "Submit Review"
- [ ] Success message appears ✅

### View Review on Service Page
- [ ] Navigate to the service page
- [ ] Scroll to "Customer Reviews"
- [ ] New review appears
- [ ] Star rating shows correctly
- [ ] "Verified Purchase" badge visible
- [ ] Photos display in gallery
- [ ] Helpful/Not Helpful buttons work

**Expected Results**:
- ✅ Review saved to `/reviews` collection
- ✅ Photos uploaded to Storage
- ✅ Review displays on service page
- ✅ Rating breakdown updates

---

## 3. Rating & Voting Test

### Check Rating Breakdown
- [ ] Go to any service with reviews
- [ ] Rating summary shows average
- [ ] 5-star breakdown displays bars
- [ ] Percentages are correct

### Test Voting
- [ ] Click "Helpful" (👍) on a review
- [ ] Count increases by 1
- [ ] Button highlights
- [ ] Click again to remove vote
- [ ] Count decreases by 1
- [ ] Click "Not Helpful" (👎)
- [ ] Previous vote switches
- [ ] Only one vote per review active

**Expected Results**:
- ✅ Votes save to `/reviews/{id}/votes/{userId}`
- ✅ Counts update in real-time
- ✅ One vote per user enforced

---

## 4. Rebook Feature Test

### Test Rebook
- [ ] Login to account
- [ ] Go to "My Orders" tab
- [ ] Click on any completed order
- [ ] Click "Rebook" button
- [ ] Items added to cart ✅
- [ ] Redirected to /cart
- [ ] Verify all items present
- [ ] Verify quantities correct
- [ ] Modify order if needed
- [ ] Complete new checkout

**Expected Results**:
- ✅ All order items in cart
- ✅ Correct quantities
- ✅ Can modify before checkout
- ✅ Smooth user flow

---

## 5. Download Invoice Test

### Test PDF Download
- [ ] Go to "My Orders"
- [ ] Click "Download Invoice" on any order
- [ ] PDF downloads automatically
- [ ] Open PDF file

### Verify PDF Contents
- [ ] Company header shows "RAPS"
- [ ] Order ID present
- [ ] Customer name correct
- [ ] Customer email correct
- [ ] Customer phone correct
- [ ] Service address complete
- [ ] Itemized services table:
  - [ ] Item names
  - [ ] Quantities
  - [ ] Prices
  - [ ] Subtotals
- [ ] Tax breakdown (18% GST)
- [ ] Total amount correct
- [ ] Date and payment method shown

**Expected Results**:
- ✅ PDF downloads instantly
- ✅ Professional formatting
- ✅ All details accurate
- ✅ Opens in PDF viewer

---

## 6. Share Order Test

### Test on Mobile
- [ ] Open on mobile device
- [ ] Go to "My Orders"
- [ ] Click "Share" on any order
- [ ] Native share dialog opens
- [ ] Select WhatsApp/Message/Email
- [ ] Verify shared content includes:
  - [ ] Order ID
  - [ ] Date
  - [ ] Items list
  - [ ] Total amount
  - [ ] Service address

### Test on Desktop
- [ ] Click "Share" on any order
- [ ] Message: "Details copied to clipboard"
- [ ] Paste in notepad (Ctrl+V)
- [ ] All order details present

**Expected Results**:
- ✅ Mobile: Native share works
- ✅ Desktop: Clipboard works
- ✅ All details included
- ✅ Formatted properly

---

## 7. Rate Limiting Test

### Test Order Creation Limit
- [ ] Create 10 orders quickly (within 1 hour)
- [ ] All 10 succeed ✅
- [ ] Try to create 11th order
- [ ] Should show error: "Order creation limit exceeded"
- [ ] Check Firestore: `/users/{id}/metadata/orderCount`
- [ ] Verify count = 10
- [ ] Wait 1 hour or reset manually
- [ ] Try again - should work

**Expected Results**:
- ✅ First 10 orders succeed
- ✅ 11th order rejected
- ✅ Error message shown
- ✅ Count tracked in Firestore

---

## 8. Photo Upload Test

### Test Review Photo Upload
- [ ] Start writing a review
- [ ] Click camera icon
- [ ] Select 1 photo - uploads ✅
- [ ] Add 4 more photos - all upload ✅
- [ ] Try to add 6th photo
- [ ] Error: "Maximum 5 photos allowed"
- [ ] Remove one photo
- [ ] Can add another

### Test Photo Size Limit
- [ ] Try uploading 10MB photo
- [ ] Should fail with size error
- [ ] Try 2MB photo
- [ ] Uploads successfully ✅

**Expected Results**:
- ✅ Max 5 photos enforced
- ✅ Size limit (5MB) enforced
- ✅ Photos appear in review
- ✅ Stored in `/reviews/{orderId}/` folder

---

## 9. Mobile Responsiveness Test

### Test on Mobile Device
- [ ] Review form fits screen
- [ ] Star rating tap-friendly
- [ ] Photo upload from camera works
- [ ] Text input comfortable size
- [ ] Submit button accessible
- [ ] Reviews list scrollable
- [ ] Images display properly
- [ ] Voting buttons large enough
- [ ] Invoice downloads on mobile
- [ ] Share uses native dialog
- [ ] Rebook button tap-friendly

**Expected Results**:
- ✅ All features work on mobile
- ✅ Touch-optimized UI
- ✅ No horizontal scrolling
- ✅ Readable text sizes

---

## 10. Security & Validation Test

### Test Email Validation
- [ ] Try to update profile with invalid email
- [ ] Should reject: "Invalid email format"

### Test Phone Validation
- [ ] Try phone: "123"
- [ ] Should reject: "Invalid phone number"
- [ ] Try: "+919876543210"
- [ ] Should accept ✅

### Test Review Validation
- [ ] Try submitting review without rating
- [ ] Error: "Please select a rating"
- [ ] Try comment with 5 characters
- [ ] Error: "Review must be at least 10 characters"
- [ ] Try 1001 character comment
- [ ] Should truncate or error

**Expected Results**:
- ✅ All validation working
- ✅ Appropriate error messages
- ✅ Firestore rules enforcing limits

---

## 11. Background Notifications Test

### Test Background Messages
- [ ] Keep browser open
- [ ] Switch to different tab
- [ ] Send test notification from Firebase Console
- [ ] Notification appears even in background ✅
- [ ] Click notification
- [ ] Browser focuses and navigates to order

### Test While Browser Closed
- [ ] Close browser completely
- [ ] Send test notification
- [ ] Notification appears in system tray ✅
- [ ] Click notification
- [ ] Browser opens to order page

**Expected Results**:
- ✅ Notifications work in background
- ✅ Service worker functioning
- ✅ Deep linking works
- ✅ App opens to correct page

---

## 12. Edge Cases Test

### Test Empty States
- [ ] Service with no reviews
- [ ] Shows: "No reviews yet. Be the first!"
- [ ] Rating shows 0.0

### Test Error Handling
- [ ] Disconnect internet
- [ ] Try submitting review
- [ ] Error message appears
- [ ] Reconnect internet
- [ ] Retry - works

### Test Concurrent Users
- [ ] Two users review same service
- [ ] Both reviews appear
- [ ] Rating breakdown updates correctly
- [ ] No conflicts

**Expected Results**:
- ✅ Graceful error handling
- ✅ Empty states display properly
- ✅ No crashes or bugs

---

## ✅ Sign-Off Checklist

After completing all tests above:

- [ ] All features working as expected
- [ ] No console errors
- [ ] Mobile and desktop tested
- [ ] Push notifications functioning
- [ ] Review system complete
- [ ] Invoice downloads properly
- [ ] Share functionality works
- [ ] Rebook adds to cart correctly
- [ ] Rate limiting active
- [ ] Photo uploads successful
- [ ] Security rules enforced
- [ ] Performance acceptable

---

## 🐛 Bug Report Template

If you find issues, document them:

**Bug**: [Brief description]
**Steps to Reproduce**:
1. 
2. 
3. 

**Expected**: [What should happen]
**Actual**: [What actually happened]
**Console Errors**: [Any error messages]
**Screenshots**: [If applicable]

---

## 📊 Performance Metrics

Track these during testing:

- [ ] Review submission: < 2 seconds
- [ ] PDF generation: < 1 second
- [ ] Photo upload: < 3 seconds per photo
- [ ] Page load: < 2 seconds
- [ ] Notification delivery: < 5 seconds

---

**Ready for Production! 🚀**

Once all tests pass, you're good to launch!
