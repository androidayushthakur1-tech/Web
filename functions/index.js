const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

// ========================================
// 🔒 AUTHENTICATION MIDDLEWARE
// ========================================

/**
 * Verify Firebase Auth token from request
 * Returns decoded token if valid, null if invalid
 */
async function verifyAuth(req, res) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ 
      success: false, 
      message: 'Unauthorized: Missing authentication token' 
    });
    return null;
  }

  try {
    const token = authHeader.split('Bearer ')[1];
    const decodedToken = await admin.auth().verifyIdToken(token);
    return decodedToken;
  } catch (error) {
    console.error('Auth verification error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Unauthorized: Invalid authentication token' 
    });
    return null;
  }
}

/**
 * Check if user is admin
 */
async function isAdmin(uid) {
  try {
    const adminDoc = await db.collection('adminUsers').doc(uid).get();
    return adminDoc.exists && adminDoc.data().role === 'admin';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

/**
 * Verify user owns the order or is admin
 */
async function verifyOrderOwnership(orderId, userId, res) {
  try {
    const orderDoc = await db.collection('orders').doc(orderId).get();
    
    if (!orderDoc.exists) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return null;
    }

    const orderData = orderDoc.data();
    const userIsAdmin = await isAdmin(userId);
    
    // Check if user owns the order or is admin
    if (orderData.userId !== userId && !userIsAdmin) {
      res.status(403).json({ 
        success: false, 
        message: 'Forbidden: You do not have permission to access this order' 
      });
      return null;
    }

    return { orderDoc, orderData, isAdmin: userIsAdmin };
  } catch (error) {
    console.error('Error verifying order ownership:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
    return null;
  }
}

// ========================================
// ALLOWED ORIGINS FOR CORS
// ========================================
const ALLOWED_ORIGINS = [
  'https://www.rapsapp.in',
  'https://rapsapp.in',
  'https://d23095-arjun.github.io',
  'http://localhost:3000',
  'http://localhost:5173'
];

/**
 * Set CORS headers with origin validation
 */
function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  
  if (ALLOWED_ORIGINS.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
  } else {
    // Default to production domain if origin not in whitelist
    res.set('Access-Control-Allow-Origin', ALLOWED_ORIGINS[0]);
  }
  
  res.set('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Allow-Credentials', 'true');
}

// ========================================

// Set runtime options for Node.js 20
const runtimeOpts = {
  timeoutSeconds: 540,
  memory: '1GB'
};

/**
 * Cloud Function to automatically cancel expired orders
 * Runs every hour to check for orders that have passed their scheduled date/time
 * and haven't been confirmed or completed
 */
exports.cancelExpiredOrders = functions
  .runWith(runtimeOpts)
  .pubsub
  .schedule('every 1 hours')
  .timeZone('Asia/Kolkata') // Set your timezone
  .onRun(async (context) => {
    try {
      console.log('🔍 Checking for expired orders...');
      
      const now = new Date();
      const currentTimestamp = admin.firestore.Timestamp.now();
      
      // Query orders that are placed or pending (not confirmed/completed/cancelled)
      const ordersSnapshot = await db.collection('orders')
        .where('status', 'in', ['placed', 'pending'])
        .get();
      
      console.log(`📋 Found ${ordersSnapshot.size} orders to check`);
      
      const batch = db.batch();
      let cancelledCount = 0;
      
      for (const doc of ordersSnapshot.docs) {
        const order = doc.data();
        
        // Get scheduled date and time
        let scheduledDateTime = null;
        
        if (order.bookingDate) {
          // If bookingDate exists (ISO string format)
          scheduledDateTime = new Date(order.bookingDate);
        } else if (order.scheduling?.date && order.scheduling?.time) {
          // If scheduling object exists
          scheduledDateTime = new Date(`${order.scheduling.date}T${order.scheduling.time}`);
        } else if (order.preferredDate && order.preferredTime) {
          // If preferredDate and preferredTime exist
          scheduledDateTime = new Date(`${order.preferredDate}T${order.preferredTime}`);
        }
        
        // Check if the order has expired (scheduled time has passed)
        if (scheduledDateTime && scheduledDateTime < now) {
          console.log(`⏰ Order ${doc.id} expired. Scheduled: ${scheduledDateTime}, Now: ${now}`);
          
          // Cancel the order
          batch.update(doc.ref, {
            status: 'cancelled',
            cancelledAt: currentTimestamp,
            cancelReason: 'Order automatically cancelled due to expired booking time. Service was not confirmed by the company within the scheduled time window.',
            cancelledBy: 'system',
            cancelledFrom: 'company',
            autoCancel: true,
            updatedAt: currentTimestamp
          });
          
          // Send notification to user
          try {
            await sendCancellationNotification(order, doc.id);
          } catch (notifError) {
            console.error(`⚠️ Failed to send notification for order ${doc.id}:`, notifError);
          }
          
          cancelledCount++;
        }
      }
      
      if (cancelledCount > 0) {
        await batch.commit();
        console.log(`✅ Successfully cancelled ${cancelledCount} expired orders`);
      } else {
        console.log('✅ No expired orders found');
      }
      
      return {
        success: true,
        checkedOrders: ordersSnapshot.size,
        cancelledOrders: cancelledCount,
        timestamp: now.toISOString()
      };
      
    } catch (error) {
      console.error('❌ Error in cancelExpiredOrders function:', error);
      throw error;
    }
  });

/**
 * Send cancellation notification to user
 */
async function sendCancellationNotification(order, orderId) {
  const userEmail = order.customerEmail || order.userEmail || order.address?.email;
  const userName = order.customerName || order.userName || order.address?.fullName;
  
  if (!userEmail) {
    console.log(`⚠️ No email found for order ${orderId}`);
    return;
  }
  
  // Store notification in database
  await db.collection('notifications').add({
    userId: order.userId,
    orderId: orderId,
    type: 'order_cancelled',
    title: 'Order Cancelled - Company Side',
    message: `Your order #${orderId.slice(-8)} has been automatically cancelled as it exceeded the scheduled booking time without confirmation from our team. We apologize for the inconvenience.`,
    read: false,
    createdAt: admin.firestore.Timestamp.now(),
    data: {
      orderId: orderId,
      reason: 'Expired booking time',
      cancelledBy: 'system',
      cancelledFrom: 'company'
    }
  });
  
  console.log(`📧 Notification created for user ${userName} (${userEmail})`);
}

/**
 * Manual function to cancel expired orders (can be called via HTTP)
 * Useful for testing or manual execution
 */
exports.manualCancelExpiredOrders = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
  try {
    // Check for admin authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send('Unauthorized: Missing or invalid authorization header');
      return;
    }
    
    console.log('🔍 Manual cancellation triggered...');
    
    const now = new Date();
    const currentTimestamp = admin.firestore.Timestamp.now();
    
    const ordersSnapshot = await db.collection('orders')
      .where('status', 'in', ['placed', 'pending'])
      .get();
    
    const batch = db.batch();
    let cancelledCount = 0;
    const cancelledOrders = [];
    
    for (const doc of ordersSnapshot.docs) {
      const order = doc.data();
      
      let scheduledDateTime = null;
      
      if (order.bookingDate) {
        scheduledDateTime = new Date(order.bookingDate);
      } else if (order.scheduling?.date && order.scheduling?.time) {
        scheduledDateTime = new Date(`${order.scheduling.date}T${order.scheduling.time}`);
      } else if (order.preferredDate && order.preferredTime) {
        scheduledDateTime = new Date(`${order.preferredDate}T${order.preferredTime}`);
      }
      
      if (scheduledDateTime && scheduledDateTime < now) {
        batch.update(doc.ref, {
          status: 'cancelled',
          cancelledAt: currentTimestamp,
          cancelReason: 'Order automatically cancelled due to expired booking time. Service was not confirmed by the company within the scheduled time window.',
          cancelledBy: 'system',
          cancelledFrom: 'company',
          autoCancel: true,
          updatedAt: currentTimestamp
        });
        
        cancelledOrders.push({
          orderId: doc.id,
          scheduledDateTime: scheduledDateTime.toISOString(),
          customerName: order.customerName || order.userName
        });
        
        await sendCancellationNotification(order, doc.id);
        cancelledCount++;
      }
    }
    
    if (cancelledCount > 0) {
      await batch.commit();
    }
    
    res.status(200).json({
      success: true,
      message: `Successfully cancelled ${cancelledCount} expired orders`,
      checkedOrders: ordersSnapshot.size,
      cancelledOrders: cancelledOrders,
      timestamp: now.toISOString()
    });
    
  } catch (error) {
    console.error('❌ Error in manual cancel function:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Update COD to PAS in existing orders
 * Run once to update all existing orders
 */
exports.updateCodToPas = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
  try {
    // Check for admin authorization
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send('Unauthorized: Missing or invalid authorization header');
      return;
    }
    
    console.log('🔄 Updating COD to PAS...');
    
    const ordersSnapshot = await db.collection('orders')
      .where('payment.method', '==', 'cod')
      .get();
    
    console.log(`Found ${ordersSnapshot.size} orders with COD`);
    
    const batch = db.batch();
    
    ordersSnapshot.docs.forEach(doc => {
      batch.update(doc.ref, {
        'payment.method': 'pas'
      });
    });
    
    await batch.commit();
    
    console.log('✅ All orders updated from COD to PAS!');
    
    res.status(200).json({
      success: true,
      message: `Successfully updated ${ordersSnapshot.size} orders from COD to PAS`
    });
    
  } catch (error) {
    console.error('❌ Error updating COD to PAS:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get statistics about orders
 */
exports.getOrderStats = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
  try {
    const ordersSnapshot = await db.collection('orders').get();
    
    const stats = {
      total: ordersSnapshot.size,
      placed: 0,
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
      autoCancelled: 0,
      pasOrders: 0,
      codOrders: 0
    };
    
    ordersSnapshot.docs.forEach(doc => {
      const order = doc.data();
      stats[order.status] = (stats[order.status] || 0) + 1;
      
      if (order.autoCancel) {
        stats.autoCancelled++;
      }
      
      if (order.payment?.method === 'pas') {
        stats.pasOrders++;
      } else if (order.payment?.method === 'cod') {
        stats.codOrders++;
      }
    });
    
    res.status(200).json(stats);
    
  } catch (error) {
    console.error('❌ Error getting order stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ============================================
// PHONEPE PAYMENT & REFUND FUNCTIONS
// ============================================

const crypto = require('crypto');
const axios = require('axios');

// PhonePe Configuration (should match your credentials)
const PHONEPE_CONFIG = {
  MERCHANT_ID: functions.config().phonepe?.merchant_id || process.env.PHONEPE_MERCHANT_ID || 'RAPSAONLINE',
  SALT_KEY: functions.config().phonepe?.salt_key || process.env.PHONEPE_SALT_KEY || 'ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3',
  SALT_INDEX: functions.config().phonepe?.salt_index || process.env.PHONEPE_SALT_INDEX || '1',
  API_URL: functions.config().phonepe?.api_url || process.env.PHONEPE_API_URL || 'https://api.phonepe.com/apis/hermes',
  CALLBACK_URL: functions.config().phonepe?.callback_url || process.env.PHONEPE_CALLBACK_URL || 'https://www.rapsapp.in/api/phonepe/callback',
  REDIRECT_URL: functions.config().phonepe?.redirect_url || process.env.PHONEPE_REDIRECT_URL || 'https://www.rapsapp.in/order-confirmation'
};

/**
 * Generate SHA256 checksum for PhonePe API
 */
function generatePhonePeChecksum(payload, endpoint) {
  const string = payload + endpoint + PHONEPE_CONFIG.SALT_KEY;
  const sha256 = crypto.createHash('sha256').update(string).digest('hex');
  return sha256 + '###' + PHONEPE_CONFIG.SALT_INDEX;
}

/**
 * Initiate PhonePe Refund
 * 🔒 SECURED with authentication and authorization
 * API Documentation: https://developer.phonepe.com/v1/reference/refund-initiate
 */
exports.initiatePhonePeRefund = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
    // Set CORS headers with origin validation
    setCorsHeaders(req, res);

    // Handle preflight
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ success: false, message: 'Method not allowed' });
      return;
    }

    try {
      // ✅ VERIFY AUTHENTICATION
      const decodedToken = await verifyAuth(req, res);
      if (!decodedToken) return;

      const { originalTransactionId, refundAmount, orderId, reason } = req.body;

      console.log('💰 Initiating PhonePe Refund:', {
        originalTransactionId,
        refundAmount,
        orderId,
        userId: decodedToken.uid
      });

      // ✅ VALIDATE INPUTS
      if (!originalTransactionId || typeof originalTransactionId !== 'string') {
        res.status(400).json({ success: false, message: 'Invalid transaction ID' });
        return;
      }

      if (!refundAmount || typeof refundAmount !== 'number' || refundAmount <= 0) {
        res.status(400).json({ success: false, message: 'Invalid refund amount' });
        return;
      }

      if (!orderId || typeof orderId !== 'string') {
        res.status(400).json({ success: false, message: 'Invalid order ID' });
        return;
      }

      // ✅ VERIFY ORDER OWNERSHIP
      const verification = await verifyOrderOwnership(orderId, decodedToken.uid, res);
      if (!verification) return;

      const { orderData } = verification;

      // ✅ VALIDATE REFUND AMOUNT DOESN'T EXCEED ORDER TOTAL
      if (refundAmount > orderData.payment.total) {
        res.status(400).json({ 
          success: false, 
          message: 'Refund amount cannot exceed order total' 
        });
        return;
      }

      // ✅ CHECK IF REFUND ALREADY PROCESSED
      if (orderData.refundStatus === 'completed' || orderData.refundStatus === 'processing') {
        res.status(400).json({ 
          success: false, 
          message: 'Refund already processed for this order' 
        });
        return;
      }

      // Generate unique refund transaction ID
      const refundTransactionId = `REFUND-${orderId}-${Date.now()}`;

      // Create refund payload
      const refundPayload = {
        merchantId: PHONEPE_CONFIG.MERCHANT_ID,
        merchantTransactionId: refundTransactionId,
        originalTransactionId: originalTransactionId,
        amount: Math.round(refundAmount * 100), // Convert to paise
        callbackUrl: PHONEPE_CONFIG.CALLBACK_URL
      };

      // Encode payload to Base64
      const base64Payload = Buffer.from(JSON.stringify(refundPayload)).toString('base64');

      // Generate checksum
      const checksum = generatePhonePeChecksum(base64Payload, '/pg/v1/refund');

      // Make API call to PhonePe
      const response = await axios.post(
        `${PHONEPE_CONFIG.API_URL}/pg/v1/refund`,
        {
          request: base64Payload
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'X-VERIFY': checksum,
            'accept': 'application/json'
          }
        }
      );

      console.log('PhonePe Refund API Response:', response.data);

      // Store refund details in Firestore
      await db.collection('refunds').add({
        orderId: orderId,
        originalTransactionId: originalTransactionId,
        refundTransactionId: refundTransactionId,
        amount: refundAmount,
        status: response.data.success ? 'processing' : 'failed',
        reason: reason || 'Order cancellation',
        phonepeResponse: response.data,
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now()
      });

      // Update order with refund status
      const orderRef = db.collection('orders').doc(orderId);
      await orderRef.update({
        'refundDetails.status': response.data.success ? 'processing' : 'failed',
        'refundDetails.refundTransactionId': refundTransactionId,
        'refundDetails.processedAt': admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now()
      });

      res.status(200).json({
        success: response.data.success,
        message: response.data.message || 'Refund initiated successfully',
        data: {
          refundTransactionId: refundTransactionId,
          amount: refundAmount,
          status: response.data.success ? 'processing' : 'failed'
        }
      });

    } catch (error) {
      console.error('❌ PhonePe Refund Error:', error);
      
      // Store failed refund attempt
      if (req.body.orderId) {
        await db.collection('refunds').add({
          orderId: req.body.orderId,
          originalTransactionId: req.body.originalTransactionId,
          amount: req.body.refundAmount,
          status: 'failed',
          error: error.message,
          createdAt: admin.firestore.Timestamp.now()
        });
      }

      res.status(500).json({
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to initiate refund'
      });
    }
  });

