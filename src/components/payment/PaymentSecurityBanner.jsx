import React from 'react';

const PaymentSecurityBanner = ({ className = '' }) => {
  return (
    <div className={`bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M5.293 9.707a1 1 0 010-1.414l6-6a1 1 0 111.414 1.414L7.414 9l5.293 5.293a1 1 0 01-1.414 1.414l-6-6z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">Secure Payment Gateway</h3>
          <ul className="text-sm text-gray-700 mt-2 space-y-1">
            <li>✓ Powered by Razorpay - India's #1 payment gateway</li>
            <li>✓ 256-bit SSL encryption for all transactions</li>
            <li>✓ PCI DSS compliant - Your data is safe</li>
            <li>✓ No card details stored on our servers</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PaymentSecurityBanner;
