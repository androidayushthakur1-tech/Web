import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Temporary component to create admin user
 * Add this to your app temporarily, click the button, then remove it
 */
export default function CreateAdminButton() {
  const { user } = useAuth();
  const [status, setStatus] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const createAdminUser = async () => {
    if (!user) {
      setStatus('❌ No user logged in');
      return;
    }

    setLoading(true);
    setStatus('Creating admin user...');

    const adminData = {
      id: user.uid,
      uid: user.uid,
      email: user.email || '',
      fullName: user.displayName || 'Admin User',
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
      const adminDocRef = doc(db, 'adminUsers', user.uid);
      await setDoc(adminDocRef, adminData);
      setStatus(`✅ Admin user created successfully!\nUID: ${user.uid}\nEmail: ${user.email}`);
      console.log('✅ Admin user created:', adminData);
    } catch (error: any) {
      setStatus(`❌ Error: ${error.message}`);
      console.error('❌ Error creating admin user:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="fixed bottom-4 right-4 bg-red-100 p-4 rounded-lg shadow-lg">
        <p className="text-red-800">Please log in first</p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white p-6 rounded-lg shadow-lg border-2 border-blue-500 max-w-md">
      <h3 className="text-lg font-bold mb-2">Create Admin User</h3>
      <p className="text-sm text-gray-600 mb-3">
        Current user: {user.email}
        <br />
        UID: {user.uid}
      </p>
      <button
        onClick={createAdminUser}
        disabled={loading}
        className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        {loading ? 'Creating...' : 'Make Me Admin'}
      </button>
      {status && (
        <div className="mt-3 p-3 bg-gray-100 rounded text-sm whitespace-pre-wrap">
          {status}
        </div>
      )}
      <p className="text-xs text-gray-500 mt-2">
        Click button, then refresh page and remove this component
      </p>
    </div>
  );
}
