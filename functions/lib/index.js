"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.phonepeCallback = exports.verifyPhonePePayment = exports.initiatePhonePePayment = void 0;
const functions = __importStar(require("firebase-functions"));
const admin = __importStar(require("firebase-admin"));
const crypto = __importStar(require("crypto"));
const axios_1 = __importDefault(require("axios"));
// Initialize Firebase Admin
admin.initializeApp();
/**
 * Send email notification
 */
async function sendEmail(to, subject, html) {
    var _a;
    try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const nodemailer = require("nodemailer");
        const transporter = nodemailer.createTransporter({
            service: "gmail",
            auth: {
                user: "rapsapp05@gmail.com",
                pass: ((_a = functions.config().email) === null || _a === void 0 ? void 0 : _a.password) || process.env.EMAIL_PASSWORD,
            },
        });
        await transporter.sendMail({
            from: '"RAPSAPP" <rapsapp05@gmail.com>',
            to,
            subject,
            html,
        });
        console.log(`Email sent to ${to}`);
    }
    catch (error) {
        console.error("Error sending email:", error);
    }
}
// PhonePe Configuration - PRODUCTION
const PHONEPE_CONFIG = {
    MERCHANT_ID: "RAPSAONLINE",
    SALT_KEY: "ec7f21c7-a192-47bd-b7e9-4cecf8b0c5b3",
    SALT_INDEX: "1",
    API_URL: "https://api.phonepe.com/apis/hermes",
    ENVIRONMENT: "PRODUCTION",
};
/**
 * Generate SHA256 checksum for PhonePe request
 */
function generateChecksum(payload, endpoint) {
    const string = payload + endpoint + PHONEPE_CONFIG.SALT_KEY;
    const sha256 = crypto.createHash("sha256").update(string).digest("hex");
    return sha256 + "###" + PHONEPE_CONFIG.SALT_INDEX;
}
/**
 * Cloud Function: Initiate PhonePe Payment
 */
