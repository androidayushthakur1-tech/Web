import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '../.env') });

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function checkServices() {
  try {
    console.log('Checking Firebase services...\n');
    
    const servicesRef = collection(db, 'services');
    const snapshot = await getDocs(servicesRef);
    
    console.log(`Total services in Firebase: ${snapshot.size}`);
    console.log(`Documents found: ${snapshot.docs.length}\n`);
    
    // Count active vs inactive
    let activeCount = 0;
    let inactiveCount = 0;
    
    const services = snapshot.docs.map(doc => {
      const data = doc.data();
      const isActive = data.isActive !== false;
      
      if (isActive) activeCount++;
      else inactiveCount++;
      
      return {
        id: doc.id,
        name: data.name,
        category: data.category || data.categoryId,
        isActive
      };
    });
    
    console.log(`Active services: ${activeCount}`);
    console.log(`Inactive services: ${inactiveCount}\n`);
    
    console.log('Services list:');
    services.forEach((service, index) => {
      console.log(`${index + 1}. ${service.name} (${service.category}) - ${service.isActive ? 'Active' : 'Inactive'}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error checking services:', error);
    process.exit(1);
  }
}

checkServices();
