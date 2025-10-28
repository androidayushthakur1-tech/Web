# 🎯 QUICK GUIDE: Make Yourself Admin

## Step 1: Get Your User ID
1. Login to your website with Google
2. Go to: https://console.firebase.google.com/project/rapsappweb-4f4b6/authentication/users
3. Find your email and **copy the User UID**

## Step 2: Create Admin in Firestore
1. Go to: https://console.firebase.google.com/project/rapsappweb-4f4b6/firestore
2. Click "Start collection" or open `adminUsers` collection
3. Document ID: **Paste your User UID**
4. Add fields (click "Add field" for each):

```
id          (string)    YOUR_USER_UID
email       (string)    your@email.com
fullName    (string)    Your Name
role        (string)    super_admin
isActive    (boolean)   true
createdAt   (string)    2024-10-25T12:00:00.000Z
updatedAt   (string)    2024-10-25T12:00:00.000Z
lastLogin   (string)    2024-10-25T12:00:00.000Z
```

5. For `permissions` field, click "Add field" → Type: **map** → Add these:

```
viewDashboard       (boolean)   true
manageServices      (boolean)   true
manageCategories    (boolean)   true
manageOrders        (boolean)   true
manageUsers         (boolean)   true
manageReviews       (boolean)   true
manageFeedback      (boolean)   true
viewAnalytics       (boolean)   true
manageSettings      (boolean)   true
approveReviews      (boolean)   true
deleteReviews       (boolean)   true
updateOrderStatus   (boolean)   true
refundOrders        (boolean)   true
banUsers            (boolean)   true
createAdmins        (boolean)   true
editAdmins          (boolean)   true
deleteAdmins        (boolean)   true
viewLogs            (boolean)   true
```

6. Click **Save**

## Step 3: Access Admin Panel
1. Reload your website
2. Go to: `http://localhost:3000/admin`
3. ✅ You're now an admin!

---

## ⚡ My Recommendation for You:

**Role:** `super_admin` ✅

This gives you full access to everything as the site owner.

---

**Need detailed help?** See `CREATE_ADMIN_SECURE.md`
