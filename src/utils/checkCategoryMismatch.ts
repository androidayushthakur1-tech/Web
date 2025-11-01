import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

interface CategoryMapping {
  [key: string]: string; // category name -> category ID
}

export async function checkCategoryMismatches() {
  try {
    console.log('🔍 Checking for category mismatches...\n');
    
    // Fetch all categories
    const categoriesSnapshot = await getDocs(collection(db, 'categories'));
    const categories = categoriesSnapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name
    }));
    
    console.log('📁 Categories in database:');
    categories.forEach(cat => {
      console.log(`  - ${cat.name} (ID: ${cat.id})`);
    });
    
    // Create mapping: category name -> category ID
    const categoryNameToId: CategoryMapping = {};
    categories.forEach(cat => {
      categoryNameToId[cat.name] = cat.id;
      categoryNameToId[cat.name.toLowerCase()] = cat.id;
    });
    
    // Fetch all services
    const servicesSnapshot = await getDocs(collection(db, 'services'));
    const services = servicesSnapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name,
      category: doc.data().category,
      categoryId: doc.data().categoryId
    }));
    
    console.log('\n📦 Total services:', services.length);
    
    // Check for mismatches
    const mismatches: any[] = [];
    const missing: any[] = [];
    
    services.forEach(service => {
      const categoryExists = categories.some(cat => 
        cat.id === service.categoryId || cat.name === service.category
      );
      
      if (!categoryExists) {
        missing.push(service);
      } else if (service.categoryId) {
        const category = categories.find(cat => cat.id === service.categoryId);
        if (category && category.name !== service.category) {
          mismatches.push({
            service: service.name,
            categoryField: service.category,
            categoryIdField: service.categoryId,
            expectedName: category.name
          });
        }
      }
    });
    
    if (mismatches.length > 0) {
      console.log('\n⚠️  Found mismatches between category and categoryId:');
      mismatches.forEach(m => {
        console.log(`  - "${m.service}"`);
        console.log(`    category: "${m.categoryField}" (should be "${m.expectedName}")`);
        console.log(`    categoryId: "${m.categoryIdField}"`);
      });
    }
    
    if (missing.length > 0) {
      console.log('\n❌ Services with invalid categories:');
      missing.forEach(s => {
        console.log(`  - "${s.name}": category="${s.category}", categoryId="${s.categoryId}"`);
      });
    }
    
    // Group services by category field
    console.log('\n📊 Services grouped by category field:');
    const categoryGroups: { [key: string]: number } = {};
    services.forEach(service => {
      const cat = service.category || 'Unknown';
      categoryGroups[cat] = (categoryGroups[cat] || 0) + 1;
    });
    Object.entries(categoryGroups).forEach(([cat, count]) => {
      console.log(`  - ${cat}: ${count} services`);
    });
    
    // Group services by categoryId field
    console.log('\n📊 Services grouped by categoryId field:');
    const categoryIdGroups: { [key: string]: number } = {};
    services.forEach(service => {
      const cat = service.categoryId || 'Unknown';
      categoryIdGroups[cat] = (categoryIdGroups[cat] || 0) + 1;
    });
    Object.entries(categoryIdGroups).forEach(([cat, count]) => {
      console.log(`  - ${cat}: ${count} services`);
    });
    
    return { mismatches, missing, categoryNameToId };
  } catch (error) {
    console.error('Error checking categories:', error);
    throw error;
  }
}

export async function fixCategoryMismatches(dryRun = true) {
  try {
    console.log(`🔧 ${dryRun ? 'DRY RUN: Simulating' : 'FIXING'} category mismatches...\n`);
    
    // Get category mapping
    const categoriesSnapshot = await getDocs(collection(db, 'categories'));
    const categories = categoriesSnapshot.docs.map(doc => ({
      id: doc.id,
      name: doc.data().name
    }));
    
    const categoryNameToId: CategoryMapping = {};
    categories.forEach(cat => {
      categoryNameToId[cat.name] = cat.id;
      categoryNameToId[cat.name.toLowerCase()] = cat.id;
    });
    
    // Fetch all services
    const servicesSnapshot = await getDocs(collection(db, 'services'));
    let fixedCount = 0;
    
    for (const serviceDoc of servicesSnapshot.docs) {
      const service = serviceDoc.data();
      const serviceId = serviceDoc.id;
      
      let needsUpdate = false;
      const updates: any = {};
      
      // Case 1: categoryId exists, update category name to match
      if (service.categoryId) {
        const category = categories.find(cat => cat.id === service.categoryId);
        if (category && category.name !== service.category) {
          updates.category = category.name;
          needsUpdate = true;
          console.log(`  - "${service.name}": Updating category from "${service.category}" to "${category.name}"`);
        }
      }
      // Case 2: categoryId missing, try to find from category name
      else if (service.category) {
        const categoryId = categoryNameToId[service.category] || categoryNameToId[service.category.toLowerCase()];
        if (categoryId) {
          updates.categoryId = categoryId;
          needsUpdate = true;
          console.log(`  - "${service.name}": Adding categoryId "${categoryId}" for category "${service.category}"`);
        } else {
          console.log(`  ⚠️  "${service.name}": No matching category found for "${service.category}"`);
        }
      }
      
      if (needsUpdate && !dryRun) {
        await updateDoc(doc(db, 'services', serviceId), updates);
        fixedCount++;
      } else if (needsUpdate) {
        fixedCount++;
      }
    }
    
    console.log(`\n✅ ${dryRun ? 'Would fix' : 'Fixed'} ${fixedCount} services`);
    
    if (dryRun) {
      console.log('\n💡 Run with dryRun=false to apply changes');
    }
    
    return fixedCount;
  } catch (error) {
    console.error('Error fixing categories:', error);
    throw error;
  }
}