exports.initiatePhonePePayment = functions.https.onRequest(async (request, response) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    // Set CORS headers
    response.set("Access-Control-Allow-Origin", "*");
    response.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    response.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    // Handle preflight
    if (request.method === "OPTIONS") {
        response.status(204).send("");
        return;
    }
    try {
        // Only allow POST requests
        if (request.method !== "POST") {
            response.status(405).send({
                success: false,
                message: "Method not allowed",
            });
            return;
        }
        const { orderId, amount, customerName, customerEmail, customerPhone, userId, orderData, // New: full order data including items, address, etc.
         } = request.body;
        // Validate required fields
        if (!orderId || !amount || !customerPhone || !userId) {
            response.status(400).send({
                success: false,
                message: "Missing required fields",
            });
            return;
        }
        // Convert amount to paise
        const amountInPaise = Math.round(amount * 100);
        // Generate unique merchant transaction ID (max 38 chars)
        // Format: RAPS_timestamp_random (under 38 chars)
        const timestamp = Date.now().toString().slice(-10); // Last 10 digits
        const random = Math.random().toString(36).substring(2, 8); // 6 chars
        const merchantTransactionId = `RAPS${timestamp}${random}`;
        // Get frontend URL
        const frontendUrl = "https://www.rapsapp.in";
        // Get callback URL
        const callbackUrl = "https://us-central1-rapsappweb-4f4b6.cloudfunctions.net/phonepeCallback";
        // Create payment payload
        const paymentPayload = {
            merchantId: PHONEPE_CONFIG.MERCHANT_ID,
            merchantTransactionId: merchantTransactionId,
            merchantUserId: userId,
            amount: amountInPaise,
            redirectUrl: `${frontendUrl}/order-confirmation?orderId=${orderId}&txnId=${merchantTransactionId}`,
            redirectMode: "POST",
            callbackUrl: callbackUrl,
            mobileNumber: customerPhone.replace(/\D/g, ""),
            paymentInstrument: {
                type: "PAY_PAGE",
            },
        };
        // Convert payload to base64
        const base64Payload = Buffer.from(JSON.stringify(paymentPayload)).toString("base64");
        // Generate checksum
        const checksum = generateChecksum(base64Payload, "/pg/v1/pay");
        console.log("Initiating PhonePe Payment:", {
            merchantTransactionId,
            amount: amountInPaise,
            orderId,
        });
        // Make API call to PhonePe
        const phonePeResponse = await axios_1.default.post(`${PHONEPE_CONFIG.API_URL}/pg/v1/pay`, {
            request: base64Payload,
        }, {
            headers: {
                "Content-Type": "application/json",
                "X-VERIFY": checksum,
                "accept": "application/json",
            },
        });
        console.log("PhonePe Response:", phonePeResponse.data);
        // Store transaction in Firestore
        await admin.firestore().collection("transactions").doc(merchantTransactionId).set({
            orderId,
            merchantTransactionId,
            userId,
            amount,
            amountInPaise,
            customerName,
            customerEmail,
            customerPhone,
            status: "INITIATED",
            phonePeResponse: phonePeResponse.data,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // Create order in Firestore if orderData is provided
        if (orderData) {
            await admin.firestore().collection("orders").doc(orderId).set(Object.assign(Object.assign({}, orderData), { orderId,
                userId, payment: Object.assign({ method: "phonepe", status: "pending", transactionId: merchantTransactionId, amount }, orderData.payment), status: "pending", createdAt: admin.firestore.FieldValue.serverTimestamp(), updatedAt: admin.firestore.FieldValue.serverTimestamp() }));
            console.log(`Order ${orderId} created in Firestore`);
        }
        // Return success response
        response.status(200).send({
            success: true,
            data: phonePeResponse.data.data,
            merchantTransactionId,
            message: "Payment initiated successfully",
        });
    }
    catch (error) {
        console.error("PhonePe Payment Initiation Error:", error);
        console.error("Error details:", (_a = error.response) === null || _a === void 0 ? void 0 : _a.data);
        // Check for PhonePe API authentication errors
        const isAuthError = ((_b = error.response) === null || _b === void 0 ? void 0 : _b.status) === 401 ||
            ((_e = (_d = (_c = error.response) === null || _c === void 0 ? void 0 : _c.data) === null || _d === void 0 ? void 0 : _d.message) === null || _e === void 0 ? void 0 : _e.includes('authentication')) ||
            ((_h = (_g = (_f = error.response) === null || _f === void 0 ? void 0 : _f.data) === null || _g === void 0 ? void 0 : _g.message) === null || _h === void 0 ? void 0 : _h.includes('Unauthorized'));
        response.status(500).send({
            success: false,
            message: isAuthError
                ? "PhonePe merchant authentication failed. Please use Pay After Service option."
                : error.message || "Failed to initiate payment",
            error: ((_j = error.response) === null || _j === void 0 ? void 0 : _j.data) || error.message,
        });
    }
});
/**
 * Cloud Function: Verify PhonePe Payment Status
 */
exports.verifyPhonePePayment = functions.https.onRequest(async (request, response) => {
    var _a, _b;
    // Set CORS headers
    response.set("Access-Control-Allow-Origin", "*");
    response.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    response.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
    // Handle preflight
    if (request.method === "OPTIONS") {
        response.status(204).send("");
        return;
    }
    try {
        // Only allow POST requests
        if (request.method !== "POST") {
            response.status(405).send({
                success: false,
                message: "Method not allowed",
            });
            return;
        }
        const { merchantTransactionId } = request.body;
        if (!merchantTransactionId) {
            response.status(400).send({
                success: false,
                message: "Missing merchant transaction ID",
            });
            return;
        }
        // Create verification string
        const endpoint = `/pg/v1/status/${PHONEPE_CONFIG.MERCHANT_ID}/${merchantTransactionId}`;
        const string = endpoint + PHONEPE_CONFIG.SALT_KEY;
        const sha256 = crypto.createHash("sha256").update(string).digest("hex");
        const checksum = sha256 + "###" + PHONEPE_CONFIG.SALT_INDEX;
        console.log("Verifying PhonePe Payment:", merchantTransactionId);
        // Make API call to PhonePe
        const phonePeResponse = await axios_1.default.get(`${PHONEPE_CONFIG.API_URL}${endpoint}`, {
            headers: {
                "Content-Type": "application/json",
                "X-VERIFY": checksum,
                "X-MERCHANT-ID": PHONEPE_CONFIG.MERCHANT_ID,
                "accept": "application/json",
            },
        });
        console.log("PhonePe Verification Response:", phonePeResponse.data);
        // Update transaction in Firestore
        const transactionRef = admin.firestore()
            .collection("transactions")
            .doc(merchantTransactionId);
        await transactionRef.update({
            status: phonePeResponse.data.code || "UNKNOWN",
            verificationResponse: phonePeResponse.data,
            verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // If payment is successful, update order status
        if (phonePeResponse.data.code === "PAYMENT_SUCCESS") {
            const transactionDoc = await transactionRef.get();
            const transactionData = transactionDoc.data();
            if (transactionData === null || transactionData === void 0 ? void 0 : transactionData.orderId) {
                // Get the order to update paidAmount
                const orderRef = admin.firestore()
                    .collection("orders")
                    .doc(transactionData.orderId);
                const orderDoc = await orderRef.get();
                const orderData = orderDoc.data();
                // Calculate new paidAmount
                const previousPaidAmount = (orderData === null || orderData === void 0 ? void 0 : orderData.paidAmount) || ((_a = orderData === null || orderData === void 0 ? void 0 : orderData.payment) === null || _a === void 0 ? void 0 : _a.paidAmount) || 0;
                const newPaymentAmount = transactionData.amount || 0;
                const totalPaidAmount = previousPaidAmount + newPaymentAmount;
                await orderRef.update({
                    "payment.status": "completed",
                    "payment.transactionId": merchantTransactionId,
                    "payment.completedAt": admin.firestore.FieldValue.serverTimestamp(),
                    paidAmount: totalPaidAmount,
                    "payment.paidAmount": totalPaidAmount,
                    status: "placed",
                });
                console.log(`Order ${transactionData.orderId} marked as placed with paidAmount: ${totalPaidAmount}`);
            }
        }
        response.status(200).send({
            success: true,
            data: phonePeResponse.data,
            paymentSuccess: phonePeResponse.data.code === "PAYMENT_SUCCESS",
        });
    }
    catch (error) {
        console.error("PhonePe Payment Verification Error:", error);
        response.status(500).send({
            success: false,
            message: error.message || "Failed to verify payment",
            error: ((_b = error.response) === null || _b === void 0 ? void 0 : _b.data) || error.message,
        });
    }
});
/**
 * Cloud Function: PhonePe Payment Callback Webhook
 */
exports.phonepeCallback = functions.https.onRequest(async (request, response) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1;
    try {
        console.log("PhonePe Callback Received:", request.body);
        const { response: callbackResponse } = request.body;
        if (!callbackResponse) {
            response.status(400).send({
                success: false,
                message: "Invalid callback data",
            });
            return;
        }
        // Verify checksum
        const xVerify = request.headers["x-verify"];
        const string = callbackResponse + PHONEPE_CONFIG.SALT_KEY;
        const sha256 = crypto.createHash("sha256").update(string).digest("hex");
        const calculatedChecksum = sha256 + "###" + PHONEPE_CONFIG.SALT_INDEX;
        if (xVerify !== calculatedChecksum) {
            console.error("Invalid checksum in callback");
            response.status(400).send({
                success: false,
                message: "Invalid checksum",
            });
            return;
        }
        // Decode response
        const decodedResponse = JSON.parse(Buffer.from(callbackResponse, "base64").toString());
        console.log("Decoded PhonePe Callback:", decodedResponse);
        const merchantTransactionId = (_a = decodedResponse.data) === null || _a === void 0 ? void 0 : _a.merchantTransactionId;
        if (!merchantTransactionId) {
            response.status(400).send({
                success: false,
                message: "Missing transaction ID",
            });
            return;
        }
        // Update transaction in Firestore
        const transactionRef = admin.firestore()
            .collection("transactions")
            .doc(merchantTransactionId);
        await transactionRef.update({
            status: decodedResponse.code,
            callbackResponse: decodedResponse,
            callbackReceivedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        // If payment is successful, update order
        if (decodedResponse.code === "PAYMENT_SUCCESS") {
            const transactionDoc = await transactionRef.get();
            const transactionData = transactionDoc.data();
            if (transactionData === null || transactionData === void 0 ? void 0 : transactionData.orderId) {
                // Get the order to update paidAmount
                const orderRef = admin.firestore()
                    .collection("orders")
                    .doc(transactionData.orderId);
                const orderDoc = await orderRef.get();
                const orderData = orderDoc.data();
                // Calculate new paidAmount
                const previousPaidAmount = (orderData === null || orderData === void 0 ? void 0 : orderData.paidAmount) || ((_b = orderData === null || orderData === void 0 ? void 0 : orderData.payment) === null || _b === void 0 ? void 0 : _b.paidAmount) || 0;
                const newPaymentAmount = transactionData.amount || 0;
                const totalPaidAmount = previousPaidAmount + newPaymentAmount;
                // Update order status to "placed" (admin will manually confirm later)
                await orderRef.update({
                    "payment.status": "completed",
                    "payment.transactionId": merchantTransactionId,
                    "payment.completedAt": admin.firestore.FieldValue.serverTimestamp(),
                    paidAmount: totalPaidAmount,
                    "payment.paidAmount": totalPaidAmount,
                    status: "placed",
                });
                console.log(`Order ${transactionData.orderId} placed via callback with paidAmount: ${totalPaidAmount}`);
                // Get order details for email
                const updatedOrderDoc = await admin.firestore()
                    .collection("orders")
                    .doc(transactionData.orderId)
                    .get();
                const updatedOrderData = updatedOrderDoc.data();
                if (updatedOrderData) {
                    // Send order placed email to customer
                    const customerEmail = ((_c = updatedOrderData.address) === null || _c === void 0 ? void 0 : _c.email) || transactionData.customerEmail;
                    if (customerEmail) {
                        // Generate items list for email
                        const itemsList = ((_d = updatedOrderData.items) === null || _d === void 0 ? void 0 : _d.map((item) => `
                <tr>
                  <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                  <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price}</td>
                </tr>
              `).join('')) || '';
                        await sendEmail(customerEmail, "Order Placed Successfully - RAPSAPP", `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; color: white;">
                    <h1 style="margin: 0;">✅ Order Placed Successfully!</h1>
                  </div>
                  
                  <div style="padding: 30px; background: #f9f9f9;">
                    <h2 style="color: #333;">Hello ${((_e = updatedOrderData.address) === null || _e === void 0 ? void 0 : _e.fullName) || 'Customer'},</h2>
                    <p style="color: #666; line-height: 1.6;">Thank you for choosing RAPSAPP! Your order has been placed successfully and payment received.</p>
                    
                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      <h3 style="color: #667eea; margin-top: 0;">Order Details</h3>
                      <p><strong>Order ID:</strong> #${transactionData.orderId.slice(-8)}</p>
                      <p><strong>Payment ID:</strong> ${merchantTransactionId}</p>
                      <p><strong>Order Status:</strong> <span style="color: #22c55e; font-weight: bold;">Placed</span></p>
                      <p><strong>Payment Status:</strong> <span style="color: #22c55e;">Completed</span></p>
                    </div>

                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      <h3 style="color: #667eea; margin-top: 0;">Services Ordered</h3>
                      <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                          <tr style="background: #f3f4f6;">
                            <th style="padding: 10px; text-align: left;">Service</th>
                            <th style="padding: 10px; text-align: center;">Qty</th>
                            <th style="padding: 10px; text-align: right;">Price</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${itemsList}
                        </tbody>
                        <tfoot>
                          <tr style="background: #f3f4f6; font-weight: bold;">
                            <td colspan="2" style="padding: 15px; text-align: right;">Total Amount:</td>
                            <td style="padding: 15px; text-align: right; color: #667eea; font-size: 18px;">₹${transactionData.amount}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      <h3 style="color: #667eea; margin-top: 0;">Appointment Schedule</h3>
                      <p><strong>📅 Date:</strong> ${((_f = updatedOrderData.scheduling) === null || _f === void 0 ? void 0 : _f.date) || 'Not specified'}</p>
                      <p><strong>⏰ Time:</strong> ${((_g = updatedOrderData.scheduling) === null || _g === void 0 ? void 0 : _g.time) || 'Not specified'}</p>
                    </div>

                    <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                      <h3 style="color: #667eea; margin-top: 0;">Service Address</h3>
                      <p style="color: #666; line-height: 1.8;">
                        ${(_h = updatedOrderData.address) === null || _h === void 0 ? void 0 : _h.fullName}<br>
                        ${(_j = updatedOrderData.address) === null || _j === void 0 ? void 0 : _j.phone}<br>
                        ${((_k = updatedOrderData.address) === null || _k === void 0 ? void 0 : _k.address) || ((_l = updatedOrderData.address) === null || _l === void 0 ? void 0 : _l.streetAddress) || ''}<br>
                        ${((_m = updatedOrderData.address) === null || _m === void 0 ? void 0 : _m.city) || ''}, ${((_o = updatedOrderData.address) === null || _o === void 0 ? void 0 : _o.state) || ''}<br>
                        ${((_p = updatedOrderData.address) === null || _p === void 0 ? void 0 : _p.pincode) || ''}
                      </p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                      <a href="https://www.rapsapp.in/order-confirmation/${transactionData.orderId}" 
                         style="background: #667eea; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                        View Order Details
                      </a>
                    </div>

                    <p style="color: #666; line-height: 1.6; font-size: 14px;">
                      Our team will confirm your appointment shortly. You will receive a confirmation call before the scheduled time.
                    </p>

                    <p style="color: #666; line-height: 1.6; font-size: 14px;">
                      If you have any questions, please contact us at <strong>+91 7018401540</strong> or reply to this email.
                    </p>
                  </div>

                  <div style="background: #333; padding: 20px; text-align: center; color: #999; font-size: 12px;">
                    <p>© 2025 RAPSAPP. All rights reserved.</p>
                    <p>Professional home services with 100% satisfaction guarantee</p>
                  </div>
                </div>
                `);
                    }
                    // Send notification to admin
                    const adminItemsList = ((_q = orderData.items) === null || _q === void 0 ? void 0 : _q.map((item) => `
              <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price}</td>
              </tr>
            `).join('')) || '';
                    await sendEmail("rapsapp05@gmail.com", `🔔 New Order #${transactionData.orderId.slice(-8)} - ₹${transactionData.amount}`, `
              <div style="font-family: Arial, sans-serif; max-width: 700px; margin: 0 auto;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #dc2626 100%); padding: 30px; text-align: center; color: white;">
                  <h1 style="margin: 0;">🔔 New Order Received!</h1>
                  <p style="font-size: 18px; margin: 10px 0 0 0;">Order #${transactionData.orderId.slice(-8)}</p>
                </div>
                
                <div style="padding: 30px; background: #f9f9f9;">
                  <div style="background: #dc2626; color: white; padding: 15px; border-radius: 5px; margin-bottom: 20px; text-align: center;">
                    <h2 style="margin: 0;">⚡ ACTION REQUIRED - CONFIRM APPOINTMENT</h2>
                  </div>

                  <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h3 style="color: #dc2626; margin-top: 0;">Customer Information</h3>
                    <p><strong>Name:</strong> ${(_r = orderData.address) === null || _r === void 0 ? void 0 : _r.fullName}</p>
                    <p><strong>Phone:</strong> <a href="tel:${(_s = orderData.address) === null || _s === void 0 ? void 0 : _s.phone}" style="color: #dc2626; font-size: 18px; text-decoration: none;">${(_t = orderData.address) === null || _t === void 0 ? void 0 : _t.phone}</a></p>
                    <p><strong>Email:</strong> <a href="mailto:${customerEmail}" style="color: #dc2626;">${customerEmail}</a></p>
                    <p><strong>Address:</strong><br>
                      ${((_u = orderData.address) === null || _u === void 0 ? void 0 : _u.address) || ((_v = orderData.address) === null || _v === void 0 ? void 0 : _v.streetAddress) || ''}<br>
                      ${((_w = orderData.address) === null || _w === void 0 ? void 0 : _w.city) || ''}, ${((_x = orderData.address) === null || _x === void 0 ? void 0 : _x.state) || ''} - ${((_y = orderData.address) === null || _y === void 0 ? void 0 : _y.pincode) || ''}
                    </p>
                  </div>

                  <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h3 style="color: #dc2626; margin-top: 0;">Appointment Schedule</h3>
                    <p style="font-size: 18px;"><strong>📅 Date:</strong> <span style="color: #dc2626;">${((_z = orderData.scheduling) === null || _z === void 0 ? void 0 : _z.date) || 'Not specified'}</span></p>
                    <p style="font-size: 18px;"><strong>⏰ Time:</strong> <span style="color: #dc2626;">${((_0 = orderData.scheduling) === null || _0 === void 0 ? void 0 : _0.time) || 'Not specified'}</span></p>
                  </div>

                  <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h3 style="color: #dc2626; margin-top: 0;">Services Ordered</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                      <thead>
                        <tr style="background: #fee2e2;">
                          <th style="padding: 10px; text-align: left;">Service</th>
                          <th style="padding: 10px; text-align: center;">Qty</th>
                          <th style="padding: 10px; text-align: right;">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${adminItemsList}
                      </tbody>
                      <tfoot>
                        <tr style="background: #fef3c7; font-weight: bold; font-size: 18px;">
                          <td colspan="2" style="padding: 15px; text-align: right;">Total Amount:</td>
                          <td style="padding: 15px; text-align: right; color: #dc2626;">₹${transactionData.amount}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  <div style="background: white; padding: 20px; border-radius: 10px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <h3 style="color: #dc2626; margin-top: 0;">Payment Details</h3>
                    <p><strong>Order ID:</strong> ${transactionData.orderId}</p>
                    <p><strong>Transaction ID:</strong> ${merchantTransactionId}</p>
                    <p><strong>Payment Method:</strong> PhonePe</p>
                    <p><strong>Payment Status:</strong> <span style="color: #22c55e; font-weight: bold;">✅ COMPLETED</span></p>
                    <p><strong>Order Status:</strong> <span style="color: #f59e0b; font-weight: bold;">📦 PLACED (Awaiting Confirmation)</span></p>
                  </div>

                  <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 20px; margin: 20px 0;">
                    <h3 style="color: #f59e0b; margin-top: 0;">⚠️ Next Steps:</h3>
                    <ol style="color: #666; line-height: 2;">
                      <li>Call customer to confirm appointment: <strong>${(_1 = orderData.address) === null || _1 === void 0 ? void 0 : _1.phone}</strong></li>
                      <li>Assign service professional</li>
                      <li>Update order status to "Confirmed" in Firebase</li>
                      <li>Send confirmation SMS/WhatsApp to customer</li>
                    </ol>
                  </div>

                  <div style="text-align: center; margin: 30px 0;">
                    <a href="https://console.firebase.google.com/project/rapsappweb-4f4b6/firestore/data/~2Forders~2F${transactionData.orderId}" 
                       style="background: #dc2626; color: white; padding: 15px 40px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold; margin: 5px;">
                        View in Firebase Console
                    </a>
                  </div>
                </div>

                <div style="background: #333; padding: 20px; text-align: center; color: #999; font-size: 12px;">
                  <p>© 2025 RAPSAPP Admin Notification</p>
                  <p>This is an automated notification. Do not reply to this email.</p>
                </div>
              </div>
              `);
                }
            }
        }
        response.status(200).send({
            success: true,
            message: "Callback processed successfully",
        });
    }
    catch (error) {
        console.error("PhonePe Callback Processing Error:", error);
        response.status(500).send({
            success: false,
            message: "Failed to process callback",
        });
    }
});
//# sourceMappingURL=index.js.map