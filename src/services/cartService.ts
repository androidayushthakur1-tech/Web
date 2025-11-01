import { db } from '../config/firebase';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  query,
  where,
  getDocs,
  deleteDoc,
  updateDoc
} from 'firebase/firestore';
import type { SavedCartItem } from '../types/user';

const CART_ITEMS_COLLECTION = 'cartItems';

export const cartService = {
  // Add or update item in cart
  async saveCartItem(userId: string, item: Omit<SavedCartItem, 'id' | 'savedAt'>): Promise<string> {
    try {
      const cartItemRef = doc(collection(db, CART_ITEMS_COLLECTION));
      const cartItemData: SavedCartItem = {
        ...item,
        id: cartItemRef.id,
        savedAt: new Date().toISOString()
      };
      await setDoc(cartItemRef, {
        ...cartItemData,
        userId
      });
      return cartItemRef.id;
    } catch (error) {
      console.error('Error saving cart item:', error);
      throw error;
    }
  },

  // Get all saved cart items for a user
  async getUserCartItems(userId: string): Promise<SavedCartItem[]> {
    try {
      const cartItemsRef = collection(db, CART_ITEMS_COLLECTION);
      const q = query(
        cartItemsRef,
        where('userId', '==', userId),
        where('savedAt', '>', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()) // Items saved within last 30 days
      );
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => doc.data() as SavedCartItem);
    } catch (error) {
      console.error('Error getting user cart items:', error);
      throw error;
    }
  },

  // Get a specific cart item
  async getCartItem(itemId: string): Promise<SavedCartItem | null> {
    try {
      const cartItemRef = doc(db, CART_ITEMS_COLLECTION, itemId);
      const cartItemSnap = await getDoc(cartItemRef);
      return cartItemSnap.exists() ? cartItemSnap.data() as SavedCartItem : null;
    } catch (error) {
      console.error('Error getting cart item:', error);
      throw error;
    }
  },

  // Update cart item
  async updateCartItem(itemId: string, updates: Partial<SavedCartItem>): Promise<void> {
    try {
      const cartItemRef = doc(db, CART_ITEMS_COLLECTION, itemId);
      await updateDoc(cartItemRef, {
        ...updates,
        savedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating cart item:', error);
      throw error;
    }
  },

  // Remove item from cart
  async removeCartItem(itemId: string): Promise<void> {
    try {
      const cartItemRef = doc(db, CART_ITEMS_COLLECTION, itemId);
      await deleteDoc(cartItemRef);
    } catch (error) {
      console.error('Error removing cart item:', error);
      throw error;
    }
  },

  // Clear all items from user's cart
  async clearUserCart(userId: string): Promise<void> {
    try {
      const cartItemsRef = collection(db, CART_ITEMS_COLLECTION);
      const q = query(cartItemsRef, where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      
      const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Error clearing user cart:', error);
      throw error;
    }
  }
};
