import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

// Use environment variables for security - DO NOT hardcode credentials
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
console.log('Firebase app initialized');

// Initialize Analytics
const analytics = getAnalytics(app);
console.log('Firebase analytics initialized');

// Initialize Auth
const auth: Auth = getAuth(app);
console.log('Firebase auth initialized');

// Initialize Firestore
const db: Firestore = getFirestore(app);
console.log('Firestore initialized');

// Initialize Storage
const storage: FirebaseStorage = getStorage(app);
console.log('Storage initialized');

// Set persistence to LOCAL for session persistence
setPersistence(auth, browserLocalPersistence)
  .then(() => {
    console.log('Firebase persistence set successfully');
  })
  .catch((error) => {
    console.error("Error setting persistence:", error);
  });

console.log('Firebase initialization complete');

export { auth, db, storage };
export default app;
