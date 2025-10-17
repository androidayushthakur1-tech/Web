import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../config/firebase';
import { doc, setDoc, getDoc, onSnapshot, runTransaction } from 'firebase/firestore';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  duration: string;
  provider?: string;
  image: string;
  quantity: number;
  date: string;
  time: string;
  category?: string; // Service category/tag (e.g., "Plumbing", "Electrical")
  addons?: {
    id: string;
    name: string;
    price: number;
    duration?: string;
  }[];
}

export interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    // Initialize from localStorage immediately to prevent flash of empty cart
    if (typeof window !== 'undefined') {
      const savedCart = localStorage.getItem('cart');
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart);
          console.log('[CartProvider Init] Loaded from localStorage:', parsedCart.length, 'items');
          return Array.isArray(parsedCart) ? parsedCart : [];
        } catch (err) {
          console.error('[CartProvider Init] Error loading initial cart:', err);
        }
      }
      console.log('[CartProvider Init] No localStorage cart found');
    }
    return [];
  });
  const [isLoadingFromFirestore, setIsLoadingFromFirestore] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const skipNextSave = useRef(false); // Track if we should skip the next save
  const saveTimeoutRef = useRef<number | null>(null); // Debounce timer
  const lastSavedVersion = useRef<string>(''); // Track last saved version to prevent loops
  const { user } = useAuth();

  // Load cart from Firestore when user logs in
  useEffect(() => {
    if (!user) {
      // No user logged in, cart already loaded from localStorage in initial state
      console.log('No user, using localStorage cart:', cartItems.length, 'items');
      setIsInitialized(true);
      return;
    }

    // User is logged in, sync with Firestore
    console.log('User logged in, setting up Firestore sync for:', user.uid);
    const cartDocRef = doc(db, 'carts', user.uid);
    
    // Set up real-time listener
    const unsubscribe = onSnapshot(cartDocRef, async (docSnap) => {
      console.log('Firestore snapshot received, exists:', docSnap.exists());
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const firestoreCart = data.items || [];
        const firestoreVersion = data.updatedAt || '';
        
        // Check if this is a new version (prevent processing same snapshot twice)
        if (firestoreVersion === lastSavedVersion.current) {
          console.log('Same version, skipping update');
          return;
        }
        
        console.log('Loading cart from Firestore:', firestoreCart.length, 'items');
        
        setIsLoadingFromFirestore(true);
        skipNextSave.current = true; // Skip the save that will be triggered by setCartItems
        lastSavedVersion.current = firestoreVersion; // Update last seen version
        setCartItems(firestoreCart);
        
        // Also sync to localStorage for backup
        localStorage.setItem('cart', JSON.stringify(firestoreCart));
        setTimeout(() => {
          setIsLoadingFromFirestore(false);
          setIsInitialized(true);
        }, 100);
      } else {
        // No cart in Firestore yet, check if there's a localStorage cart to migrate
        console.log('No cart in Firestore, checking current cart state');
        
        // Check if we already have items in the cart (from initial state)
        if (cartItems.length > 0) {
          console.log('Cart has items from localStorage, migrating to Firestore:', cartItems.length, 'items');
          setIsLoadingFromFirestore(true);
          skipNextSave.current = true; // Skip the save effect
          const timestamp = new Date().toISOString();
          lastSavedVersion.current = timestamp;
          await setDoc(cartDocRef, {
            userId: user.uid,
            items: cartItems,
            updatedAt: timestamp
          });
          setTimeout(() => {
            setIsLoadingFromFirestore(false);
            setIsInitialized(true);
          }, 100);
        } else {
          console.log('No items in cart, creating empty Firestore cart');
          // Create empty cart document in Firestore
          try {
            const timestamp = new Date().toISOString();
            lastSavedVersion.current = timestamp;
            await setDoc(cartDocRef, {
              userId: user.uid,
              items: [],
              updatedAt: timestamp
            });
          } catch (err) {
            console.error('Error creating empty cart:', err);
          }
          setIsInitialized(true);
        }
      }
    }, (error) => {
      console.error('Error listening to cart:', error);
      setIsLoadingFromFirestore(false);
      setIsInitialized(true);
    });

    return () => {
      unsubscribe();
      // Clear any pending save timers
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [user]);

  // Save cart to Firestore whenever it changes (if user is logged in) with debouncing
  useEffect(() => {
    // Check if we should skip this save (after loading from Firestore)
    if (skipNextSave.current) {
      console.log('Skipping save - skipNextSave flag is true');
      skipNextSave.current = false; // Reset the flag
      return;
    }

    // Skip if not initialized yet (avoid saving before cart is loaded)
    if (!isInitialized) {
      console.log('Skipping save - not initialized yet');
      return;
    }

    // Skip if we're currently loading from Firestore (avoid write-back loop)
    if (isLoadingFromFirestore) {
      console.log('Skipping save - currently loading from Firestore');
      return;
    }

    if (!user) {
      // Not logged in, save to localStorage only
      console.log('Saving to localStorage (no user):', cartItems.length, 'items');
      localStorage.setItem('cart', JSON.stringify(cartItems));
      return;
    }

    // Clear any existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // User is logged in, save to Firestore with debounce (300ms delay)
    saveTimeoutRef.current = window.setTimeout(async () => {
      try {
        console.log('Saving cart to Firestore:', cartItems.length, 'items');
        const cartDocRef = doc(db, 'carts', user.uid);
        const timestamp = new Date().toISOString();
        
        // Update last saved version BEFORE saving to prevent processing our own write
        lastSavedVersion.current = timestamp;
        
        await setDoc(cartDocRef, {
          userId: user.uid,
          items: cartItems,
          updatedAt: timestamp
        }, { merge: true }); // Use merge to avoid overwriting other fields
        
        // Also save to localStorage as backup
        localStorage.setItem('cart', JSON.stringify(cartItems));
        console.log('Cart saved successfully at', timestamp);
      } catch (err) {
        console.error('Error saving cart to Firestore:', err);
        // Reset version on error so we can try again
        lastSavedVersion.current = '';
      }
    }, 300); // 300ms debounce

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [cartItems, user, isLoadingFromFirestore, isInitialized]);

  const addToCart = (item: CartItem) => {
    console.log('[CartContext] Adding item to cart:', item.name, 'Quantity:', item.quantity);
    setCartItems(prev => {
      // Check if item already exists
      const existingItemIndex = prev.findIndex(i => i.id === item.id);
      if (existingItemIndex >= 0) {
        // Update existing item
        console.log('[CartContext] Item exists, updating quantity');
        const updatedItems = [...prev];
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: updatedItems[existingItemIndex].quantity + item.quantity
        };
        console.log('[CartContext] Updated cart:', updatedItems.length, 'items');
        return updatedItems;
      }
      // Add new item
      console.log('[CartContext] Adding new item to cart');
      const newCart = [...prev, item];
      console.log('[CartContext] New cart:', newCart.length, 'items');
      return newCart;
    });
  };

  const removeFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    setCartItems(prev => 
      prev.map(item => 
        item.id === id ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    console.log('[CartContext] Clearing cart, current items:', cartItems.length);
    setCartItems([]);
    // Immediately save to localStorage to prevent reload issues
    localStorage.setItem('cart', JSON.stringify([]));
    console.log('[CartContext] Cart cleared and saved to localStorage');
  };

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
