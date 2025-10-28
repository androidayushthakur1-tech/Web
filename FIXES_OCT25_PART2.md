# 🔧 Fixes - October 25, 2025 (Part 2)

## Issues to Fix

### 1. Share Button - Website URL ✅
**Issue**: Share message shows wrong URL
**Fix**: Changed from `https://rapsappweb-4f4b6.web.app` to `www.rapsapp.in`
**File**: `src/utils/invoiceGenerator.ts`

### 2. Invoice Not Downloading ⏳
**Issue**: Invoice download not working
**Status**: Investigating...

### 3. Date Selector Placeholder ⏳
**Issue**: mm/dd/yyyy not visible on mobile/tablet
**File**: `src/pages/ServiceDetailPage.tsx`
**Fix**: Add explicit placeholder and styling

### 4. About Us - Expert Image Error ⏳
**Issue**: One expert image showing error
**File**: `src/pages/AboutPage.tsx`
**Fix**: Fix image URL or replace with working image

### 5. Account Page - Profile Photo ⏳
**Issue**: No profile photo upload functionality
**Requirements**:
- Upload button
- Image preview
- Update/change photo
- Store in Firebase Storage

### 6. New User Warning ⏳
**Issue**: No prompt for incomplete profile
**Requirements**:
- Yellow popup at top
- Show for new users
- Prompt to complete profile and add photo

### 7. Order Validation ⏳
**Issue**: Users can book without complete profile
**Requirements**:
- Check profile completeness before booking
- Require at least one address
- Show warning popup

### 8. Popup Position ⏳
**Issue**: Popups showing at bottom
**Fix**: Change all toasts/popups to top position

### 9. Contact Form Validation ⏳
**Issue**: No scroll to error field
**Fix**: Auto-scroll to first error field

### 10. Checkout Page Scrolling ⏳
**Issue**: Doesn't scroll up when moving between steps
**Fix**: Add scroll to top on step change

## Implementation Plan

1. ✅ Fix share URL
2. Debug invoice download
3. Fix date selector mobile view
4. Fix About Us image
5. Add profile photo upload
6. Add new user warning system
7. Add booking validation
8. Fix all popup positions
9. Fix contact form scrolling
10. Fix checkout page scrolling
