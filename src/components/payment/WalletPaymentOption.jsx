import React from 'react';

const WalletPaymentOption = ({ walletBalance = 0, totalAmount = 0, onUseWallet }) => {
  const canPay = walletBalance >= totalAmount && totalAmount > 0;

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">💳 Wallet</h3>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-gray-600">ShopVa Wallet Balance</p>
          <p className="text-xl font-bold text-gray-900">₹{Math.round(walletBalance)}</p>
        </div>
        <div>
          <button
            onClick={onUseWallet}
            disabled={!canPay}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              canPay ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-gray-100 text-gray-500 cursor-not-allowed'
            }`}
          >
            {canPay ? 'Pay with Wallet' : 'Insufficient Balance'}
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-600">You can use your wallet balance to pay for the order instantly.</p>
    </div>
  );
};

export default WalletPaymentOption;
