# FIRESTORE SECURITY RULES REFERENCE
# ====================================

## Problem
You're getting "Missing or insufficient permissions" error when trying to add categories/services.

## Quick Fix (For Testing Only - INSECURE!)

Go to Firebase Console → Firestore Database → Rules tab

Temporarily use these rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **WARNING**: This allows ANYONE to read/write your database!
⚠️ Only use for testing, then switch back to secure rules!

---

## Steps to Fix

1. **Open Firebase Console**: https://console.firebase.google.com/
2. **Select Project**: raps-app-41274
3. **Go to**: Firestore Database → Rules tab
4. **Replace** with the insecure rules above
5. **Click**: Publish
6. **Add your data**: Use the "Add 7 Categories" and "Add 35+ Services" buttons
7. **Switch back to secure rules** (see below)

---

## Secure Rules (Use After Adding Data)

Your project already has secure rules in `firestore.rules`. 

To use them:
- Option 1: Deploy using Firebase CLI: `firebase deploy --only firestore:rules`
- Option 2: Manually copy from firestore.rules file and paste in Firebase Console

The secure rules require:
- Users must be authenticated
- Users must have admin role in database
- Or users must exist in 'adminUsers' collection

---

## How to Set Up Admin User (For Secure Rules)

1. Log into your admin panel
2. Open browser console (F12)
3. Run: `firebase.auth().currentUser.uid` to get your UID
4. Go to Firebase Console → Firestore Database
5. Create collection: `adminUsers`
6. Add document with ID = your UID
7. Add fields:
   ```
   {
     "role": "admin",
     "email": "your@email.com",
     "createdAt": [timestamp]
   }
   ```

Now your secure rules will work!

---

## Links

- Firebase Console: https://console.firebase.google.com/
- Your Project: https://console.firebase.google.com/project/raps-app-41274/firestore
- Your App: http://localhost:3001/admin
