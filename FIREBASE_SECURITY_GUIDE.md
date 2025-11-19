# 🔒 Firebase Security Rules Guide

## Overview

This guide covers the Firebase Firestore security rules implemented for RAPSAPP. These rules protect your data by controlling who can read and write to each collection.

## 📋 Collections Security Matrix

| Collection | Read | Create | Update | Delete |
|-----------|------|--------|--------|--------|
| `users` | Owner/Admin | Self | Owner/Admin | Admin only |
| `orders` | Owner/Provider/Admin | Self | Owner/Provider/Admin | Not allowed |
| `serviceProviders` | Public | Admin only | Owner/Admin | Admin only |
| `promoCodes` | Public | Admin only | Admin only | Admin only |
| `adminUsers` | Self | Admin only | Admin only | Admin only |
| `feedback` | Admin only | Authenticated | Admin only | Admin only |
| `customerFeedbacks` | Admin only | Authenticated | Owner (24h)/Admin | Owner/Admin |
| `serviceProviderFeedbacks` | Owner/Admin | Self (Provider) | Owner (24h)/Admin | Owner/Admin |
| `contacts` | Admin only | Anyone | Admin only | Admin only |
| `counters` | Public | Admin only | Admin only | Not allowed |

## 🔐 Security Rules Explanation

### Helper Functions

```javascript
// Check if user is authenticated
function isSignedIn() {
  return request.auth != null;
}

// Check if user is an admin
function isAdmin() {
  return isSignedIn() && 
         exists(/databases/$(database)/documents/adminUsers/$(request.auth.uid)) &&
         get(/databases/$(database)/documents/adminUsers/$(request.auth.uid)).data.isActive == true;
}

// Check if user owns the resource
function isOwner(userId) {
  return isSignedIn() && request.auth.uid == userId;
}
```

### Collection-Specific Rules

#### 1. **Users Collection** (`/users/{userId}`)

**Purpose**: Store user profiles and authentication data

**Rules**:
- ✅ **Read**: User can read their own profile, admins can read any profile
- ✅ **Create**: Anyone can create during signup (authenticated)
- ✅ **Update**: Users can update their own profile, admins can update any
- ❌ **Delete**: Only admins (soft delete recommended)

**Security Features**:
- Users cannot modify their role or email through updates
- Profile updates restricted to safe fields (name, phone, address, etc.)

#### 2. **Orders Collection** (`/orders/{orderId}`)

**Purpose**: Store service bookings and order history

**Rules**:
- ✅ **Read**: 
  - Customers can read their own orders
  - Service providers can read orders assigned to them
  - Admins can read all orders
- ✅ **Create**: Authenticated users can create orders for themselves
- ✅ **Update**: 
  - Customers can cancel pending orders
  - Service providers can update status (confirmed/in-progress/completed)
  - Admins can update any order
- ❌ **Delete**: Not allowed (preserve order history)

**Security Features**:
- Users can only create orders with their own userId
- Order amount must be positive
- Only pending orders can be cancelled by customers
- Service providers can't modify order amounts or user details

#### 3. **Service Providers Collection** (`/serviceProviders/{providerId}`)

**Purpose**: Store service provider profiles and availability

**Rules**:
- ✅ **Read**: Public (anyone can browse service providers)
- ✅ **Create**: Admin only
- ✅ **Update**: Service provider can update own profile, admins can update any
- ❌ **Delete**: Admin only

**Security Features**:
- Public read access for service browsing
- Service providers can't modify their rating or review count
- Only admins can add new service providers

#### 4. **Promo Codes Collection** (`/promoCodes/{promoId}`)

**Purpose**: Store promotional codes and discounts

**Rules**:
- ✅ **Read**: Public (for validation during checkout)
- ✅ **Create**: Admin only
- ✅ **Update**: Admin only
- ✅ **Delete**: Admin only

**Security Features**:
- Public read allows checkout validation without exposing admin panel
- Only admins can manage promo codes (via PromoCodesView)
- Client-side validation is backed by server-side security

#### 5. **Admin Users Collection** (`/adminUsers/{adminId}`)

**Purpose**: Store admin user identifiers and permissions

**Rules**:
- ✅ **Read**: User can read their own admin status (for authentication check)
- ✅ **Create**: Admin only
- ✅ **Update**: Admin only
- ✅ **Delete**: Admin only

**Security Features**:
- Self-read access required for `isAdmin()` function to work
- Only active admins can create new admins
- Circular dependency handled by allowing self-read

