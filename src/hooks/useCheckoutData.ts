import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { UserProfile, UserAddress } from '../types/user';

interface CheckoutData {
  userProfile: UserProfile | null;
  savedAddresses: UserAddress[];
  preferredPaymentMethod: string | null;
  loading: boolean;
  error: string | null;
}

export function useCheckoutData(): CheckoutData {
  const { user } = useAuth();
  const [data, setData] = useState<CheckoutData>({
    userProfile: null,
    savedAddresses: [],
    preferredPaymentMethod: null,
    loading: true,
    error: null
  });

  useEffect(() => {
    const fetchCheckoutData = async () => {
      if (!user) {
        setData(prev => ({ ...prev, loading: false }));
        return;
      }

      try {
        // Fetch user profile including saved addresses
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
          const userData = userDoc.data() as UserProfile;
          setData({
            userProfile: userData,
            savedAddresses: userData.addresses || [],
            preferredPaymentMethod: userData.preferredPaymentMethod || null,
            loading: false,
            error: null
          });
        } else {
          setData({
            userProfile: null,
            savedAddresses: [],
            preferredPaymentMethod: null,
            loading: false,
            error: 'User profile not found'
          });
        }
      } catch (error) {
        console.error('Error fetching checkout data:', error);
        setData(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to load checkout data'
        }));
      }
    };

    fetchCheckoutData();
  }, [user]);

  return data;
}
