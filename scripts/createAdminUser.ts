/**
 * Script to create an admin user in Firestore
 * Run with: npx ts-node scripts/createAdminUser.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDGmfYIrfmYr1du-APA91bhIDZIBQVq8_grytoUxWpQWPV89BLtsjfKyx_2m67Zc-bLNBMh5uvMHq0j73xftqnFdr1J3AaMrfMB5qjBLc6QNqnFIpq3JRLT5z_ChTkvU",
  authDomain: "rapsapp-a01d3.firebaseapp.com",
  projectId: "rapsapp-a01d3",
  storageBucket: "rapsapp-a01d3.firebasestorage.app",
  messagingSenderId: "593719531684",
  appId: "1:593719531684:web:d09ca4e8a9e6b3f5e9b0e9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function createAdminUser() {
  // Your user email - replace with the actual logged-in user's UID
  const userEmail = 'ayushsoftw83461@gmail.com';
  
  // You need to get the UID from Firebase Auth
  // For now, use the UID from your console logs or Firebase Console
  const userId = 'JWgzUAOnndRXJaHunE6DcGi7Yxt2'; // Replace with actual UID
  
  const adminData = {
    id: userId,
    uid: userId,
    email: userEmail,
    fullName: 'Ayush Thaur',
    role: 'super_admin' as const,
    permissions: {
      manageUsers: true,
      manageOrders: true,
      manageServices: true,
      manageProviders: true,
      viewReports: true,
      manageSettings: true,
      manageFeedback: true,
      managePayments: true
    },
    isActive: true,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString()
  };

  try {
    const adminDocRef = doc(db, 'adminUsers', userId);
    await setDoc(adminDocRef, adminData);
    console.log('✅ Admin user created successfully!');
    console.log('User ID:', userId);
    console.log('Email:', userEmail);
    console.log('Role: super_admin');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
