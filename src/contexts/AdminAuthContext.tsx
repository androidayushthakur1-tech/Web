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
      setIsAdmin(false);
      setAdminUser(null);
      return false;
    }

    try {
      const adminDocRef = doc(db, 'adminUsers', user.uid);
      const adminDoc = await getDoc(adminDocRef);

      if (adminDoc.exists()) {
        const adminData = adminDoc.data() as AdminUser;
        
        // Check if admin is active
        if (!adminData.isActive) {
          console.log('Admin account is inactive');
          setIsAdmin(false);
          setAdminUser(null);
          return false;
        }

        setAdminUser({
          ...adminData,
          id: adminDoc.id
        });
        setIsAdmin(true);

        // Update last login
        // Note: You might want to debounce this to avoid too many writes
        // updateDoc(adminDocRef, { lastLogin: new Date().toISOString() });

        return true;
      } else {
        console.log('No admin document found for user:', user.uid);
        setIsAdmin(false);
        setAdminUser(null);
        return false;
      }
    } catch (error) {
      console.error('Error checking admin access:', error);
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
      setLoading(true);
      await checkAdminAccess();
      setLoading(false);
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
