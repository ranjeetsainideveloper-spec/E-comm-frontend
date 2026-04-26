// Payment method configurations with icons and colors
export const PAYMENT_METHODS = [
  {
    id: 'upi',
    name: 'UPI',
    icon: '🔗',
    color: '#6C63FF',
    description: 'Google Pay, PhonePe, Paytm',
    supported: true
  },
  {
    id: 'card',
    name: 'Credit / Debit Card',
    icon: '💳',
    color: '#FF6B6B',
    description: 'Visa, Mastercard, Rupay',
    supported: true
  },
  {
    id: 'netbanking',
    name: 'Net Banking',
    icon: '🏦',
    color: '#4ECDC4',
    description: 'All major banks',
    supported: true
  },
  {
    id: 'wallet',
    name: 'Digital Wallets',
    icon: '💰',
    color: '#FFD93D',
    description: 'PayTM, Google Pay, PhonePe',
    supported: true
  }
];

// Razorpay configuration
export const RAZORPAY_CONFIG = {
  // Razorpay Key ID is provided by the backend when initiating a payment.
  // Do NOT hardcode secret keys in the frontend. Configure RAZORPAY_KEY_ID and
  // RAZORPAY_KEY_SECRET in the backend environment (see backend/controllers/paymentController.js).
  timeout: 900000 // 15 minutes
};

// Payment status messages
export const PAYMENT_STATUS_MESSAGES = {
  pending: 'Processing your payment...',
  processing: 'Verifying payment with Razorpay...',
  success: 'Payment successful! Your order is confirmed.',
  failed: 'Payment failed. Please try again.',
  timeout: 'Payment verification timed out. Please check your orders.',
  cancelled: 'Payment was cancelled.'
};

/**
 * Load Razorpay script dynamically
 */
export const loadRazorpayScript = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(window.Razorpay);
      return;
    }

    const scriptId = 'razorpay-checkout-js';
    const existing = document.getElementById(scriptId);

    if (existing) {
      existing.addEventListener('load', () => resolve(window.Razorpay));
      existing.addEventListener('error', () =>
        reject(new Error('Razorpay checkout script failed to load'))
      );
      return;
    }

    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Razorpay checkout script failed to load'));

    document.body.appendChild(script);
  });

/**
 * Open Razorpay checkout modal
 */
export const openRazorpayCheckout = async (orderData, options = {}) => {
  const Razorpay = await loadRazorpayScript();

  return new Promise((resolve, reject) => {
    const razorpayOptions = {
      key: orderData.razorpayKeyId,
      order_id: orderData.razorpayOrderId,
      amount: orderData.amount,
      currency: orderData.currency || 'INR',
      
      name: options.storeName || 'E-Commerce Store',
      description: options.description || `Order #${orderData.orderId}`,
      image: options.storeLogo || '',
      
      prefill: {
        name: options.customerName || '',
        email: options.customerEmail || '',
        contact: options.customerPhone || ''
      },
      
      notes: {
        orderId: orderData.orderId,
        userId: orderData.userId
      },
      
      // Theme
      theme: {
        color: options.themeColor || '#3399cc'
      },
      
      // Handlers
      handler: (response) => {
        resolve({
          success: true,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature
        });
      },
      
      modal: {
        ondismiss: () => {
          reject(new Error('Payment modal closed'));
        }
      },
      
      // Additional options
      ...options.customOptions
    };

    try {
      const checkout = new Razorpay(razorpayOptions);
      checkout.open();
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * Format amount for display
 */
export const formatAmount = (amount, currency = 'INR') => {
  const formatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2
  });
  return formatter.format(amount);
};

/**
 * Validate payment response
 */
export const validatePaymentResponse = (response) => {
  if (!response?.razorpayPaymentId || !response?.razorpayOrderId || !response?.razorpaySignature) {
    return {
      valid: false,
      error: 'Incomplete payment response'
    };
  }

  return {
    valid: true
  };
};