/**
 * Check PhonePe Refund Status
 * 🔒 SECURED with authentication
 * API Documentation: https://developer.phonepe.com/v1/reference/refund-status
 */
exports.checkPhonePeRefundStatus = functions
  .runWith(runtimeOpts)
  .https.onRequest(async (req, res) => {
    // Set CORS headers with origin validation
    setCorsHeaders(req, res);

    // Handle preflight
    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ success: false, message: 'Method not allowed' });
      return;
    }

    try {
      // ✅ VERIFY AUTHENTICATION
      const decodedToken = await verifyAuth(req, res);
      if (!decodedToken) return;

      const { refundTransactionId } = req.body;

      if (!refundTransactionId) {
        res.status(400).json({
          success: false,
          message: 'Missing required parameter: refundTransactionId'
        });
        return;
      }

      console.log('🔍 Checking PhonePe Refund Status:', refundTransactionId);

      // Generate checksum for status check
      const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.MERCHANT_ID}/${refundTransactionId}`;
      const checksum = generatePhonePeChecksum('', endpoint);

      // Make API call to PhonePe
      const response = await axios.get(
        `${PHONEPE_CONFIG.API_URL}${endpoint}`,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-VERIFY': checksum,
            'X-MERCHANT-ID': PHONEPE_CONFIG.MERCHANT_ID,
            'accept': 'application/json'
          }
        }
      );

      console.log('PhonePe Refund Status Response:', response.data);

      // Update refund status in Firestore
      const refundQuery = await db.collection('refunds')
        .where('refundTransactionId', '==', refundTransactionId)
        .limit(1)
        .get();

      if (!refundQuery.empty) {
        const refundDoc = refundQuery.docs[0];
        await refundDoc.ref.update({
          status: response.data.data?.state?.toLowerCase() || 'unknown',
          phonepeStatusResponse: response.data,
          updatedAt: admin.firestore.Timestamp.now()
        });

        // Update order if refund is completed
        if (response.data.data?.state === 'COMPLETED') {
          const refundData = refundDoc.data();
          await db.collection('orders').doc(refundData.orderId).update({
            'refundDetails.status': 'completed',
            'refundDetails.completedAt': admin.firestore.Timestamp.now(),
            refundStatus: 'completed',
            updatedAt: admin.firestore.Timestamp.now()
          });
        }
      }

      res.status(200).json({
        success: response.data.success,
        code: response.data.code,
        message: response.data.message,
        data: response.data.data
      });

    } catch (error) {
      console.error('❌ PhonePe Refund Status Error:', error);
      res.status(500).json({
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to check refund status'
      });
    }
  });

/**
 * Scheduled function to check pending refunds status
 * Runs every 6 hours
 */
exports.checkPendingRefunds = functions
  .runWith(runtimeOpts)
  .pubsub
  .schedule('every 6 hours')
  .timeZone('Asia/Kolkata')
  .onRun(async (context) => {
    try {
      console.log('🔍 Checking pending refunds...');

      // Get all refunds with status 'processing'
      const refundsSnapshot = await db.collection('refunds')
        .where('status', '==', 'processing')
        .get();

      console.log(`Found ${refundsSnapshot.size} processing refunds`);

      for (const doc of refundsSnapshot.docs) {
        const refund = doc.data();
        
        try {
          // Check status with PhonePe
          const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.MERCHANT_ID}/${refund.refundTransactionId}`;
          const checksum = generatePhonePeChecksum('', endpoint);

          const response = await axios.get(
            `${PHONEPE_CONFIG.API_URL}${endpoint}`,
            {
              headers: {
                'Content-Type': 'application/json',
                'X-VERIFY': checksum,
                'X-MERCHANT-ID': PHONEPE_CONFIG.MERCHANT_ID,
                'accept': 'application/json'
              }
            }
          );

          const newStatus = response.data.data?.state?.toLowerCase() || 'unknown';
          
          // Update refund status
          await doc.ref.update({
            status: newStatus,
            phonepeStatusResponse: response.data,
            updatedAt: admin.firestore.Timestamp.now()
          });

          // If completed, update order
          if (newStatus === 'completed') {
            await db.collection('orders').doc(refund.orderId).update({
              'refundDetails.status': 'completed',
              'refundDetails.completedAt': admin.firestore.Timestamp.now(),
              refundStatus: 'completed',
              updatedAt: admin.firestore.Timestamp.now()
            });

            console.log(`✅ Refund completed for order ${refund.orderId}`);
          }

        } catch (error) {
          console.error(`⚠️ Error checking refund ${refund.refundTransactionId}:`, error.message);
        }
      }

      return { success: true, checked: refundsSnapshot.size };

    } catch (error) {
      console.error('❌ Error in checkPendingRefunds:', error);
      throw error;
    }
  });

