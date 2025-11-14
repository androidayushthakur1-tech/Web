import { db } from '../config/firebase';
import { doc, setDoc } from 'firebase/firestore';

/**
 * Quick script to create admin user
 * Open browser console and paste this
 */

const createAdminForCurrentUser = async (userId: string, email: string, fullName: string) => {
  const adminData = {
    id: userId,
    uid: userId,
    email: email,
    fullName: fullName,
    role: 'super_admin',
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
    console.log('Email:', email);
    return true;
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    return false;
  }
};

// Export for use in browser console
(window as any).createAdminForCurrentUser = createAdminForCurrentUser;

console.log('Run: createAdminForCurrentUser("YOUR_UID", "YOUR_EMAIL", "YOUR_NAME")');
