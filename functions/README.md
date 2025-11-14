# Firebase Cloud Functions for RAPSAPP

This directory contains Firebase Cloud Functions for automated order management.

## Functions

### 1. cancelExpiredOrders (Scheduled Function)
**Purpose**: Automatically cancel orders that exceed their scheduled date/time without confirmation.

**Schedule**: Runs every 1 hour

**What it does**:
- Checks all orders with status 'placed' or 'pending'
- Compares scheduled date/time with current time
- Cancels orders that have exceeded their booking time
- Marks them with:
  - status: 'cancelled'
  - cancelReason: "Order automatically cancelled due to expired booking time..."
  - cancelledBy: 'system'
  - cancelledFrom: 'company'
  - autoCancel: true
- Sends notification to user

**Timezone**: Asia/Kolkata (modify in code if needed)

### 2. manualCancelExpiredOrders (HTTP Function)
**Purpose**: Manually trigger the cancellation check (useful for testing).

**Endpoint**: `https://<region>-<project-id>.cloudfunctions.net/manualCancelExpiredOrders`

**Authorization**: Requires Bearer token in Authorization header

**Response**:
```json
{
  "success": true,
  "message": "Successfully cancelled X expired orders",
  "checkedOrders": 10,
  "cancelledOrders": [
    {
      "orderId": "abc123",
      "scheduledDateTime": "2024-11-01T10:00:00Z",
      "customerName": "John Doe"
    }
  ],
  "timestamp": "2024-11-04T12:00:00Z"
}
```

### 3. updateCodToPas (HTTP Function)
**Purpose**: Update existing orders from 'cod' to 'pas' payment method.

**Endpoint**: `https://<region>-<project-id>.cloudfunctions.net/updateCodToPas`

**Authorization**: Requires Bearer token in Authorization header

**Usage**: Run once to update all existing orders

### 4. getOrderStats (HTTP Function)
**Purpose**: Get statistics about orders.

**Endpoint**: `https://<region>-<project-id>.cloudfunctions.net/getOrderStats`

**Response**:
```json
{
  "total": 100,
  "placed": 20,
  "pending": 15,
  "confirmed": 30,
  "completed": 25,
  "cancelled": 10,
  "autoCancelled": 5,
  "pasOrders": 80,
  "codOrders": 20
}
```

## Setup

### 1. Install Dependencies
```bash
cd functions
npm install
```

### 2. Deploy Functions
```bash
firebase deploy --only functions
```

### 3. Deploy Specific Function
```bash
firebase deploy --only functions:cancelExpiredOrders
firebase deploy --only functions:manualCancelExpiredOrders
firebase deploy --only functions:updateCodToPas
```

### 4. View Logs
```bash
firebase functions:log
```

### 5. Test Locally
```bash
cd functions
npm run serve
```

## Testing

### Test Manual Cancel Function
```bash
curl -X POST \
  https://<region>-<project-id>.cloudfunctions.net/manualCancelExpiredOrders \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Test COD to PAS Update
```bash
curl -X POST \
  https://<region>-<project-id>.cloudfunctions.net/updateCodToPas \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Get Order Stats
```bash
curl https://<region>-<project-id>.cloudfunctions.net/getOrderStats
```

## Order Cancellation Logic

### Date/Time Sources (Priority Order):
1. `order.bookingDate` - ISO string format
2. `order.scheduling.date` + `order.scheduling.time`
3. `order.preferredDate` + `order.preferredTime`

### Cancellation Criteria:
- Order status must be 'placed' or 'pending'
- Scheduled date/time must be in the past
- Not already cancelled or completed

### Cancelled Order Fields:
```javascript
{
  status: 'cancelled',
  cancelledAt: Timestamp,
  cancelReason: 'Order automatically cancelled due to expired booking time. Service was not confirmed by the company within the scheduled time window.',
  cancelledBy: 'system',
  cancelledFrom: 'company',
  autoCancel: true,
  updatedAt: Timestamp
}
```

### User Notification:
- Stored in `notifications` collection
- Type: 'order_cancelled'
- Includes order ID and reason
- Marked as unread for user to see

## Environment Variables

Set these in Firebase Console > Functions > Configuration:

```bash
# Not required for current implementation, but useful for future enhancements
firebase functions:config:set email.service="gmail"
firebase functions:config:set email.user="your-email@gmail.com"
firebase functions:config:set email.password="your-app-password"
```

## Customization

### Change Schedule Frequency:
Edit the schedule in `index.js`:
```javascript
exports.cancelExpiredOrders = functions.pubsub
  .schedule('every 30 minutes') // Change this
  .timeZone('Asia/Kolkata')
  .onRun(async (context) => { ... });
```

### Change Timezone:
```javascript
.timeZone('America/New_York') // Your timezone
```

### Modify Cancellation Message:
Edit the `cancelReason` in the batch update:
```javascript
cancelReason: 'Your custom message here'
```

## Monitoring

### Check Function Execution:
1. Go to Firebase Console
2. Functions > Logs
3. Filter by function name

### View Cancelled Orders:
```javascript
db.collection('orders')
  .where('autoCancel', '==', true)
  .get()
```

### Check Notifications:
```javascript
db.collection('notifications')
  .where('type', '==', 'order_cancelled')
  .get()
```

## Troubleshooting

### Function Not Running:
1. Check if function is deployed: `firebase functions:list`
2. Check logs: `firebase functions:log`
3. Verify schedule is active in Firebase Console

### Orders Not Being Cancelled:
1. Check order status (must be 'placed' or 'pending')
2. Verify date/time format in orders
3. Check timezone settings
4. View function logs for errors

### Authorization Errors (HTTP Functions):
- Ensure Authorization header is included
- Format: `Authorization: Bearer YOUR_TOKEN`
- Get token from Firebase Admin SDK or Firebase Auth

## Security

### Firestore Rules:
Update your `firestore.rules` to allow system updates:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (request.auth.token.admin == true || request.auth.uid == resource.data.userId);
      // Allow Cloud Functions to update
      allow update: if request.auth.token.admin == true;
    }
    
    match /notifications/{notificationId} {
      allow read: if request.auth != null && 
        (request.auth.uid == resource.data.userId || request.auth.token.admin == true);
      allow write: if request.auth.token.admin == true;
    }
  }
}
```

## Cost Optimization

### Estimated Costs:
- Scheduled function (hourly): ~730 invocations/month
- Free tier: 2M invocations/month
- Well within free tier limits

### To Reduce Costs Further:
1. Increase schedule interval (e.g., every 2 hours)
2. Add early exit conditions
3. Use batch operations (already implemented)

## Next Steps

1. Deploy the functions:
   ```bash
   firebase deploy --only functions
   ```

2. Test with manual trigger first

3. Monitor logs for first few hours

4. Adjust schedule as needed

5. Set up email alerts for failed functions (optional)

## Support

For issues or questions:
1. Check Firebase Console > Functions > Logs
2. Review this README
3. Check Firebase Functions documentation
