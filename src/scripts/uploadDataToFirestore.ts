import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '../config/firebase';
import { allServicesData } from '../data/servicesData';

// Define categories with their details
const categories = [
  {
    id: 'beauty',
    name: 'Beauty',
    description: 'Professional beauty and grooming services at your doorstep',
    icon: '💄',
    backgroundColor: '#FEE2E2',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=800&h=600&fit=crop',
    serviceCount: 0,
    popular: true,
    order: 1
  },
  {
    id: 'wellness',
    name: 'Wellness',
    description: 'Relaxation and wellness therapies for your well-being',
    icon: '🧘',
    backgroundColor: '#DBEAFE',
    image: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800&h=600&fit=crop',
    serviceCount: 0,
    popular: true,
    order: 2
  },
  {
    id: 'repair',
    name: 'Repair',
    description: 'Expert repair and maintenance services for your home',
    icon: '🔧',
    backgroundColor: '#FEF3C7',
    image: 'https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=800&h=600&fit=crop',
    serviceCount: 0,
    popular: true,
    order: 3
  },
  {
    id: 'home-care',
    name: 'Home Care',
    description: 'Comprehensive home cleaning and care solutions',
    icon: '🏠',
    backgroundColor: '#D1FAE5',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&h=600&fit=crop',
    serviceCount: 0,
    popular: true,
    order: 4
  }
];

// Function to get category ID from category name
const getCategoryId = (categoryName: string): string => {
  const categoryMap: Record<string, string> = {
    'Beauty': 'beauty',
    'Wellness': 'wellness',
    'Repair': 'repair',
    'Home Care': 'home-care'
  };
  return categoryMap[categoryName] || categoryName.toLowerCase().replace(/\s+/g, '-');
};

// Upload categories to Firestore
export const uploadCategories = async () => {
  console.log('Starting categories upload...');
  
  try {
    const batch = writeBatch(db);
    
    // Count services per category
    const serviceCounts: Record<string, number> = {};
    allServicesData.forEach(service => {
      const catId = getCategoryId(service.category);
      serviceCounts[catId] = (serviceCounts[catId] || 0) + 1;
    });
    
    // Upload each category
    for (const category of categories) {
      const catRef = doc(db, 'categories', category.id);
      batch.set(catRef, {
        ...category,
        serviceCount: serviceCounts[category.id] || 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      console.log(`Added category: ${category.name}`);
    }
    
    await batch.commit();
    console.log('✅ Categories uploaded successfully!');
    return { success: true, count: categories.length };
  } catch (error) {
    console.error('❌ Error uploading categories:', error);
    throw error;
  }
};

// Upload services to Firestore
export const uploadServices = async () => {
  console.log('Starting services upload...');
  
  try {
    const batch = writeBatch(db);
    let count = 0;
    
    for (const service of allServicesData) {
      const serviceRef = doc(db, 'services', service.id);
      const categoryId = getCategoryId(service.category);
      
      batch.set(serviceRef, {
        ...service,
        categoryId, // Add category ID for easy filtering
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        featured: service.popular || false,
        isActive: true
      });
      
      count++;
      console.log(`Added service: ${service.name} (${service.category})`);
      
      // Firestore batch write limit is 500, commit if we reach it
      if (count % 400 === 0) {
        await batch.commit();
        console.log(`Committed batch of ${count} services`);
      }
    }
    
    // Commit remaining services
    await batch.commit();
    console.log('✅ Services uploaded successfully!');
    return { success: true, count: allServicesData.length };
  } catch (error) {
    console.error('❌ Error uploading services:', error);
    throw error;
  }
};

// Main upload function
export const uploadAllData = async () => {
  console.log('=== Starting Firestore Data Upload ===\n');
  
  try {
    // Upload categories first
    const categoriesResult = await uploadCategories();
    console.log(`\n✅ Uploaded ${categoriesResult.count} categories\n`);
    
    // Then upload services
    const servicesResult = await uploadServices();
    console.log(`\n✅ Uploaded ${servicesResult.count} services\n`);
    
    console.log('=== Data Upload Complete ===');
    return {
      success: true,
      categories: categoriesResult.count,
      services: servicesResult.count
    };
  } catch (error) {
    console.error('=== Data Upload Failed ===');
    console.error(error);
    throw error;
  }
};

// Export individual functions for selective use
export default {
  uploadCategories,
  uploadServices,
  uploadAllData
};