#### 6. **Feedback Collections** (3 types)

**A. Platform Feedback** (`/feedback/{feedbackId}`)
- ✅ **Read**: Admin only
- ✅ **Create**: Authenticated users
- ❌ **Update/Delete**: Not allowed (preserve feedback)

**B. Customer Feedbacks** (`/customerFeedbacks/{feedbackId}`)
- ✅ **Read**: Admin only (or make public for reviews)
- ✅ **Create**: Authenticated users
- ✅ **Update**: Owner within 24 hours, admin anytime
- ✅ **Delete**: Owner or admin

**C. Service Provider Feedbacks** (`/serviceProviderFeedbacks/{feedbackId}`)
- ✅ **Read**: Service provider (about themselves) or admin
- ✅ **Create**: Service providers (after completing orders)
- ✅ **Update**: Owner within 24 hours
- ✅ **Delete**: Owner or admin

**Security Features**:
- 24-hour edit window prevents abuse
- Feedback preserved for transparency
- Service providers can only see their own feedback

#### 7. **Contacts Collection** (`/contacts/{contactId}`)

**Purpose**: Store contact form submissions

**Rules**:
- ✅ **Read**: Admin only
- ✅ **Create**: Anyone (anonymous contact forms allowed)
- ❌ **Update/Delete**: Admin only (no updates to preserve original submission)

**Security Features**:
- Public write access for contact form
- Rate limiting handled in application layer (see SPAM_PREVENTION_GUIDE.md)
- No edits allowed to maintain submission integrity

## 🚀 Deployment Instructions

### 1. **Deploy via Firebase CLI**

```bash
# Install Firebase CLI (if not already installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase (if not already initialized)
firebase init firestore

# Deploy security rules
firebase deploy --only firestore:rules
```

### 2. **Deploy via Firebase Console**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Navigate to **Firestore Database** → **Rules** tab
4. Copy contents from `firestore.rules` file
5. Click **Publish**

### 3. **Verify Deployment**

Check the deployment timestamp in Firebase Console to ensure rules are live.

## 🧪 Testing Security Rules

### Local Testing with Emulator

```bash
# Start Firestore emulator
firebase emulators:start --only firestore

# Run tests (if you have test files)
npm run test:security
```

### Manual Testing Checklist

#### Test as Regular User:
- ✅ Can create own user profile
- ✅ Can read own user profile
- ✅ Can update own user profile
- ❌ Cannot read other users' profiles
- ✅ Can create orders
- ✅ Can read own orders
- ❌ Cannot read others' orders
- ✅ Can cancel own pending orders
- ❌ Cannot update completed orders
- ✅ Can read service providers (public)
- ✅ Can read promo codes (public)
- ❌ Cannot create/update promo codes

#### Test as Service Provider:
- ✅ Can read orders assigned to them
- ✅ Can update status of assigned orders
- ❌ Cannot modify order amounts
- ✅ Can update own service provider profile
- ❌ Cannot modify own rating/reviews
- ✅ Can submit feedback after completing orders
- ✅ Can read feedback about themselves

#### Test as Admin:
- ✅ Can read all users
- ✅ Can update any user
- ✅ Can read all orders
- ✅ Can update any order
- ✅ Can create/update/delete service providers
- ✅ Can create/update/delete promo codes
- ✅ Can read all feedback
- ✅ Can moderate feedback

#### Test as Anonymous:
- ❌ Cannot read any user data
- ❌ Cannot create orders
- ✅ Can read service providers (public)
- ✅ Can read promo codes (public)
- ✅ Can submit contact form
- ❌ Cannot submit feedback

## ⚠️ Common Security Pitfalls

### 1. **Circular Admin Check**
**Problem**: `isAdmin()` function needs to read `adminUsers` collection, but the collection requires admin check to read.

**Solution**: Allow users to read their own admin document:
```javascript
match /adminUsers/{adminId} {
  allow read: if isSignedIn() && request.auth.uid == adminId;
}
```

### 2. **Public Promo Code Access**
**Problem**: Promo codes need to be validated during checkout, but you don't want them exposed in admin panel.

**Solution**: 
- Allow public **read** access (for validation)
- Restrict **write** access to admins only
- Implement rate limiting in application layer (already done)

### 3. **Order History Preservation**
**Problem**: Users might want to delete orders, but you need to preserve order history for accounting.

**Solution**: 
- Disallow **delete** operations
- Implement soft delete with `isDeleted` flag
- Allow status change to 'cancelled'

