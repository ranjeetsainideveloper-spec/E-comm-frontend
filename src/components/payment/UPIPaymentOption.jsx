import React, { useState } from 'react';

const UPI_APPS = [
  { name: 'PhonePe', icon: '📱', color: '#5269FF' },
  { name: 'Paytm', icon: '🟦', color: '#002970' },
  { name: 'Google Pay', icon: '🔵', color: '#4285F4' }
];

const UPIPaymentOption = ({ qrCodeUrl = null, onViewQR }) => {
  const [showQR, setShowQR] = useState(false);

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">🔗 UPI Payment</h3>
      
      {/* UPI Apps */}
      <div className="mb-6">
        <p className="text-sm text-gray-600 mb-3">Scan using any UPI app:</p>
        <div className="grid grid-cols-3 gap-3">
          {UPI_APPS.map((app) => (
            <button
              key={app.name}
              className="p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
            >
              <div className="text-3xl mb-2">{app.icon}</div>
              <p className="text-sm font-medium text-gray-700">{app.name}</p>
            </button>
          ))}
        </div>
      </div>

      {/* QR Code Section */}
      <div className="border-t pt-6">
        <p className="text-sm text-gray-600 mb-4">
          📲 Click to view and scan QR Code with any UPI App
        </p>
        
        {showQR && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg flex justify-center">
            <img
              src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=dummy@upi&pn=EComm"
              alt="UPI QR Code"
              className="w-48 h-48 border-2 border-gray-300 rounded"
            />
          </div>
        )}

        <button
          onClick={() => setShowQR(!showQR)}
          className="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          {showQR ? 'Hide QR Code' : 'View QR Code'}
        </button>
      </div>

      {/* Info */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-xs text-blue-700">
          ℹ️ Scan the QR code with any UPI app installed on your phone to pay securely.
        </p>
      </div>
    </div>
  );
};

export default UPIPaymentOption;
