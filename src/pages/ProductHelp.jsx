import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { fetchMyOrders } from '../features/orders/orderSlice';
import usePageMeta from '../hooks/usePageMeta';

const supportTypes = [
  { value: 'RETURN', label: 'Return' },
  { value: 'REPLACE', label: 'Replace' },
  { value: 'OTHER', label: 'Other Help' }
];

const buildMediaUrl = (url = '') => {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  const base = (api.defaults.baseURL || '').replace('/api', '');
  return `${base}${url}`;
};

const isVideoFile = (url = '') => /\.(mp4|mov|webm|mkv|avi)$/i.test(url);

const prettyLabel = (value = '') =>
  value
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');

export default function ProductHelp() {
  usePageMeta({
    title: 'Product Help | Shopva',
    description: 'Raise return, replacement or other product help requests and chat with support on Shopva.',
    url: 'https://shopva.in/help'
  });

  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.items);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [supportType, setSupportType] = useState('RETURN');
  const [reason, setReason] = useState('');
  const [requestFiles, setRequestFiles] = useState([]);
  const [thread, setThread] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyFiles, setReplyFiles] = useState([]);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const supportClosed = thread?.supportExpired;

  useEffect(() => {
    dispatch(fetchMyOrders());
  }, [dispatch]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order._id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const openThread = async (orderId) => {
    try {
      setError('');
      const { data } = await api.get(`/orders/${orderId}/return-chat`);
      setSelectedOrderId(orderId);
      setThread(data);
      if (data.returnRequest?.type) {
        setSupportType(data.returnRequest.type);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load support chat');
    }
  };

  const submitRequest = async () => {
    if (!selectedOrderId) {
      setError('Please select an order first');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      const formData = new FormData();
      formData.append('reason', reason);
      formData.append('type', supportType);
      requestFiles.forEach((file) => formData.append('media', file));
      const { data } = await api.put(`/orders/${selectedOrderId}/return-request`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setThread(data);
      setReason('');
      setRequestFiles([]);
      dispatch(fetchMyOrders());
    } catch (err) {
      setError(err.response?.data?.message || 'Support request failed');
    } finally {
      setSubmitting(false);
    }
  };

  const sendReply = async () => {
    if (!selectedOrderId) return;
    try {
      setSubmitting(true);
      setError('');
      const formData = new FormData();
      formData.append('text', replyText);
      replyFiles.forEach((file) => formData.append('media', file));
      const { data } = await api.post(`/orders/${selectedOrderId}/return-chat/message`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setThread(data);
      setReplyText('');
      setReplyFiles([]);
    } catch (err) {
      setError(err.response?.data?.message || 'Message send failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-wrap space-y-5">
      <div className="overflow-hidden rounded-[20px] bg-gradient-to-r from-[#0f8b9d] via-[#176b87] to-[#0f172a] p-5 text-white shadow-[0_18px_40px_rgba(15,23,42,0.16)]">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/70">Support Desk</p>
        <h1 className="mt-3 text-3xl font-bold">Product Help Chat</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-100">
          Order select karo, phir `Return`, `Replace`, ya `Other Help` choose karke real chat style me support se baat karo.
        </p>
        {error && <p className="mt-4 rounded-2xl bg-white/12 px-4 py-3 text-sm text-[#fff4df]">{error}</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="card overflow-hidden rounded-[20px] border-[#d9ebee]">
          <div className="border-b border-slate-200 bg-[#f7fbfc] p-4">
            <h2 className="text-lg font-bold text-slate-900">Your Orders</h2>
            <p className="mt-1 text-sm text-slate-500">Chat start karne ke liye order choose karo.</p>
          </div>
          <div className="max-h-[640px] space-y-3 overflow-y-auto p-4">
            {orders.length === 0 && <p className="text-sm text-slate-500">Abhi koi order available nahi hai.</p>}
            {orders.map((order) => (
              <button
                key={order._id}
                type="button"
                onClick={() => openThread(order._id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedOrderId === order._id
                    ? 'border-[#0f8b9d] bg-[#eef9fa] shadow-[0_10px_24px_rgba(15,139,157,0.10)]'
                    : 'border-slate-200 bg-white hover:border-[#c8e3e7] hover:bg-[#fbfeff]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">Order #{order._id.slice(-8)}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {prettyLabel(order.orderStatus)} | {order.paymentMethod}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-600">
                    Rs.{Math.round(order.totalAmount)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <div className="overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 bg-[linear-gradient(180deg,#f7fbfc_0%,#ffffff_100%)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0f8b9d]">Live Support</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  {selectedOrder ? `Order #${selectedOrder._id.slice(-8)}` : 'Select an order to start chat'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {thread
                    ? `Issue: ${prettyLabel(thread.returnRequest?.type || supportType)} | Status: ${prettyLabel(thread.returnRequest?.status || 'REQUESTED')}`
                    : 'Support agent aapse yahin same conversation me baat karega.'}
                </p>
              </div>
              {selectedOrder && (
                <span className="rounded-full bg-[#eef9fa] px-3 py-2 text-sm font-semibold text-[#0f6d7a]">
                  {prettyLabel(selectedOrder.orderStatus)}
                </span>
              )}
            </div>
          </div>

          {!selectedOrderId ? (
            <div className="flex min-h-[620px] items-center justify-center bg-[radial-gradient(circle_at_top,#eef9fa_0%,#ffffff_40%)] p-8 text-center">
              <div className="max-w-md space-y-3">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">No chat selected</p>
                <h3 className="text-2xl font-bold text-slate-900">Order choose karo aur support conversation start karo</h3>
                <p className="text-sm leading-6 text-slate-500">
                  Return, replace ya other help ke liye ek order select karke chat panel open karo.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid min-h-[520px] grid-rows-[auto_1fr_auto] bg-[linear-gradient(180deg,#fbfdfd_0%,#f4f8f8_100%)]">
              {!thread && (
                <div className="border-b border-slate-200 bg-white p-5">
                  <div className="grid gap-3 md:grid-cols-[180px_minmax(0,1fr)] md:items-start">
                    <select
                      value={supportType}
                      onChange={(e) => setSupportType(e.target.value)}
                      className="w-full rounded-2xl border border-slate-300 bg-white p-3"
                    >
                      {supportTypes.map((type) => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                    <div className="space-y-3">
                      <textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        rows={4}
                        placeholder="Issue batao. Example: wrong item delivered, size issue, replace chahiye, ya other help."
                        className="w-full rounded-2xl border border-slate-300 bg-white p-4"
                      />
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          onChange={(e) => setRequestFiles(Array.from(e.target.files || []))}
                          className="w-full max-w-md text-sm"
                        />
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={submitRequest}
                          className="rounded-full bg-[#0f8b9d] px-5 py-3 font-semibold text-white shadow-[0_12px_24px_rgba(15,139,157,0.18)]"
                        >
                          {submitting ? 'Starting chat...' : 'Start Support Chat'}
                        </button>
                      </div>
                      {requestFiles.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {requestFiles.map((file) => (
                            <span key={file.name} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                              {file.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
                {thread && (
                  <div className={`rounded-2xl border p-3 text-sm ${supportClosed ? 'border-red-200 bg-red-50 text-red-700' : 'border-[#cde8ec] bg-[#f4fbfc] text-slate-700'}`}>
                    {supportClosed
                      ? 'Delivery ke 3 days ke baad customer message ya return request nahi bhej sakta.'
                      : `Support window open hai. Last date: ${thread.supportDeadline ? new Date(thread.supportDeadline).toLocaleString() : 'Available'}`}
                  </div>
                )}
                {!thread && (
                  <div className="mx-auto max-w-lg rounded-[24px] border border-dashed border-slate-300 bg-white/70 p-6 text-center">
                    <p className="text-sm font-semibold text-slate-700">Support chat abhi start nahi hui hai</p>
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      Upar type select karke first message bhejo. Uske baad chat bilkul conversation jaisi feel hogi.
                    </p>
                  </div>
                )}

                {(thread?.returnMessages || []).map((message) => {
                  const isAdmin = message.sender?.role === 'admin';
                  return (
                    <div key={message._id} className={`flex ${isAdmin ? 'justify-start' : 'justify-end'}`}>
                      <div className={`max-w-[85%] rounded-[20px] px-4 py-3 shadow-sm sm:max-w-[70%] ${
                        isAdmin
                          ? 'rounded-bl-md border border-slate-200 bg-white text-slate-800'
                          : 'rounded-br-md bg-gradient-to-r from-[#0f8b9d] to-[#176b87] text-white'
                      }`}>
                        <div className="flex items-center justify-between gap-3">
                          <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${isAdmin ? 'text-slate-400' : 'text-white/70'}`}>
                            {isAdmin ? 'Support Team' : 'You'}
                          </p>
                          <p className={`text-[11px] ${isAdmin ? 'text-slate-400' : 'text-white/70'}`}>
                            {new Date(message.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {message.text && (
                          <p className={`mt-2 text-sm leading-6 ${isAdmin ? 'text-slate-700' : 'text-white'}`}>
                            {message.text}
                          </p>
                        )}
                        {!!message.attachments?.length && (
                          <div className="mt-3 grid gap-3 sm:grid-cols-2">
                            {message.attachments.map((attachment) => {
                              const mediaUrl = buildMediaUrl(attachment);
                              return isVideoFile(attachment) ? (
                                <video
                                  key={attachment}
                                  src={mediaUrl}
                                  controls
                                  className="w-full rounded-2xl border border-white/20 bg-black/10"
                                />
                              ) : (
                                <img
                                  key={attachment}
                                  src={mediaUrl}
                                  alt="Support proof"
                                  className="w-full rounded-2xl border border-white/20 object-cover"
                                />
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {thread && (
                <div className="border-t border-slate-200 bg-white/95 p-4 backdrop-blur sm:p-5">
                  <div className="rounded-[20px] border border-slate-200 bg-slate-50 p-3 shadow-[0_14px_28px_rgba(15,23,42,0.05)]">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={3}
                      placeholder="Message type karo... admin aapko isi chat me reply karega"
                      className="w-full resize-none rounded-2xl border-0 bg-transparent p-3 text-sm focus:outline-none focus:ring-0"
                      disabled={supportClosed}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-3 pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          onChange={(e) => setReplyFiles(Array.from(e.target.files || []))}
                          className="text-sm"
                          disabled={supportClosed}
                        />
                        {replyFiles.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {replyFiles.map((file) => (
                              <span key={file.name} className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                                {file.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={submitting || supportClosed}
                        onClick={sendReply}
                        className="rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(15,23,42,0.18)]"
                      >
                        {supportClosed ? 'Support Closed' : submitting ? 'Sending...' : 'Send'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
