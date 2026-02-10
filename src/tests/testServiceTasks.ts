/**
 * Service Task System - Quick Test
 * 
 * Run this to verify the task creation system works
 */

import { createServiceTasksFromOrder } from '../utils/serviceTaskManager';
import type { CartItem } from '../contexts/CartContext';

// Mock cart items for testing
const mockCartItems: CartItem[] = [
  {
    id: 'plumbing-001',
    name: 'Kitchen Sink Repair',
    price: 1000,
    duration: '60 mins',
    image: '/images/plumbing.jpg',
    quantity: 1,
    date: '2026-01-15',
    time: '10:00 AM',
    category: 'Plumbing',
    addons: [
      { id: 'addon-1', name: 'Parts Replacement', price: 200, duration: '15 mins' }
    ]
  },
  {
    id: 'plumbing-002',
    name: 'Bathroom Pipe Installation',
    price: 1500,
    duration: '90 mins',
    image: '/images/plumbing.jpg',
    quantity: 2,
    date: '2026-01-15',
    time: '11:30 AM',
    category: 'Plumbing',
  }
];

const mockAddress = {
  fullName: 'Test Customer',
  phone: '9876543210',
  email: 'test@example.com',
  houseNumber: 'B10',
  streetAddress: 'IIT Mandi North Campus',
  city: 'Mandi',
  state: 'Himachal Pradesh',
  pincode: '175005',
  landmark: 'Near Library'
};

export async function testTaskCreation() {
  console.log('🧪 Testing Service Task Creation...\n');
  
  try {
    const tasks = await createServiceTasksFromOrder(
      'TEST-ORDER-001',
      'test-customer-123',
      'Test Customer',
      mockCartItems,
      mockAddress,
      2700 // total amount
    );
    
    console.log(`✅ Created ${tasks.length} service tasks`);
    console.log('\n📋 Task Details:\n');
    
    tasks.forEach((task, index) => {
      console.log(`Task ${index + 1}:`);
      console.log(`  - ID: ${task.taskId}`);
      console.log(`  - Service: ${task.serviceName}`);
      console.log(`  - Category: ${task.serviceCategory}`);
      console.log(`  - Date: ${task.date}`);
      console.log(`  - Time: ${task.timeSlot}`);
      console.log(`  - Duration: ${task.serviceDuration} mins`);
      console.log(`  - Provider Payout: ₹${task.payoutAmount}`);
      console.log(`  - Platform Fee: ₹${task.platformFee}`);
      console.log(`  - Quantity: ${task.quantity}`);
      
      if (task.addons && task.addons.length > 0) {
        console.log(`  - Add-ons:`);
        task.addons.forEach(addon => {
          console.log(`    • ${addon.name} - ₹${addon.price}`);
        });
      }
      
      if (task.relatedTaskIds && task.relatedTaskIds.length > 0) {
        console.log(`  - 🔗 Related Tasks: ${task.relatedTaskIds.length}`);
        console.log(`  - Is Group Booking: ${task.isGroupBooking ? 'Yes' : 'No'}`);
      }
      
      console.log('');
    });
    
    // Check for grouping opportunities
    const groupedTasks = tasks.filter(t => t.isGroupBooking);
    if (groupedTasks.length > 0) {
      console.log('🎯 Smart Grouping Detected!');
      console.log(`   ${groupedTasks.length} tasks can be offered as a group to providers`);
      
      const totalPayout = groupedTasks.reduce((sum, t) => sum + t.payoutAmount, 0);
      console.log(`   Combined Earnings: ₹${totalPayout}`);
    }
    
    console.log('\n✅ Test completed successfully!');
    return tasks;
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    throw error;
  }
}

// Usage example:
// import { testTaskCreation } from './tests/testServiceTasks';
// testTaskCreation();
