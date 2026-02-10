#!/usr/bin/env node
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin
initializeApp();
const db = getFirestore();

async function createFirst20Promo() {
  try {
    console.log('🎟️  Creating FIRST20 promo code...\n');
    
    // Check if FIRST20 already exists
    const existingPromo = await db.collection('promoCodes')
      .where('code', '==', 'FIRST20')
      .get();
    
    if (!existingPromo.empty) {
      console.log('⚠️  FIRST20 promo code already exists!');
      const doc = existingPromo.docs[0];
      const data = doc.data();
      console.log('\nCurrent settings:');
      console.log('  - Discount:', data.discountType === 'percentage' ? `${data.discountValue}%` : `₹${data.discountValue}`);
      console.log('  - Active:', data.isActive ? '✓' : '✗');
      console.log('  - Usage:', data.usedCount || 0, '/', data.usageLimit || '∞');
      console.log('  - Expiry:', data.expiryDate || 'No expiry');
      console.log('  - Min Order:', data.minOrderValue ? `₹${data.minOrderValue}` : 'None');
      
      // Ask if user wants to update it
      console.log('\n💡 To update, delete this document and run again, or use Admin Panel');
      return;
    }
    
    // Create FIRST20 promo code
    const promoData = {
      code: 'FIRST20',
      discountType: 'percentage',
      discountValue: 20,
      isActive: true,
      usageLimit: 20, // Can be used 20 times total
      usedCount: 0,
      minOrderValue: 0, // No minimum order value
      expiryDate: null, // No expiry date
      description: 'Get 20% off on your first order! Limited to first 20 customers.',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    const docRef = await db.collection('promoCodes').add(promoData);
    
    console.log('✅ FIRST20 promo code created successfully!');
    console.log('\nPromo Code Details:');
    console.log('  - Code: FIRST20');
    console.log('  - Discount: 20% off');
    console.log('  - Usage Limit: 20 times total');
    console.log('  - Per User: Once per user');
    console.log('  - Min Order: None');
    console.log('  - Expiry: No expiry');
    console.log('  - Document ID:', docRef.id);
    
    console.log('\n📝 Note: The code also validates:');
    console.log('  - Each user can use it only once (checked in orders collection)');
    console.log('  - Maximum 20 total uses across all users');
    
    console.log('\n🎉 Users can now apply FIRST20 at checkout!');
    
  } catch (error) {
    console.error('❌ Error creating promo code:', error.message);
    process.exit(1);
  }
}

createFirst20Promo()
  .then(() => process.exit(0))
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
