import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { fetchMyOrders } from '../features/orders/orderSlice';

const buildMediaUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = (api.defaults.baseURL || '').replace('/api', '');
  return `${base}${url}`;
};

const isVideoFile = (url = '') => /\.(mp4|mov|webm|mkv|avi)$/i.test(url);

export default function Orders() {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.items);
  const { user } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const [paymentMessage, setPaymentMessage] = useState('');
  const [activeReturnOrderId, setActiveReturnOrderId] = useState('');
  const [returnChat, setReturnChat] = useState(null);
  const [returnReason, setReturnReason] = useState('');
  const [returnFiles, setReturnFiles] = useState([]);
  const [chatMessage, setChatMessage] = useState('');
  const [chatFiles, setChatFiles] = useState([]);
  const [actionError, setActionError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const formatSupportNotice = (order) => {
    if (order.supportExpired) return 'Support aur return window close ho chuki hai.';
    if (!order.supportDeadline) return 'Support available.';
    return `Delivery ke 3 days ke andar hi support/return request bhej sakte ho. Last date: ${new Date(order.supportDeadline).toLocaleString()}`;
  };

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  useEffect(() => {
    const paymentOrderId = searchParams.get('paymentOrder');
    if (!paymentOrderId) return undefined;

    let cancelled = false;
    let attempts = 0;

    const checkPayment = async () => {
      try {
        const { data } = await api.get(`/payment/razorpay/status/${paymentOrderId}`);
        if (cancelled) return;

        if (data.paymentStatus === 'PAID') {
          setPaymentMessage('Razorpay payment successful. Your order is confirmed.');
          setSearchParams({});
          dispatch(fetchMyOrders());
          return;
        }

        if (data.paymentStatus === 'FAILED') {
          setPaymentMessage('Razorpay payment failed. Please try again.');
          setSearchParams({});
          dispatch(fetchMyOrders());
          return;
        }

        attempts += 1;
        if (attempts < 12) {
          setTimeout(checkPayment, 4000);
        } else {
          setPaymentMessage('Payment is still processing. Refresh this page after a few seconds.');
          setSearchParams({});
        }
      } catch (error) {
        if (!cancelled) {
          setPaymentMessage(error.response?.data?.message || 'Unable to verify payment right now.');
          setSearchParams({});
        }
      }
    };

    checkPayment();
    return () => {
      cancelled = true;
    };
  }, [dispatch, searchParams, setSearchParams]);

  const loadReturnChat = async (orderId) => {
    try {
      setActionError('');
      const { data } = await api.get(`/orders/${orderId}/return-chat`);
      setReturnChat(data);
      setActiveReturnOrderId(orderId);
    } catch (error) {
      setActionError(error.response?.data?.message || 'Unable to load return conversation');
    }
  };

  const cancelOrder = async (id) => {
    await api.put(`/orders/${id}/cancel`);
    dispatch(fetchMyOrders());
  };

  const requestReturn = async (id) => {
    try {
      setSubmitting(true);
      setActionError('');
      const formData = new FormData();
      formData.append('reason', returnReason);
      returnFiles.forEach((file) => formData.append('media', file));
      const { data } = await api.put(`/orders/${id}/return-request`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setReturnReason('');
      setReturnFiles([]);
      setReturnChat(data);
      setActiveReturnOrderId(id);
      dispatch(fetchMyOrders());
    } catch (error) {
      setActionError(error.response?.data?.message || 'Return request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const sendReturnMessage = async (orderId) => {
    try {
      setSubmitting(true);
      setActionError('');
      const formData = new FormData();
      formData.append('text', chatMessage);
      chatFiles.forEach((file) => formData.append('media', file));
      const { data } = await api.post(`/orders/${orderId}/return-chat/message`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setChatMessage('');
      setChatFiles([]);
      setReturnChat(data);
      dispatch(fetchMyOrders());
    } catch (error) {
      setActionError(error.response?.data?.message || 'Message send failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-wrap space-y-4">
      <h2 className="text-2xl font-bold">My Orders</h2>
      <p className="text-sm text-slate-500">
        Cancel: PLACED/CONFIRMED orders | Return: DELIVERED orders | Return chat: photo/video proof ke saath
      </p>
      <div>
        <Link to="/help" className="inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          Open Product Help
        </Link>
      </div>
      {paymentMessage && <p className="card p-4 text-sm">{paymentMessage}</p>}
      {actionError && <p className="card p-4 text-sm text-red-600">{actionError}</p>}
      {orders.length === 0 && <p className="card p-4">No orders found.</p>}
      {orders.map((order) => {
        const isReturnOpen = activeReturnOrderId === order._id;
        const canOpenReturnChat = ['DELIVERED', 'RETURN_REQUESTED', 'RETURNED'].includes(order.orderStatus);
        const supportClosed = order.supportExpired && order.orderStatus === 'DELIVERED';

        return (
          <article key={order._id} className="card space-y-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">Order #{order._id.slice(-8)}</p>
              <p className="rounded bg-slate-100 px-2 py-1 text-xs">{order.orderStatus}</p>
            </div>
            <p className="text-sm text-slate-500">Payment: {order.paymentStatus} ({order.paymentMethod})</p>
            <p className="text-lg font-bold text-brand-700">Rs.{Math.round(order.totalAmount)}</p>
            <p className={`text-xs ${order.supportExpired ? 'text-red-600' : 'text-slate-500'}`}>{formatSupportNotice(order)}</p>
            <div className="flex flex-wrap gap-2">
              {['PLACED', 'CONFIRMED'].includes(order.orderStatus) && (
                <button
                  onClick={() => cancelOrder(order._id)}
                  className="rounded border border-red-300 bg-red-50 px-3 py-1 text-xs font-semibold text-red-700"
                >
                  Cancel Order
                </button>
              )}
              {canOpenReturnChat && (
                <button
                  onClick={() => loadReturnChat(order._id)}
                  className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                >
                  {order.orderStatus === 'DELIVERED' ? 'Open Support' : 'Open Return Chat'}
                </button>
              )}
            </div>

            {isReturnOpen && (
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-800">Return Support Thread</p>
                  <p className="text-xs text-slate-500">
                    Yahan aap photo ya video bhej sakte ho taki company item verify ho sake.
                  </p>
                </div>

                {!user?.refundDetails?.upiId && !user?.refundDetails?.accountNumber && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-sm text-slate-700">
                    Refund smoothly lene ke liye apni bank ya UPI details pehle{' '}
                    <Link to="/settings" className="font-semibold text-[#0f8b9d] underline underline-offset-2">
                      Settings
                    </Link>{' '}
                    me save kar do.
                  </div>
                )}

                {order.orderStatus === 'DELIVERED' && !supportClosed && (
                  <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
                    <textarea
                      value={returnReason}
                      onChange={(e) => setReturnReason(e.target.value)}
                      placeholder="Return reason likho. Example: wrong product, size issue, damaged item."
                      className="w-full rounded-lg border border-slate-300 p-3"
                      rows={3}
                    />
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={(e) => setReturnFiles(Array.from(e.target.files || []))}
                      className="w-full"
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => requestReturn(order._id)}
                      className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white"
                    >
                      {submitting ? 'Submitting...' : 'Submit Return Request'}
                    </button>
                  </div>
                )}

                {order.orderStatus === 'DELIVERED' && supportClosed && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    3 days ke baad return ya support message allowed nahi hai.
                  </div>
                )}

                {(returnChat?.returnMessages || []).length > 0 && (
                  <div className="space-y-3">
                    {(returnChat.returnMessages || []).map((message) => (
                      <div key={message._id} className="rounded-xl border border-slate-200 bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-800">
                            {message.sender?.role === 'admin' ? 'Admin' : 'You'}
                          </p>
                          <p className="text-xs text-slate-400">
                            {new Date(message.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {message.text && <p className="mt-2 text-sm text-slate-700">{message.text}</p>}
                        {!!message.attachments?.length && (
                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {message.attachments.map((attachment) => {
                              const mediaUrl = buildMediaUrl(attachment);
                              return isVideoFile(attachment) ? (
                                <video key={attachment} src={mediaUrl} controls className="w-full rounded-lg border border-slate-200" />
                              ) : (
                                <img key={attachment} src={mediaUrl} alt="Return proof" className="w-full rounded-lg border border-slate-200 object-cover" />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {order.orderStatus !== 'DELIVERED' && !returnChat?.supportExpired && (
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
                    <textarea
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      placeholder="Admin ko message bhejo"
                      className="w-full rounded-lg border border-slate-300 p-3"
                      rows={3}
                    />
                    <input
                      type="file"
                      accept="image/*,video/*"
                      multiple
                      onChange={(e) => setChatFiles(Array.from(e.target.files || []))}
                      className="w-full"
                    />
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => sendReturnMessage(order._id)}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
                    >
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                )}

                {order.orderStatus !== 'DELIVERED' && returnChat?.supportExpired && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    Is order ka support chat window close ho chuka hai.
                  </div>
                )}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}
