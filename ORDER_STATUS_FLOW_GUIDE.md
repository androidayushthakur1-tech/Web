# 📋 Order Status Flow - Complete Guide

## 🔄 Order Status Lifecycle

Your RAPSAPP uses 7 main order statuses. Here's the complete flow:

### **Status Order:**
```
pending → placed → confirmed → active/in-progress → completed
          ↓
      cancelled
```

---

## 📊 Detailed Status Breakdown

### 1️⃣ **PENDING** (Yellow Badge)
- **When**: Order is created but payment is not yet completed (PhonePe payment initiated)
- **Display**: "Pending"
- **Color**: Yellow
- **Actions Available**: None (waiting for payment)
- **Next Status**: `placed` (after payment success) or `cancelled` (if payment fails)

### 2️⃣ **PLACED** (Gray/Blue Badge)
- **When**: Payment is completed and order is placed successfully
- **Display**: "Requested" (for users), "Placed" (for admin)
- **Color**: Blue/Gray
- **Who Sees It**: 
  - Customer sees: "Requested"
  - Admin sees: "Placed"
- **Actions Available**:
  - Customer: Can cancel order
  - Admin: Can assign service provider, confirm order, or cancel
- **Next Status**: `confirmed` (admin assigns provider) or `cancelled`

### 3️⃣ **CONFIRMED** (Indigo Badge)
- **When**: Admin/Provider confirms the order and assigns a service provider
- **Display**: "Confirmed"
- **Color**: Indigo/Blue
- **Timeline**: Shows "Order Confirmed" with timestamp
- **Who Sees It**: Both customer and admin
- **Actions Available**:
  - Admin: Can start service (move to active)
  - Customer: Can view provider details
- **Next Status**: `active` or `in-progress`

### 4️⃣ **ACTIVE / IN-PROGRESS** (Purple Badge)
- **When**: Service provider has started the service
- **Display**: "In Progress"
- **Color**: Purple
- **Timeline**: Shows "Service Started" with timestamp
- **Who Sees It**: Both customer and admin
- **Service Provider Info**: Displayed (name, phone)
- **Actions Available**:
  - Admin: Can mark as completed, add additional charges
  - Customer: Can track service progress
- **Next Status**: `completed`
- **Note**: `in-progress` and `active` are treated the same (backward compatibility)

### 5️⃣ **COMPLETED** (Green Badge)
- **When**: Service is finished by the provider
- **Display**: "Completed"
- **Color**: Green
- **Timeline**: Shows "Service Completed" with timestamp
- **Who Sees It**: Both customer and admin
- **Actions Available**:
  - Customer: Can download invoice (if fully paid), rebook, give feedback
  - Admin: View final details
- **Payment**: 
  - If PAS (Pay After Service): Shows "Pay Now" button
  - If prepaid: Shows invoice download button
- **Next Status**: Final status (no changes)

### 6️⃣ **CANCELLED** (Red Badge)
- **When**: Order is cancelled by customer, admin, or provider
- **Display**: "Cancelled"
- **Color**: Red
- **Sub-types**:
  - `cancelledByUser` (Orange)
  - `cancelledByProvider` (Pink)
- **Who Sees It**: Both customer and admin
- **Actions Available**: Rebook only
- **Next Status**: Final status (no changes)

---

## 💳 Payment Method Flows

### **Scenario 1: PhonePe Payment (Online Payment)**

```
Customer Checkout with PhonePe
         ↓
Order Created with status: "pending"
         ↓
PhonePe Payment Gateway Opens
         ↓
Payment Successful ✅
         ↓
Cloud Function Updates: status → "placed"
                        payment.status → "completed"
         ↓
Customer sees: "Requested" (Blue/Gray)
Admin sees: "Placed" (Blue)
         ↓
Admin assigns provider & confirms
         ↓
Status → "confirmed" (Indigo)
Customer sees provider details
         ↓
Provider starts service
         ↓
Status → "active" / "in-progress" (Purple)
Timeline shows "Service Started"
         ↓
Provider completes service
         ↓
Status → "completed" (Green)
Timeline shows "Service Completed"
         ↓
✅ Invoice button appears (fully paid)
Customer can download invoice
```

**What Customer Sees:**
- ✅ Order placed
- ✅ Payment completed
- ✅ "Requested" status
- ✅ Wait for confirmation
- ✅ Provider assigned notification
- ✅ "In Progress" when service starts
- ✅ "Completed" when done
- ✅ Download Invoice button

**What Admin Sees:**
- ✅ Order ID
- ✅ "Placed" status
- ✅ Assign provider button
- ✅ Confirm button
- ✅ Start service button
- ✅ Complete service button
- ✅ View invoice

---

### **Scenario 2: PAS (Pay After Service)**

```
Customer Checkout with PAS
         ↓
Order Created with status: "placed"
                           payment.status: "pending"
                           payment.method: "pas"
         ↓
Customer sees: "Requested" (Blue/Gray)
Payment Status: "₹299 Pending" (Yellow)
         ↓
Admin assigns provider & confirms
         ↓
Status → "confirmed" (Indigo)
         ↓
Provider starts service
         ↓
Status → "active" / "in-progress" (Purple)
         ↓
Provider completes service
(May add additional charges)
         ↓
Status → "completed" (Green)
Payment Status: Still "Pending" ⚠️
         ↓
Customer sees "Pay Now" button (Orange)
Amount Due: ₹299 (or more if additional charges)
         ↓
Customer clicks "Pay Now"
         ↓
PhonePe payment for pending amount
         ↓
Payment Successful ✅
         ↓
Payment Status: "Fully Paid" (Green)
         ↓
✅ Invoice button appears
Customer can download invoice
```

