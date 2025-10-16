import CryptoJS from 'crypto-js';
import { PHONEPE_CONFIG } from '../config/phonepe.config';

interface PhonePePaymentRequest {
  orderId: string;
  amount: number; // in rupees
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

interface PhonePeResponse {
  success: boolean;
  code?: string;
  message?: string;
  data?: {
    merchantId: string;
    merchantTransactionId: string;
    instrumentResponse?: {
      type: string;
      redirectInfo?: {
        url: string;
        method: string;
      };
    };
  };
}

/**
 * PhonePe Payment Gateway Service
 * Documentation: https://developer.phonepe.com/v1/docs/payment-gateway
 */
export class PhonePeService {
  
  /**
   * Generate SHA256 hash for PhonePe request
   */
  private static generateChecksum(payload: string): string {
    const string = payload + '/pg/v1/pay' + PHONEPE_CONFIG.SALT_KEY;
    const sha256 = CryptoJS.SHA256(string);
    return sha256.toString(CryptoJS.enc.Hex) + '###' + PHONEPE_CONFIG.SALT_INDEX;
  }

  /**
   * Initiate PhonePe payment
   */
  static async initiatePayment(request: PhonePePaymentRequest): Promise<PhonePeResponse> {
    try {
      // Convert amount to paise (PhonePe requires amount in paise)
      const amountInPaise = Math.round(request.amount * 100);
      
      // Generate unique merchant transaction ID
      const merchantTransactionId = `RAPS_${request.orderId}_${Date.now()}`;
      
      // Create payment payload
      const paymentPayload = {
        merchantId: PHONEPE_CONFIG.MERCHANT_ID,
        merchantTransactionId: merchantTransactionId,
        merchantUserId: `USER_${Date.now()}`,
        amount: amountInPaise,
        redirectUrl: `${PHONEPE_CONFIG.REDIRECT_URL}/${request.orderId}?txnId=${merchantTransactionId}`,
        redirectMode: 'POST',
        callbackUrl: PHONEPE_CONFIG.CALLBACK_URL,
        mobileNumber: request.customerPhone,
        paymentInstrument: {
          type: 'PAY_PAGE' // This opens PhonePe payment page with all options
        }
      };

      // Convert payload to base64
      const base64Payload = btoa(JSON.stringify(paymentPayload));
      
      // Generate checksum
      const checksum = this.generateChecksum(base64Payload);

      console.log('PhonePe Payment Request:', {
        merchantTransactionId,
        amount: amountInPaise,
        orderId: request.orderId
      });

      // Make API call to PhonePe
      const response = await fetch(`${PHONEPE_CONFIG.API_URL}/pg/v1/pay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': checksum,
          'accept': 'application/json'
        },
        body: JSON.stringify({
          request: base64Payload
        })
      });

      const data: PhonePeResponse = await response.json();

      console.log('PhonePe Response:', data);

      if (data.success && data.data?.instrumentResponse?.redirectInfo) {
        // Return redirect URL for payment
        return {
          success: true,
          data: data.data,
          message: 'Payment initiated successfully'
        };
      } else {
        throw new Error(data.message || 'Payment initiation failed');
      }
    } catch (error: any) {
      console.error('PhonePe Payment Error:', error);
      return {
        success: false,
        message: error.message || 'Failed to initiate payment'
      };
    }
  }

  /**
   * Verify payment status
   */
  static async verifyPayment(merchantTransactionId: string): Promise<PhonePeResponse> {
    try {
      // Create verification string
      const string = `/pg/v1/status/${PHONEPE_CONFIG.MERCHANT_ID}/${merchantTransactionId}` + PHONEPE_CONFIG.SALT_KEY;
      const sha256 = CryptoJS.SHA256(string);
      const checksum = sha256.toString(CryptoJS.enc.Hex) + '###' + PHONEPE_CONFIG.SALT_INDEX;

      // Make API call to verify payment
      const response = await fetch(
        `${PHONEPE_CONFIG.API_URL}/pg/v1/status/${PHONEPE_CONFIG.MERCHANT_ID}/${merchantTransactionId}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'X-VERIFY': checksum,
            'X-MERCHANT-ID': PHONEPE_CONFIG.MERCHANT_ID,
            'accept': 'application/json'
          }
        }
      );

      const data: PhonePeResponse = await response.json();

      console.log('PhonePe Verification Response:', data);

      return data;
    } catch (error: any) {
      console.error('PhonePe Verification Error:', error);
      return {
        success: false,
        message: error.message || 'Failed to verify payment'
      };
    }
  }

  /**
   * Check if payment was successful
   */
  static isPaymentSuccessful(response: PhonePeResponse): boolean {
    return response.success && response.code === 'PAYMENT_SUCCESS';
  }

  /**
   * Get payment redirect URL
   */
  static getRedirectUrl(response: PhonePeResponse): string | null {
    return response.data?.instrumentResponse?.redirectInfo?.url || null;
  }
}

export default PhonePeService;
