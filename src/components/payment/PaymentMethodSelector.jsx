import React from 'react';
import { PAYMENT_METHODS } from '../../utils/paymentUtils';

const PaymentMethodSelector = ({ 
  selectedMethod, 
  onMethodChange, 
  disabled = false 
}) => {
  return (
    <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Method</h2>
      
      <div className="space-y-3">
        {PAYMENT_METHODS.map((method) => (
          <label
            key={method.id}
            className={`
              flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all
              ${
                selectedMethod === method.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <input
              type="radio"
              name="payment-method"
              value={method.id}
              checked={selectedMethod === method.id}
              onChange={(e) => onMethodChange(e.target.value)}
              disabled={disabled}
              className="w-4 h-4 text-blue-500 cursor-pointer"
            />
            
            <div className="flex-1 ml-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{method.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900">{method.name}</p>
                  <p className="text-sm text-gray-600">{method.description}</p>
                </div>
              </div>
              {method.supported && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                  Supported
                </span>
              )}
            </div>
          </label>
        ))}
      </div>

      {/* Payment Method Info */}
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Secure Payment:</strong> All payments are encrypted and verified by Razorpay. 
          Your card details are never stored.
        </p>
      </div>
    </div>
  );
};

export default PaymentMethodSelector;
