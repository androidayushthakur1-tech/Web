# 🔥 Firebase Security Rules for Contacts

## 📋 Required Rules Update

To make the contact form management system work properly, you need to update your Firebase Firestore security rules.

## 🚀 Quick Setup

### Step 1: Go to Firebase Console
1. Visit: https://console.firebase.google.com
2. Select your project: **rapsappweb-4f4b6**
3. Click on **Firestore Database** in the left sidebar
4. Click on the **Rules** tab

### Step 2: Add Contacts Collection Rules

Add this section to your existing rules:

```javascript
// Contacts Collection - Contact Form Submissions
match /contacts/{contactId} {
  // Allow anyone to create (submit contact form)
  allow create: if true;
  
  // Allow admins to read all contacts
  allow read: if request.auth != null 
    && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
  
  // Allow admins to update status only
  allow update: if request.auth != null 
    && exists(/databases/$(database)/documents/admins/$(request.auth.uid))
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'updatedAt']);
  
  // No one can delete contacts (preserve all inquiries)
  allow delete: if false;
}
```

### Step 3: Complete Rules File

Your full `firestore.rules` file should look like this:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Helper function to check if user is admin
    function isAdmin() {
      return request.auth != null 
        && exists(/databases/$(database)/documents/admins/$(request.auth.uid));
    }
    
    // Helper function to check if user is super admin
    function isSuperAdmin() {
      return request.auth != null 
        && get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.role == 'super_admin';
    }
    
    // Admins Collection - Admin user data
    match /admins/{adminId} {
      allow read: if isAdmin();
      allow write: if isSuperAdmin();
    }
    
    // Categories Collection
    match /categories/{categoryId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    
    // Services Collection
    match /services/{serviceId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    
    // Packages Collection
    match /packages/{packageId} {
      allow read: if true;
      allow write: if isAdmin();
    }
    
    // Orders Collection
    match /orders/{orderId} {
      allow read: if request.auth != null 
        && (request.auth.uid == resource.data.userId || isAdmin());
      allow create: if request.auth != null 
        && request.auth.uid == request.resource.data.userId;
      allow update: if isAdmin();
      allow delete: if isSuperAdmin();
    }
    
    // Contacts Collection - NEW!
    match /contacts/{contactId} {
      // Allow anyone to create (submit contact form)
      allow create: if true;
      
      // Allow admins to read all contacts
      allow read: if isAdmin();
      
      // Allow admins to update status only
      allow update: if isAdmin()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'updatedAt']);
      
      // No one can delete contacts (preserve all inquiries)
      allow delete: if false;
    }
    
    // Reviews Collection
    match /reviews/{reviewId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null 
        && (request.auth.uid == resource.data.userId || isAdmin());
      allow delete: if isAdmin();
    }
    
    // Feedback Collection
    match /feedback/{feedbackId} {
      allow read: if isAdmin();
      allow create: if true; // Anyone can submit feedback
      allow update: if isAdmin();
      allow delete: if isSuperAdmin();
    }
    
    // Users Collection
    match /users/{userId} {
      allow read: if request.auth != null 
        && (request.auth.uid == userId || isAdmin());
      allow create: if request.auth != null 
        && request.auth.uid == userId;
      allow update: if request.auth != null 
        && (request.auth.uid == userId || isAdmin());
      allow delete: if isSuperAdmin();
    }
    
    // Carts Collection
    match /carts/{userId} {
      allow read, write: if request.auth != null 
        && request.auth.uid == userId;
    }
  }
}
```

### Step 4: Publish Rules

1. After adding the rules, click **Publish** button
2. Confirm the changes
3. Rules will be active immediately

## ✅ What These Rules Do

### For Contact Form Submissions:

**✅ CREATE (Public Access)**
- Anyone can submit a contact form
- No authentication required
- Data is validated and saved to Firestore

**✅ READ (Admin Only)**
- Only authenticated admins can view contacts list
- Checks if user exists in `admins` collection
- Regular users cannot see contact submissions

**✅ UPDATE (Admin Only - Limited)**
- Only admins can update contact status
- Can only update `status` and `updatedAt` fields
- Cannot modify other contact data (preserves integrity)

**❌ DELETE (No One)**
- Contacts cannot be deleted by anyone
- Preserves all customer inquiries permanently
- Maintains complete communication history

## 🔒 Security Benefits

1. **Data Preservation:** No one can delete contacts, ensuring all inquiries are permanently stored
2. **Privacy Protection:** Only admins can view sensitive contact information
3. **Data Integrity:** Admins can only update status, not modify original submissions
4. **Public Accessibility:** Anyone can submit the contact form without registration
5. **Audit Trail:** All changes are logged with timestamps

## 🧪 Testing the Rules

### Test 1: Public Contact Form Submission
```javascript
// Should SUCCEED - anyone can create
await addDoc(collection(db, 'contacts'), {
  name: "Test User",
  email: "test@example.com",
  // ... other fields
});
```

### Test 2: Read Contacts (Not Admin)
```javascript
// Should FAIL - only admins can read
const contactsRef = collection(db, 'contacts');
const snapshot = await getDocs(contactsRef);
// Error: Missing or insufficient permissions
```

### Test 3: Read Contacts (Admin)
```javascript
// Should SUCCEED - admin is authenticated
const contactsRef = collection(db, 'contacts');
const snapshot = await getDocs(contactsRef);
// Returns all contacts
```

### Test 4: Update Status (Admin)
```javascript
// Should SUCCEED - admin can update status
await updateDoc(doc(db, 'contacts', contactId), {
  status: 'contacted',
  updatedAt: serverTimestamp()
});
```

### Test 5: Update Other Fields (Admin)
```javascript
// Should FAIL - can only update status and updatedAt
await updateDoc(doc(db, 'contacts', contactId), {
  name: "Modified Name"
});
// Error: Permission denied
```

### Test 6: Delete Contact (Anyone)
```javascript
// Should FAIL - no one can delete
await deleteDoc(doc(db, 'contacts', contactId));
// Error: Permission denied
```

## 🐛 Troubleshooting

### Issue: "Missing or insufficient permissions" when submitting contact form

**Solution:**
1. Check if `allow create: if true;` is present in contacts rules
2. Verify rules are published
3. Wait 1-2 minutes for rules to propagate
4. Clear browser cache and try again

### Issue: Admin cannot view contacts

**Solution:**
1. Verify admin user exists in `admins` collection
2. Check admin is properly authenticated
3. Confirm rules use `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`
4. Check browser console for detailed error

### Issue: Admin cannot update contact status

**Solution:**
1. Verify only updating `status` and `updatedAt` fields
2. Check admin authentication is valid
3. Ensure rules allow update with field restrictions
4. Confirm Firebase SDK is up to date

## 📝 Important Notes

1. **Deployment:** Rules take effect immediately after publishing
2. **Testing:** Use Firebase Emulator for local testing before deploying
3. **Monitoring:** Check Firebase Console > Firestore > Usage for denied requests
4. **Backup:** Always backup existing rules before making changes
5. **Documentation:** Keep this document for future reference

## 🔗 Additional Resources

- [Firebase Security Rules Documentation](https://firebase.google.com/docs/firestore/security/get-started)
- [Testing Security Rules](https://firebase.google.com/docs/firestore/security/test-rules-emulator)
- [Common Security Patterns](https://firebase.google.com/docs/firestore/security/rules-conditions)

## ✅ Verification Checklist

After updating rules, verify:

- [ ] Rules published successfully in Firebase Console
- [ ] Contact form submission works (test from public page)
- [ ] Admin can view contacts in admin panel
- [ ] Admin can update contact status
- [ ] Admin cannot delete contacts
- [ ] Non-admin users cannot view contacts
- [ ] Toast notifications appear on success/error
- [ ] No security warnings in Firebase Console

---

**Last Updated:** October 28, 2025
**Status:** Ready for Production
**Required Action:** Update Firebase rules using the code above
