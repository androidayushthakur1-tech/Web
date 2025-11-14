const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBZpZIz5RJdkFPp0kC5nscAVyR1EcD5p5M",
  authDomain: "rapsapp-8bf83.firebaseapp.com",
  projectId: "rapsapp-8bf83",
  storageBucket: "rapsapp-8bf83.firebasestorage.app",
  messagingSenderId: "1069682738629",
  appId: "1:1069682738629:web:34c5e03cffd7c28e9cd5ca",
  measurementId: "G-MHYCV6PM1L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function analyzeServiceProviders() {
  console.log('\n' + '='.repeat(80));
  console.log('SERVICE PROVIDERS COLLECTION ANALYSIS');
  console.log('='.repeat(80) + '\n');

  try {
    // Fetch all service providers
    const providersSnapshot = await getDocs(collection(db, 'serviceProviders'));
    const providers = [];
    
    providersSnapshot.forEach((doc) => {
      providers.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`Found ${providers.length} service provider(s)\n`);

    // Fetch all orders
    const ordersSnapshot = await getDocs(collection(db, 'orders'));
    const orders = [];
    
    ordersSnapshot.forEach((doc) => {
      orders.push({
        id: doc.id,
        ...doc.data()
      });
    });

    console.log(`Found ${orders.length} order(s)\n`);

    // Analyze each provider
    for (let i = 0; i < providers.length; i++) {
      const provider = providers[i];
      console.log('\n' + '─'.repeat(80));
      console.log(`PROVIDER ${i + 1}/${providers.length}: ${provider.fullName || 'Unknown'}`);
      console.log('─'.repeat(80));

      // Basic Info
      console.log('\n📋 BASIC INFORMATION:');
      console.log(`  ID: ${provider.id}`);
      console.log(`  Email: ${provider.email || 'N/A'}`);
      console.log(`  Phone: ${provider.phoneNumber || 'N/A'}`);
      console.log(`  Full Name: ${provider.fullName || 'N/A'}`);

      // Location
      console.log('\n📍 LOCATION:');
      console.log(`  Address: ${provider.address || 'N/A'}`);
      console.log(`  City: ${provider.city || 'N/A'}`);
      console.log(`  State: ${provider.state || 'N/A'}`);
      console.log(`  Pincode: ${provider.pincode || 'N/A'}`);

      // Verification Status
      console.log('\n✅ VERIFICATION:');
      console.log(`  Is Verified: ${provider.isVerified ? 'Yes' : 'No'}`);
      console.log(`  Email Verified: ${provider.isEmailVerified ? 'Yes' : 'No'}`);
      console.log(`  Phone Verified: ${provider.isPhoneVerified ? 'Yes' : 'No'}`);

      // Stats from Firebase Document
      console.log('\n📊 FIREBASE DOCUMENT STATS:');
      console.log(`  Total Earnings: ₹${provider.totalEarnings || 0}`);
      console.log(`  Completed Services: ${provider.completedServiceCount || 0}`);
      console.log(`  Cancellations: ${provider.cancellationCount || 0}`);
      console.log(`  Average Rating: ${provider.averageRating || 0}`);
      console.log(`  Total Ratings: ${provider.totalRatings || 0}`);

      // Services Offered
      console.log('\n🔧 SERVICES OFFERED:');
      if (provider.services && provider.services.length > 0) {
        provider.services.forEach(service => {
          console.log(`  - ${service}`);
        });
      } else {
        console.log('  None');
      }

      // Payment Info
      console.log('\n💳 PAYMENT INFORMATION:');
      console.log(`  Bank Name: ${provider.bankName || 'N/A'}`);
      console.log(`  Account Number: ${provider.accountNumber || 'N/A'}`);
      console.log(`  IFSC Code: ${provider.ifscCode || 'N/A'}`);
      console.log(`  Account Holder: ${provider.accountHolderName || 'N/A'}`);

      // Documents
      console.log('\n📄 DOCUMENTS:');
      console.log(`  Aadhaar Front: ${provider.aadhaarFront ? 'Uploaded' : 'Not uploaded'}`);
      console.log(`  Aadhaar Back: ${provider.aadhaarBack ? 'Uploaded' : 'Not uploaded'}`);

      // Timestamps
      console.log('\n⏰ TIMESTAMPS:');
      if (provider.createdAt) {
        const createdDate = provider.createdAt.toDate ? provider.createdAt.toDate() : new Date(provider.createdAt);
        console.log(`  Created: ${createdDate.toLocaleString()}`);
      } else {
        console.log(`  Created: N/A`);
      }
      if (provider.updatedAt) {
        const updatedDate = provider.updatedAt.toDate ? provider.updatedAt.toDate() : new Date(provider.updatedAt);
        console.log(`  Updated: ${updatedDate.toLocaleString()}`);
      } else {
        console.log(`  Updated: N/A`);
      }

      // All Fields
      console.log('\n🗂️  ALL DOCUMENT FIELDS:');
      const fields = Object.keys(provider).sort();
      fields.forEach(field => {
        if (!['id', 'createdAt', 'updatedAt', 'aadhaarFront', 'aadhaarBack'].includes(field)) {
          let value = provider[field];
          if (Array.isArray(value)) {
            value = `[${value.join(', ')}]`;
          } else if (typeof value === 'object' && value !== null) {
            value = JSON.stringify(value);
          }
          console.log(`  ${field}: ${value}`);
        }
      });

      // Find orders for this provider
      const providerOrders = orders.filter(order => order.serviceProviderId === provider.id);
      
      console.log(`\n📦 ORDERS FOR THIS PROVIDER: ${providerOrders.length}`);
      
      if (providerOrders.length > 0) {
        console.log('\n  Order Details:');
        providerOrders.forEach((order, index) => {
          console.log(`\n  Order ${index + 1}:`);
          console.log(`    ID: ${order.id}`);
          console.log(`    Service: ${order.serviceName || 'N/A'}`);
          console.log(`    Status: ${order.status}`);
          console.log(`    Amount: ₹${order.totalAmount || 0}`);
          console.log(`    Customer: ${order.userName || 'N/A'}`);
          if (order.createdAt) {
            const orderDate = order.createdAt.toDate ? order.createdAt.toDate() : new Date(order.createdAt);
            console.log(`    Created: ${orderDate.toLocaleString()}`);
          }
          if (order.rating) {
            console.log(`    Rating: ${order.rating}/5`);
          }
        });

        // Calculate real stats from orders
        const completedOrders = providerOrders.filter(o => o.status === 'completed');
        const acceptedOrders = providerOrders.filter(o => o.status === 'accepted');
        const cancelledOrders = providerOrders.filter(o => o.status === 'cancelled');
        const totalEarnings = completedOrders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
        const totalRatings = completedOrders.filter(o => o.rating).length;
        const avgRating = totalRatings > 0 
          ? (completedOrders.reduce((sum, order) => sum + (order.rating || 0), 0) / totalRatings).toFixed(1)
          : 0;

        console.log('\n📊 CALCULATED STATS FROM ORDERS:');
        console.log(`  Total Orders: ${providerOrders.length}`);
        console.log(`  Completed: ${completedOrders.length}`);
        console.log(`  Active/Accepted: ${acceptedOrders.length}`);
        console.log(`  Cancelled: ${cancelledOrders.length}`);
        console.log(`  Total Earnings: ₹${totalEarnings}`);
        console.log(`  Average Rating: ${avgRating}`);
        console.log(`  Total Ratings: ${totalRatings}`);

        console.log('\n⚠️  COMPARISON (Firebase Document vs Calculated):');
        console.log(`  Earnings: ₹${provider.totalEarnings || 0} vs ₹${totalEarnings} ${(provider.totalEarnings || 0) !== totalEarnings ? '❌ MISMATCH' : '✅'}`);
        console.log(`  Completed: ${provider.completedServiceCount || 0} vs ${completedOrders.length} ${(provider.completedServiceCount || 0) !== completedOrders.length ? '❌ MISMATCH' : '✅'}`);
        console.log(`  Cancelled: ${provider.cancellationCount || 0} vs ${cancelledOrders.length} ${(provider.cancellationCount || 0) !== cancelledOrders.length ? '❌ MISMATCH' : '✅'}`);
        console.log(`  Avg Rating: ${provider.averageRating || 0} vs ${avgRating} ${(provider.averageRating || 0) !== parseFloat(avgRating) ? '❌ MISMATCH' : '✅'}`);
      } else {
        console.log('  No orders found for this provider');
      }
    }

    console.log('\n' + '='.repeat(80));
    console.log('ANALYSIS COMPLETE');
    console.log('='.repeat(80) + '\n');

    // Summary
    console.log('📈 SUMMARY:');
    console.log(`  Total Providers: ${providers.length}`);
    console.log(`  Total Orders: ${orders.length}`);
    const providersWithOrders = providers.filter(p => 
      orders.some(o => o.serviceProviderId === p.id)
    ).length;
    console.log(`  Providers with Orders: ${providersWithOrders}`);
    console.log(`  Providers without Orders: ${providers.length - providersWithOrders}`);

  } catch (error) {
    console.error('Error analyzing service providers:', error);
  }

  process.exit(0);
}

// Run the analysis
analyzeServiceProviders();
