import React from 'react';

const PaymentMethodCard = ({ 
  icon, 
  title, 
  description, 
  isSelected, 
  onClick,
  badge 
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        p-4 rounded-lg border-2 cursor-pointer transition-all duration-200
        ${isSelected 
          ? 'border-blue-600 bg-blue-50 shadow-md' 
          : 'border-gray-300 bg-white hover:border-gray-400 hover:shadow-sm'
        }
      `}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="text-3xl mt-1">{icon}</div>
        
        {/* Content */}
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">{title}</h3>
            {badge && (
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                {badge}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        
        {/* Radio Button */}
        <div className={`
          w-5 h-5 rounded-full border-2 flex items-center justify-center
          ${isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}
        `}>
          {isSelected && (
            <div className="w-2 h-2 bg-white rounded-full"></div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodCard;