**What Customer Sees:**
- ✅ Order placed
- ⚠️ Payment: "₹299 Pending"
- ✅ "Requested" status
- ✅ Provider assigned
- ✅ "In Progress" when service starts
- ✅ "Completed" when done
- ⚠️ Orange "Pay Now" button
- ✅ After payment: Download Invoice button

**What Admin Sees:**
- ✅ Order ID
- ✅ "Placed" status
- ⚠️ Payment method: "PAS"
- ✅ Can add additional charges
- ✅ After service: Unpaid amount shown
- ✅ After customer pays: Fully paid

---

## 🎯 Key Features

### **Timeline Display**
Every order shows a timeline with dates and times:
- 🔵 **Order Placed**: Dec 27, 2025 at 3:56 PM
- 🟣 **Order Confirmed**: Dec 27, 2025 at 4:10 PM
- 🟣 **Service Started**: Dec 27, 2025 at 5:00 PM
- 🟢 **Service Completed**: Dec 27, 2025 at 6:30 PM

### **Invoice Rules**
Invoice download button appears ONLY when:
1. ✅ Order status is "completed"
2. ✅ Payment is fully completed
3. ✅ No pending amount

If any payment is pending:
- ❌ Invoice button is disabled (gray)
- ⚠️ Tooltip says: "Complete payment to download invoice"

### **Additional Charges**
Admin can add additional charges when:
- Order status is "active" or "completed"
- Example: Extra materials, extra time, etc.
- Customer sees breakdown in order details
- If PAS: Added to pending amount
- If prepaid: Shows as additional charge (customer pays separately)

---

## 🔧 Technical Details

### **Database Structure (Firestore)**

```javascript
orders/{orderId} = {
  id: "PS-00019",
  status: "in-progress",  // or "active", "placed", "confirmed", "completed"
  userId: "customer_user_id",
  
  // Payment
  payment: {
    method: "PAS" | "phonepe" | "card",
    status: "pending" | "completed",
    subtotal: 299,
    total: 299,
    paidAmount: 0  // Tracks how much has been paid
  },
  
  // Service Provider
  providerName: "Ayush Thakur",
  providerPhone: "9418983461",
  providerEmail: "ayushthakur83461@gmail.com",
  
  // Timestamps
  createdAt: "2025-12-27T10:26:00.000Z",
  confirmedAt: "2025-12-27T10:30:00.000Z",
  serviceStartTime: "2025-12-27T15:56:54.000Z",  // or startedAt
  serviceCompletedTime: null,  // or completedAt
  
  // Scheduling
  scheduling: {
    date: "2025-12-27",
    time: "09:00"
  },
  
  // Additional
  additionalCharges: [
    { description: "Extra materials", amount: 50 }
  ],
  finalAmount: 349  // subtotal + additional charges
}
```

### **Status Mapping**
The code now handles both old and new status names:
- `in-progress` = `active` (shown as "In Progress")
- Both work the same way

---

## 📱 User Interface

### **Customer View (Account Page)**
```
┌─────────────────────────────────────┐
│ #PS-00019  [In Progress] [Paid]    │
│ Dec 26                  ₹299        │
├─────────────────────────────────────┤
│ Services:                           │
│ • Tap Repair & Installation         │
│   Qty: 1  ₹299  30 min             │
├─────────────────────────────────────┤
│ Address:                            │
│ Prem Pankaj                        │
│ 9418805533                         │
│ 22, 3, Ghumarwin, 174021          │
├─────────────────────────────────────┤
│ Service Provider:                   │
│ 👤 Ayush Thakur                     │
│ 📞 9418983461                       │
│                                     │
│ Timeline:                           │
│ 🔵 Order Placed: Dec 27 at 3:56 PM │
│ 🟣 Confirmed: Dec 27 at 4:10 PM    │
│ 🟣 Started: Dec 27 at 5:00 PM      │
├─────────────────────────────────────┤
│ Subtotal:           ₹299           │
│ Total:              ₹299           │
│ Payment Status: ₹299 Pending ⚠️    │
├─────────────────────────────────────┤
│ [Rebook] [Invoice] [Share]         │
└─────────────────────────────────────┘
```

### **Admin View**
```
Order #PS-00019
Status: [In Progress] (Purple)
Payment: [Pending] (Yellow)

Actions:
- Complete Service
- Add Additional Charges
- Cancel Order
```

---

## ✅ Fixed Issues

1. ✅ **Status Display**: "in-progress" now shows as "In Progress" (not "Requested")
2. ✅ **Timeline**: Shows complete timeline with dates AND times
3. ✅ **Invoice Button**: Only appears when service is completed
4. ✅ **Payment Status**: Clearly shows pending vs. paid
5. ✅ **Backward Compatibility**: Both "active" and "in-progress" work

---

## 🚀 Next Steps for You

To ensure consistency, run this Firebase query to update old orders:

```javascript
// In Firebase Console or Cloud Function
orders.where('status', '==', 'in-progress').get().then(snapshot => {
  snapshot.forEach(doc => {
    doc.ref.update({ status: 'active' });
  });
});
```

This will standardize all statuses to use "active" instead of "in-progress".

---

## 📞 Support
For any issues with order status flow, check:
1. Firebase order document status field
2. payment.status field
3. Timeline timestamps (confirmedAt, startedAt, completedAt)

---

**Last Updated**: December 27, 2025
**Version**: 2.0
