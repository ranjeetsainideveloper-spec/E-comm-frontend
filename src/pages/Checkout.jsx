import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { createOrder } from '../features/orders/orderSlice';
import { fetchCart } from '../features/cart/cartSlice';
import { fetchProfile } from '../features/auth/authSlice';
import api from '../services/api';
import PaymentMethodSelector from '../components/payment/PaymentMethodSelector';
import PaymentStatusModal from '../components/payment/PaymentStatusModal';
import PaymentSecurityBanner from '../components/payment/PaymentSecurityBanner';
import { loadRazorpayScript, openRazorpayCheckout } from '../utils/paymentUtils';

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items } = useSelector((state) => state.cart);
  const { user } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });
  const [paymentMethod, setPaymentMethod] = useState('RAZORPAY');
  
  const [paymentError, setPaymentError] = useState('');
  const [paymentInfo, setPaymentInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState(null); // 'loading', 'success', 'failed'
  const [paymentStatusMessage, setPaymentStatusMessage] = useState('');
  const [lastOrderId, setLastOrderId] = useState('');

  const getDiscountedPrice = (product) => {
    const price = Number(product?.price || 0);
    const discount = Number(product?.discount || 0);
    return Math.round(price - (price * discount) / 100);
  };

  React.useEffect(() => {
    const loadStoreSettings = async () => {
      try {
        const { data } = await api.get('/settings/store');
        setDeliveryCharge(Math.min(50, Number(data.deliveryCharge || 50)));
      } catch (_error) {
        setDeliveryCharge(50);
      }
    };

    loadStoreSettings();
  }, []);

  const discountedSubtotal = items.reduce(
    (sum, item) => sum + getDiscountedPrice(item.product) * Number(item.quantity || 1),
    0
  );
  const grandTotal = Math.round(discountedSubtotal + deliveryCharge);
  const walletBalance = Number(user?.wallet?.balance || 0);
  const canUseWallet = walletBalance >= grandTotal && grandTotal > 0;

  const pollRazorpayStatus = async (internalOrderId) => {
    for (let attempt = 0; attempt < 12; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      const { data } = await api.get(`/payment/razorpay/status/${internalOrderId}`);
      if (data.paymentStatus === 'PAID') {
        await dispatch(fetchCart());
        navigate('/orders');
        return;
      }
      if (data.paymentStatus === 'FAILED') {
        throw new Error('Razorpay payment failed');
      }
    }

    throw new Error('Payment verification timed out. Please check My Orders in a few seconds.');
  };

  const submit = async (e) => {
    e.preventDefault();
    setPaymentError('');
    setPaymentInfo('');
    setSubmitting(true);
    setPaymentStatus(null);

    try {
      // Scanner payment removed — proceed with selected method (Razorpay, Wallet, COD)

      if (paymentMethod === 'WALLET' && !canUseWallet) {
        setPaymentError('ShopVa wallet balance is not enough for this order.');
        setSubmitting(false);
        return;
      }

      if (paymentMethod === 'RAZORPAY') {
        if (items.length === 0) {
          setPaymentError('Cart is empty. Please add at least one product before paying.');
          setSubmitting(false);
          return;
        }

        setPaymentStatus('loading');
        setPaymentStatusMessage('Initiating Razorpay payment...');

        try {
          const { data } = await api.post('/payment/razorpay/initiate', { 
            shippingAddress: form 
          });

          setPaymentStatusMessage('Opening payment checkout...');
          setLastOrderId(data.internalOrderId);

          const response = await openRazorpayCheckout(
            {
              razorpayKeyId: data.key,
              razorpayOrderId: data.razorpayOrderId,
              amount: data.amount,
              currency: data.currency,
              orderId: data.internalOrderId,
              userId: user._id
            },
            {
              storeName: 'E-Commerce Store',
              storeLogo: '',
              customerName: user.name || form.fullName,
              customerEmail: user.email,
              customerPhone: form.mobile,
              description: `Order Payment - ${form.fullName}`,
              themeColor: '#0f8b9d'
            }
          );

          setPaymentStatusMessage('Verifying payment signature...');

          await api.post('/payment/razorpay/verify', {
            internalOrderId: data.internalOrderId,
            razorpay_order_id: response.razorpayOrderId,
            razorpay_payment_id: response.razorpayPaymentId,
            razorpay_signature: response.razorpaySignature
          });

          setPaymentStatus('success');
          setPaymentStatusMessage('Payment successful! Your order is confirmed.');
          
          setTimeout(async () => {
            await dispatch(fetchCart());
            navigate('/orders?paymentOrder=' + data.internalOrderId);
          }, 2000);
          return;
        } catch (error) {
          setPaymentStatus('failed');
          setPaymentStatusMessage(
            error.message || error.response?.data?.message || 'Payment failed. Please try again.'
          );
          setPaymentError(error.response?.data?.message || error.message);
        }
      } else {
        const result = await dispatch(
          createOrder({ 
            shippingAddress: form, 
            paymentMethod, 
            
          })
        );
        
        if (createOrder.fulfilled.match(result)) {
          setPaymentStatus('success');
          setPaymentStatusMessage('Order placed successfully!');
          
          await dispatch(fetchCart());
          await dispatch(fetchProfile());
          
          setTimeout(() => {
            if (paymentMethod === 'COD') {
              navigate('/profile');
            } else {
              navigate('/orders');
            }
          }, 2000);
        } else {
          setPaymentStatus('failed');
          setPaymentStatusMessage(result.payload || 'Order could not be placed');
          setPaymentError(result.payload || 'Order failed');
        }
      }
    } catch (error) {
      setPaymentStatus('failed');
      setPaymentStatusMessage(error.response?.data?.message || error.message || 'Payment failed');
      setPaymentError(error.response?.data?.message || error.message || 'Payment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-wrap">
      {/* Payment Status Modal */}
      <PaymentStatusModal
        isOpen={!!paymentStatus}
        status={paymentStatus}
        message={paymentStatusMessage}
        orderId={lastOrderId}
        onClose={() => setPaymentStatus(null)}
      />

      {/* Main Checkout Layout */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Checkout Form */}
        <form onSubmit={submit} className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h2>

            {/* Shipping Address Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping Address</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(form).map(([key, value]) => (
                  <div key={key} className={key === 'country' ? 'sm:col-span-2' : ''}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </label>
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder={key}
                      className="w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Method Section */}
            <PaymentMethodSelector 
              selectedMethod={paymentMethod}
              onMethodChange={setPaymentMethod}
              disabled={submitting}
            />

            {/* Wallet Info */}
            {paymentMethod === 'WALLET' && (
              <div className={`mt-4 rounded-xl border p-4 text-sm ${
                canUseWallet 
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800' 
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}>
                <p className="font-semibold mb-1">Wallet Balance: ₹{Math.round(walletBalance)}</p>
                {canUseWallet 
                  ? <p>✓ Your wallet has sufficient balance for this order.</p>
                  : <p>✗ Insufficient wallet balance. Please choose another payment method.</p>
                }
              </div>
            )}

            {/* Scanner QR Payment removed — payments use Razorpay or Wallet/COD */}

            {/* Security Banner for Razorpay */}
            {paymentMethod === 'RAZORPAY' && (
              <div className="mt-4">
                <PaymentSecurityBanner />
              </div>
            )}

            {/* Terms & Conditions */}
            <div className="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-gray-700">
              <p>
                By placing an order, you agree to our{' '}
                <Link to="/privacy" className="font-semibold text-blue-600 underline">
                  Privacy Policy
                </Link>
                ,{' '}
                <Link to="/terms" className="font-semibold text-blue-600 underline">
                  Terms & Conditions
                </Link>
                ,{' '}
                <Link to="/returns" className="font-semibold text-blue-600 underline">
                  Return & Refund Policy
                </Link>
                , and{' '}
                <Link to="/shipping" className="font-semibold text-blue-600 underline">
                  Shipping Policy
                </Link>
                .
              </p>
            </div>

            {/* Error Messages */}
            {paymentError && (
              <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {paymentError}
              </div>
            )}

            {paymentInfo && (
              <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-700">
                {paymentInfo}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || paymentStatus === 'loading'}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              {submitting || paymentStatus === 'loading'
                ? 'Processing...'
                : paymentMethod === 'RAZORPAY'
                ? `Pay ₹${grandTotal} with Razorpay`
                : 'Place Order'}
            </button>
          </div>
        </form>

        {/* Right Column - Order Summary */}
        <aside className="bg-white rounded-lg p-6 shadow-sm border border-gray-200 h-fit">
          <h3 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h3>

          <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
            {items.length === 0 ? (
              <p className="text-sm text-gray-500 italic">Your cart is empty</p>
            ) : (
              items.map((item) => (
                <div key={item._id} className="flex justify-between text-sm border-b border-gray-100 pb-3">
                  <div>
                    <p className="font-medium text-gray-900">{item.product?.name}</p>
                    <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                    {Number(item.product?.discount || 0) > 0 && (
                      <p className="text-xs text-green-600">-{item.product?.discount}% OFF</p>
                    )}
                  </div>
                  <p className="font-semibold text-gray-900">
                    ₹{getDiscountedPrice(item.product) * Number(item.quantity || 1)}
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Price Breakdown */}
          <div className="space-y-2 border-t border-gray-200 pt-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">₹{Math.round(discountedSubtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Delivery Charge:</span>
              <span className="font-medium">₹{Math.round(deliveryCharge)}</span>
            </div>
            {walletBalance > 0 && (
              <div className="flex justify-between text-sm bg-blue-50 p-2 rounded">
                <span className="text-gray-600">Wallet Balance:</span>
                <span className="font-medium text-blue-600">₹{Math.round(walletBalance)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold border-t border-gray-200 pt-4 mt-2">
              <span>Total:</span>
              <span className="text-blue-600">₹{grandTotal}</span>
            </div>
          </div>

          {/* Order Info */}
          <div className="mt-4 bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
            <p>📦 Free shipping on orders above ₹500</p>
            <p className="mt-1">✓ 100% Secure Checkout</p>
            <p className="mt-1">✓ Easy Returns & Refunds</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
