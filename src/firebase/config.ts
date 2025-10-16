import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, setPersistence, browserLocalPersistence, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyDzh3Hw0V9y_RTm1cVLFsL8Q8TUPBGw4VI",
  authDomain: "rapsappweb-4f4b6.firebaseapp.com",
  databaseURL: "https://rapsappweb-4f4b6-default-rtdb.firebaseio.com",
  projectId: "rapsappweb-4f4b6",
  storageBucket: "rapsappweb-4f4b6.firebasestorage.app",
  messagingSenderId: "986933971064",
  appId: "1:986933971064:web:52b25e76d88746db74458d",
  measurementId: "G-26NYS21HW0"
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