### 4. **Service Provider Rating Manipulation**
**Problem**: Service providers might try to modify their own ratings.

**Solution**: 
- Restrict rating updates to admin only
- Calculate ratings server-side (Cloud Functions)
- Use `diff()` to prevent rating field changes

## 🔍 Monitoring & Auditing

### Enable Security Rules Monitoring

1. Go to Firebase Console → **Firestore Database** → **Rules** tab
2. Enable **Rules Monitoring**
3. View denied requests in **Usage** tab

### Common Denied Request Patterns

```javascript
// Denied: User trying to read another user's data
PERMISSION_DENIED: /users/otherUserId

// Denied: User trying to create promo code
PERMISSION_DENIED: /promoCodes/newPromoId (create)

// Denied: Service provider trying to modify order amount
PERMISSION_DENIED: /orders/orderId (update - totalAmount changed)
```

## 🛠️ Advanced Security Features

### 1. **Field-Level Validation**

```javascript
// Example: Validate order data structure
function isValidOrder(order) {
  return order.keys().hasAll(['userId', 'serviceId', 'totalAmount']) &&
         order.totalAmount > 0 &&
         order.status in ['pending', 'confirmed', 'completed'];
}

allow create: if isValidOrder(request.resource.data);
```

### 2. **Time-Based Rules**

```javascript
// Example: Allow updates within 24 hours
allow update: if (request.time - resource.data.createdAt).seconds() < 86400;
```

### 3. **Data Validation**

```javascript
// Example: Prevent sensitive field updates
allow update: if !request.resource.data.diff(resource.data)
                  .affectedKeys().hasAny(['email', 'role', 'rating']);
```

## 📝 Best Practices

1. ✅ **Principle of Least Privilege**: Grant minimum necessary permissions
2. ✅ **Default Deny**: Use `match /{document=**} { allow read, write: if false; }` as fallback
3. ✅ **Validate Input**: Check data structure, types, and ranges
4. ✅ **Audit Logs**: Monitor denied requests regularly
5. ✅ **Test Thoroughly**: Test all permission combinations
6. ✅ **Document Rules**: Keep this guide updated with rule changes
7. ✅ **Rate Limiting**: Implement application-layer rate limiting (already done)
8. ✅ **Soft Deletes**: Prefer status flags over actual deletion

## 🔄 Updating Security Rules

### Process:

1. **Modify** `firestore.rules` file
2. **Test locally** with Firebase emulator
3. **Review changes** carefully
4. **Deploy** using `firebase deploy --only firestore:rules`
5. **Verify** in Firebase Console
6. **Monitor** for denied requests
7. **Update** this documentation

### Example Rule Update:

```bash
# 1. Edit firestore.rules
nano firestore.rules

# 2. Test with emulator
firebase emulators:start --only firestore

# 3. Deploy
firebase deploy --only firestore:rules

# 4. Verify
firebase firestore:rules:view
```

## 📞 Support & Troubleshooting

### Common Issues:

1. **PERMISSION_DENIED errors**
   - Check user authentication status
   - Verify user has required role (admin, service provider, etc.)
   - Check if document exists (for `get()` and `exists()` calls)

2. **Rules not updating**
   - Clear browser cache
   - Wait 1-2 minutes for propagation
   - Check deployment timestamp in console

3. **Circular dependency errors**
   - Ensure self-read access for admin check
   - Avoid complex nested `get()` calls

### Debug Commands:

```bash
# View current rules
firebase firestore:rules:view

# Test rules locally
firebase emulators:start --only firestore

# Check deployment status
firebase deploy --only firestore:rules --debug
```

## 🎯 Next Steps

1. ✅ **Deploy Rules**: `firebase deploy --only firestore:rules`
2. ⏳ **Setup Cloud Functions**: Add server-side validation and triggers
3. ⏳ **Enable Firestore Indexes**: Create composite indexes for queries
4. ⏳ **Setup Backup**: Configure automatic Firestore backups
5. ⏳ **Monitor Performance**: Track query performance and optimize
6. ⏳ **Add Storage Rules**: Secure Firebase Storage if used

## 📚 Additional Resources

- [Firebase Security Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Security Rules Testing Guide](https://firebase.google.com/docs/firestore/security/test-rules-emulator)
- [Best Practices](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Common Patterns](https://firebase.google.com/docs/firestore/security/rules-query)

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Maintained By**: RAPSAPP Development Team
