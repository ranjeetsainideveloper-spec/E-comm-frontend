import api from '../services/api';

/**
 * Get transaction history for current user
 */
export const getTransactionHistory = async (page = 1, limit = 10) => {
  try {
    const { data } = await api.get('/payment/transactions', {
      params: { page, limit }
    });
    return data;
  } catch (error) {
    console.error('Error fetching transaction history:', error);
    throw error;
  }
};

/**
 * Get transaction details by ID
 */
export const getTransactionDetails = async (transactionId) => {
  try {
    const { data } = await api.get(`/payment/transactions/${transactionId}`);
    return data;
  } catch (error) {
    console.error('Error fetching transaction details:', error);
    throw error;
  }
};

/**
 * Download invoice for transaction
 */
export const downloadInvoice = async (orderId) => {
  try {
    const response = await api.get(`/payment/invoice/${orderId}`, {
      responseType: 'blob'
    });
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
  } catch (error) {
    console.error('Error downloading invoice:', error);
    throw error;
  }
};

/**
 * Initiate refund for transaction
 */
export const initiateRefund = async (transactionId, reason = '') => {
  try {
    const { data } = await api.post(`/payment/transactions/${transactionId}/refund`, {
      reason
    });
    return data;
  } catch (error) {
    console.error('Error initiating refund:', error);
    throw error;
  }
};

/**
 * Format transaction status for display
 */
export const formatTransactionStatus = (status) => {
  const statusMap = {
    initiated: { label: 'Initiated', color: 'gray', icon: '⏳' },
    pending: { label: 'Pending', color: 'blue', icon: '⏳' },
    captured: { label: 'Completed', color: 'green', icon: '✓' },
    authorized: { label: 'Authorized', color: 'blue', icon: '✓' },
    failed: { label: 'Failed', color: 'red', icon: '✗' },
    refunded: { label: 'Refunded', color: 'orange', icon: '↩️' }
  };

  return statusMap[status] || statusMap.pending;
};

/**
 * Get payment method display name
 */
export const getPaymentMethodLabel = (method) => {
  const methodMap = {
    card: 'Credit/Debit Card',
    netbanking: 'Net Banking',
    upi: 'UPI',
    wallet: 'Digital Wallet',
    emi: 'EMI',
    Unknown: 'Unknown Method'
  };

  return methodMap[method] || methodMap.Unknown;
};

/**
 * Format date for display
 */
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Validate if payment can be refunded
 */
export const canRefundPayment = (status, timeSinceCapture) => {
  // Can refund within 180 days if payment was captured
  if (status !== 'captured') return false;
  
  const maxRefundDays = 180;
  const daysSinceCapture = Math.floor(timeSinceCapture / (1000 * 60 * 60 * 24));
  
  return daysSinceCapture <= maxRefundDays;
};

/**
 * Generate payment receipt
 */
export const generatePaymentReceipt = (transaction) => {
  return {
    receiptNumber: `REC-${transaction._id?.substring(18)}`,
    date: new Date(transaction.capturedAt).toLocaleDateString('en-IN'),
    amount: transaction.amount,
    currency: transaction.currency || 'INR',
    paymentId: transaction.razorpayPaymentId,
    orderId: transaction.razorpayOrderId,
    status: transaction.status
  };
};
