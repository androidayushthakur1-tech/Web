import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './AuthContext';
import type { AdminUser } from '../types/admin';

interface AdminAuthContextType {
  adminUser: AdminUser | null;
  loading: boolean;
  isAdmin: boolean;
  checkAdminAccess: () => Promise<boolean>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminAccess = async (): Promise<boolean> => {
    if (!user) {
      console.log('❌ No user logged in');
      setIsAdmin(false);
      setAdminUser(null);
      return false;
    }

    console.log('🔍 Checking admin access for user:', {
      uid: user.uid,
      email: user.email,
      emailVerified: user.emailVerified
    });

    try {
      const adminDocRef = doc(db, 'adminUsers', user.uid);
      console.log('📄 Fetching admin document from:', `adminUsers/${user.uid}`);
      
      const adminDoc = await getDoc(adminDocRef);
      console.log('📋 Admin document exists?', adminDoc.exists());

      if (adminDoc.exists()) {
        const adminData = adminDoc.data() as AdminUser;
        console.log('✅ Admin data retrieved:', {
          email: adminData.email,
          role: adminData.role,
          isActive: adminData.isActive
        });
        
        // Check if admin is active
        if (!adminData.isActive) {
          console.log('❌ Admin account is inactive');
          setIsAdmin(false);
          setAdminUser(null);
          return false;
        }

        setAdminUser({
          ...adminData,
          id: adminDoc.id
        });
        setIsAdmin(true);

        console.log('✅ Admin access granted!');

        // Update last login
        // Note: You might want to debounce this to avoid too many writes
        // updateDoc(adminDocRef, { lastLogin: new Date().toISOString() });

        return true;
      } else {
        console.log('❌ No admin document found for user:', user.uid);
        console.log('💡 Expected document at:', `adminUsers/${user.uid}`);
        setIsAdmin(false);
        setAdminUser(null);
        return false;
      }
    } catch (error: any) {
      console.error('❌ Error checking admin access:', error);
      console.error('Error details:', {
        code: error.code,
        message: error.message,
        name: error.name
      });
      setIsAdmin(false);
      setAdminUser(null);
      return false;
    }
  };

  const logout = () => {
    setAdminUser(null);
    setIsAdmin(false);
  };

  useEffect(() => {
    const initAdminAuth = async () => {
      if (!user) {
        console.log('👤 No user found, skipping admin check');
        setLoading(false);
        return;
      }

      console.log('🔄 Initializing admin auth for user:', user.email);
      setLoading(true);
      
      try {
        await checkAdminAccess();
      } catch (error) {
        console.error('❌ Failed to initialize admin auth:', error);
      } finally {
        setLoading(false);
      }
    };

    initAdminAuth();
  }, [user]);

  return (
    <AdminAuthContext.Provider value={{ 
      adminUser, 
      loading, 
      isAdmin, 
      checkAdminAccess,
      logout 
    }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
