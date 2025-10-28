# Admin User Creation Script

This script helps you create an admin user in Firebase Firestore.

## Option 1: Manual Creation in Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Firestore Database**
4. Create a new collection called `adminUsers`
5. Add a document with the Document ID as the user's Firebase Auth UID
6. Copy and paste the JSON below (modify as needed):

```json
{
  "email": "admin@rapsapp.com",
  "fullName": "Super Admin",
  "role": "super_admin",
  "permissions": {
    "canCreateService": true,
    "canEditService": true,
    "canDeleteService": true,
    "canCreateCategory": true,
    "canEditCategory": true,
    "canDeleteCategory": true,
    "canViewOrders": true,
    "canUpdateOrderStatus": true,
    "canProcessRefunds": true,
    "canViewReviews": true,
    "canModerateReviews": true,
    "canDeleteReviews": true,
    "canViewFeedback": true,
    "canRespondToFeedback": true,
    "canViewUsers": true,
    "canEditUsers": true,
    "canBanUsers": true,
    "canViewAnalytics": true,
    "canExportData": true,
    "canManageAdmins": true
  },
  "isActive": true,
  "createdAt": "2024-10-25T20:30:00.000Z",
  "lastLogin": null,
  "createdBy": "system"
}
```

## Option 2: Using Firebase Admin SDK (Node.js)

If you have Firebase Admin SDK set up, you can use this script:

```javascript
// createAdmin.js
const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./path/to/serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

async function createAdminUser(uid, email, fullName, role = 'admin') {
  const permissions = {
    canCreateService: true,
    canEditService: true,
    canDeleteService: role === 'super_admin',
    canCreateCategory: true,
    canEditCategory: true,
    canDeleteCategory: role === 'super_admin',
    canViewOrders: true,
    canUpdateOrderStatus: true,
    canProcessRefunds: role === 'super_admin',
    canViewReviews: true,
    canModerateReviews: true,
    canDeleteReviews: role === 'super_admin',
    canViewFeedback: true,
    canRespondToFeedback: true,
    canViewUsers: true,
    canEditUsers: role === 'super_admin',
    canBanUsers: role === 'super_admin',
    canViewAnalytics: true,
    canExportData: true,
    canManageAdmins: role === 'super_admin',
  };

  await db.collection('adminUsers').doc(uid).set({
    email,
    fullName,
    role,
    permissions,
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLogin: null,
    createdBy: 'system'
  });

  console.log(`✅ Admin user created successfully!`);
  console.log(`Email: ${email}`);
  console.log(`Role: ${role}`);
}

// Example usage:
// Replace with actual Firebase Auth UID
const UID = 'YOUR_FIREBASE_AUTH_UID_HERE';
const EMAIL = 'admin@rapsapp.com';
const FULL_NAME = 'Super Admin';
const ROLE = 'super_admin'; // or 'admin', 'moderator', 'viewer'

createAdminUser(UID, EMAIL, FULL_NAME, ROLE)
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  });
```

## Option 3: Using Firebase Web SDK (In Browser Console)

1. Open your RAPSAPP website
2. Login with the account you want to make admin
3. Open browser console (F12)
4. Run this code (replace values):

```javascript
import { doc, setDoc } from 'firebase/firestore';
import { db } from './config/firebase';
import { DEFAULT_PERMISSIONS } from './types/admin';

// Get current user's UID (you should be logged in)
const currentUser = firebase.auth().currentUser;

if (currentUser) {
  const adminData = {
    email: currentUser.email,
    fullName: "Your Name Here", // Change this
    role: "super_admin",
    permissions: DEFAULT_PERMISSIONS.super_admin,
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLogin: null,
    createdBy: "system"
  };

  await setDoc(doc(db, 'adminUsers', currentUser.uid), adminData);
  console.log('✅ Admin user created!');
  console.log('Refresh the page and navigate to /admin');
} else {
  console.error('❌ Please login first!');
}
```

## How to Get Your Firebase Auth UID

### Method 1: Firebase Console
1. Go to Firebase Console → Authentication
2. Click on the user
3. Copy the User UID

### Method 2: Browser Console
1. Login to your RAPSAPP
2. Open browser console
3. Run: `firebase.auth().currentUser.uid`
4. Copy the UID

### Method 3: Check Firestore
1. Go to Firestore → `users` collection
2. The document IDs are the UIDs

## Different Admin Roles

### Super Admin
- Full access to everything
- Can create/delete resources
- Can manage other admins
- Can ban users
- Can process refunds

### Admin
- Most permissions
- Cannot ban users
- Cannot manage admins
- Cannot process refunds

### Moderator
- Can moderate content
- Can update orders
- Cannot delete resources
- Read-only for analytics

### Viewer
- Read-only access
- Can view data
- Cannot make changes

## Testing Admin Access

1. Create admin user using one of the methods above
2. Login to RAPSAPP with that account
3. Navigate to `/admin`
4. You should see the admin dashboard!

## Troubleshooting

### "Access Denied"
- ✅ Verify UID matches exactly
- ✅ Check `isActive` is `true`
- ✅ Try logging out and back in
- ✅ Check browser console for errors

### "Still Redirecting to Home"
- ✅ Clear browser cache
- ✅ Check Firestore rules
- ✅ Verify document structure
- ✅ Restart dev server

---

**Once created, your admin can access the panel at `/admin` 🎉**