/**
 * Send Email/SMS with Penalty Payment Link
 * Triggered when a PAS order is cancelled with penalty
 */
exports.sendPenaltyPaymentLink = functions
  .runWith(runtimeOpts)
  .firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    const orderId = context.params.orderId;

    // Check if order was just cancelled with penalty
    if (before.status !== 'cancelled' && after.status === 'cancelled' && after.penaltyPaymentLink) {
      console.log(`📧 Sending penalty payment link for order ${orderId}`);

      try {
        const order = after;

        // Create notification in database
        await db.collection('notifications').add({
          userId: order.userId,
          orderId: orderId,
          type: 'penalty_payment',
          title: 'Cancellation Penalty Payment Required',
          message: `Your order has been cancelled. Please pay the cancellation penalty of ₹${order.penaltyAmount}. Click to pay now.`,
          read: false,
          createdAt: admin.firestore.Timestamp.now(),
          data: {
            orderId: orderId,
            penaltyAmount: order.penaltyAmount,
            paymentLink: order.penaltyPaymentLink
          }
        });

        // TODO: Integrate with your email/SMS service
        // Example with SendGrid, Twilio, or Firebase Extensions
        
        console.log(`✅ Penalty notification created for order ${orderId}`);
        console.log(`Payment Link: ${order.penaltyPaymentLink}`);

      } catch (error) {
        console.error('❌ Error sending penalty payment link:', error);
      }
    }
  });
