import type { CartItem } from '../contexts/CartContext';

interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: CartItem[];
  address: {
    fullName: string;
    phone: string;
    email: string;
    houseNumber: string;
    landmark: string;
    streetAddress: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    address: string;
  };
  scheduling: {
    date: string;
    time: string;
  };
  payment: {
    method: string;
    subtotal: number;
    tax: number;
    total: number;
  };
}

const WEB3FORMS_ACCESS_KEY = '94f15d34-72ee-4a6f-9045-d1d1199f39c0';

/**
 * HOW THIS WORKS:
 * - Both emails are sent to rapsappservice@gmail.com (configured in Web3Forms dashboard)
 * - Admin email: Contains full order details for processing
 * - Customer email: Uses 'cc' field to send a copy to the customer's email
 * - Subject lines are prefixed with [ADMIN] or [CUSTOMER COPY] for easy identification
 */

export const sendOrderEmails = async (orderData: OrderEmailData) => {
  try {
    // Send email to RAPSAPP admin
    await sendAdminOrderNotification(orderData);
    
    // Send email copy to customer (CC'd to their email)
    await sendCustomerOrderEmail(orderData);
    
    return { success: true };
  } catch (error) {
    console.error('Error sending order emails:', error);
    return { success: false, error };
  }
};

// Email to customer with order confirmation
const sendCustomerOrderEmail = async (orderData: OrderEmailData) => {
  const itemsList = orderData.items
    .map(item => {
      let itemText = `
      • ${item.name}
         - Professional: ${item.provider || 'To be assigned'}
         - Price: ₹${item.price}
         - Quantity: ${item.quantity}`;
      
      // Add addons if any
      if (item.addons && item.addons.length > 0) {
        itemText += '\n         Add-ons:';
        item.addons.forEach(addon => {
          itemText += `\n            ◦ ${addon.name} - ₹${addon.price}${addon.duration ? ' (' + addon.duration + ')' : ''}`;
        });
      }
      
      return itemText;
    })
    .join('\n');

  const message = `
Dear ${orderData.customerName},

Thank you for choosing RAPSAPP! Your order has been placed successfully.

ORDER DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Order ID: ${orderData.orderId}
Order Date: ${new Date().toLocaleDateString('en-IN', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric' 
})}

SERVICES BOOKED:
${itemsList}

SCHEDULING:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Date: ${orderData.scheduling.date}
Time: ${orderData.scheduling.time}

SERVICE ADDRESS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${orderData.address.fullName}
${orderData.address.houseNumber ? orderData.address.houseNumber + ', ' : ''}${orderData.address.streetAddress}
${orderData.address.landmark ? 'Near ' + orderData.address.landmark + ', ' : ''}${orderData.address.city}
${orderData.address.state} - ${orderData.address.pincode}
Phone: ${orderData.address.phone}

PAYMENT SUMMARY:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal:      ₹${orderData.payment.subtotal.toFixed(2)}
Tax (18%):     ₹${orderData.payment.tax.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOTAL:         ₹${orderData.payment.total.toFixed(2)}
Payment Method: ${orderData.payment.method.toUpperCase()}

WHAT'S NEXT?
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. You will receive a confirmation call within 2 hours
2. Our professional will arrive at the scheduled time
3. Service will be completed as per your requirements
4. Payment will be collected after service completion

TRACK YOUR ORDER:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
You can check your order status anytime by visiting:
My Account → My Bookings section on www.rapsapp.in

NEED HELP?
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Phone: +91 7018401540
Email: rapsappservice@gmail.com
Website: www.rapsapp.in

Thank you for trusting RAPSAPP for your home service needs!

Best regards,
Team RAPSAPP
Made with ❤️ in Apna Himachal
  `.trim();

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `[CUSTOMER COPY] Order Confirmation - ${orderData.orderId}`,
      from_name: 'RAPSAPP',
      name: orderData.customerName,
      email: orderData.customerEmail,
      message: message,
      replyto: 'rapsappservice@gmail.com',
      cc: orderData.customerEmail
    })
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error('Failed to send customer email');
  }
  
  return result;
};

// Email to admin with new order notification
const sendAdminOrderNotification = async (orderData: OrderEmailData) => {
  const itemsList = orderData.items
    .map(item => {
      let itemTotal = item.price * item.quantity;
      let itemText = `
      • ${item.name}
         Professional: ${item.provider || 'To be assigned'}
         Price: ₹${item.price}
         Quantity: ${item.quantity}`;
      
      // Add addons if any
      if (item.addons && item.addons.length > 0) {
        itemText += '\n         Add-ons:';
        item.addons.forEach(addon => {
          itemText += `\n            ◦ ${addon.name} - ₹${addon.price}${addon.duration ? ' (' + addon.duration + ')' : ''}`;
          itemTotal += addon.price * item.quantity;
        });
      }
      
      itemText += `\n         Total: ₹${itemTotal}`;
      return itemText;
    })
    .join('\n');

  const message = `
🔔 NEW ORDER RECEIVED!

ORDER INFORMATION:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Order ID: ${orderData.orderId}
Order Time: ${new Date().toLocaleString('en-IN', { 
  dateStyle: 'full', 
  timeStyle: 'short' 
})}

CUSTOMER DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Name: ${orderData.customerName}
Email: ${orderData.customerEmail}
Phone: ${orderData.customerPhone}

SERVICES ORDERED:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${itemsList}

SCHEDULING:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Preferred Date: ${orderData.scheduling.date}
Preferred Time: ${orderData.scheduling.time}

SERVICE ADDRESS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
${orderData.address.fullName}
${orderData.address.houseNumber ? orderData.address.houseNumber + ', ' : ''}${orderData.address.streetAddress}
${orderData.address.landmark ? 'Landmark: ' + orderData.address.landmark : ''}
${orderData.address.city}, ${orderData.address.state} - ${orderData.address.pincode}
Contact: ${orderData.address.phone}

PAYMENT DETAILS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Subtotal:      ₹${orderData.payment.subtotal.toFixed(2)}
Tax (18%):     ₹${orderData.payment.tax.toFixed(2)}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TOTAL AMOUNT:  ₹${orderData.payment.total.toFixed(2)}
Payment Method: ${orderData.payment.method.toUpperCase()}
Status: PENDING

ACTION REQUIRED:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Confirm order with customer within 2 hours
2. Assign professional for the service
3. Ensure professional reaches on time
4. Follow up after service completion

---
This is an automated notification from RAPSAPP Order Management System
  `.trim();

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      access_key: WEB3FORMS_ACCESS_KEY,
      subject: `🔔 [ADMIN] NEW ORDER: ${orderData.orderId} - ${orderData.customerName}`,
      from_name: 'RAPSAPP Order System',
      name: orderData.customerName,
      email: orderData.customerEmail,
      message: message,
      replyto: orderData.customerEmail
    })
  });

  const result = await response.json();
  if (!result.success) {
    throw new Error('Failed to send admin notification email');
  }
  
  return result;
};
