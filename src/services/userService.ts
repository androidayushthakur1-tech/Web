import { doc, setDoc, getDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import type { UserProfile } from '../types/user';

export const createUserProfile = async (uid: string, userData: Partial<UserProfile>) => {
  try {
    console.log('Creating user profile for:', uid);
    const userRef = doc(db, 'users', uid);
    
    // Check if profile already exists
    const existingProfile = await getDoc(userRef);
    if (existingProfile.exists()) {
      console.log('User profile already exists, updating...');
      const updatedProfile = {
        ...existingProfile.data(),
        ...userData,
        updatedAt: new Date().toISOString()
      };
      await setDoc(userRef, updatedProfile, { merge: true });
      return updatedProfile as UserProfile;
    }
    
    console.log('Creating new user profile with data:', userData);
    const userProfile: UserProfile = {
      uid,
      email: userData.email || '',
      fullName: userData.fullName || userData.displayName || 'User',
      displayName: userData.displayName || 'User',
      phoneNumber: userData.phoneNumber || '',
      isEmailVerified: userData.isEmailVerified || false,
      profileImage: userData.profileImage || '',
      createdAt: userData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      role: userData.role || 'user',
      addresses: userData.addresses || [],
    };

    await setDoc(userRef, userProfile);
    console.log('User profile created successfully');
    return userProfile;
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
};

export const getUserProfile = async (uid: string) => {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user profile:', error);
    throw error;
  }
};

export const updateUserProfile = async (uid: string, updates: Partial<UserProfile>) => {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, { ...updates, updatedAt: new Date().toISOString() });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

export const uploadProfileImage = async (uid: string, file: File) => {
  try {
    const storageRef = ref(storage, `users/${uid}/profile.jpg`);
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    await updateUserProfile(uid, { profileImage: downloadURL });
    return downloadURL;
  } catch (error) {
    console.error('Error uploading profile image:', error);
    throw error;
  }
};

export const calculateAndUpdateAverageRating = async (userId: string) => {
  try {
    const reviewsRef = collection(db, 'reviews');
    const q = query(reviewsRef, where('userId', '==', userId));
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      // No reviews yet, set rating to 0
      await updateUserProfile(userId, { averageRating: 0 });
      return 0;
    }

    let totalRating = 0;
    let count = 0;
    
    querySnapshot.forEach((doc) => {
      const review = doc.data();
      if (review.rating && typeof review.rating === 'number') {
        totalRating += review.rating;
        count++;
      }
    });

    const averageRating = count > 0 ? totalRating / count : 0;
    await updateUserProfile(userId, { averageRating });
    return averageRating;
  } catch (error) {
    console.error('Error calculating average rating:', error);
    throw error;
  }
};
