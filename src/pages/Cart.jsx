import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, removeCartItem, updateCartItem } from '../features/cart/cartSlice';

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, error } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const buyNow = () => {
    navigate('/checkout');
  };

  const getDiscountedPrice = (product) => {
    const price = Number(product?.price || 0);
    const discount = Number(product?.discount || 0);
    return Math.round(price - (price * discount) / 100);
  };

  const discountedSubtotal = items.reduce(
    (sum, item) => sum + getDiscountedPrice(item.product) * Number(item.quantity || 1),
    0
  );

  return (
    <section className="page-wrap grid gap-4 lg:grid-cols-3">
      <div className="space-y-3 lg:col-span-2">
        <h2 className="text-2xl font-bold">My Cart</h2>
        {error && <p className="card border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {items.length === 0 && <p className="card p-4">Cart is empty.</p>}
        {items.map((item) => (
          <div key={item._id} className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <img src={item.product?.thumbnail || item.product?.images?.[0]} alt={item.product?.name} className="h-24 w-24 rounded-lg object-cover" />
            <div className="flex-1">
              <p className="font-semibold">{item.product?.name}</p>
              <p className="text-sm text-slate-500">Size: {item.size || 'N/A'}</p>
              <div className="flex items-center gap-2 text-sm">
                <p className="font-semibold text-slate-700">Rs.{getDiscountedPrice(item.product)}</p>
                {Number(item.product?.discount || 0) > 0 && (
                  <>
                    <p className="text-slate-400 line-through">Rs.{Math.round(item.product?.price || 0)}</p>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {item.product?.discount}% OFF
                    </span>
                  </>
                )}
              </div>
            </div>
            <input
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => dispatch(updateCartItem({ itemId: item._id, quantity: Number(e.target.value) || 1 }))}
              className="w-20 rounded border border-slate-300 p-2"
            />
            <div className="flex gap-2">
              <button onClick={buyNow} className="rounded bg-slate-900 px-3 py-2 text-sm text-white">Buy Now</button>
              <button onClick={() => dispatch(removeCartItem(item._id))} className="rounded border px-3 py-2 text-sm">Remove</button>
            </div>
          </div>
        ))}
      </div>
      <aside className="card h-fit space-y-3 p-4">
        <h3 className="text-lg font-bold">Order Summary</h3>
        <p className="text-sm text-slate-500">Items: {items.length}</p>
        <p className="text-xl font-bold">Subtotal: Rs.{Math.round(discountedSubtotal)}</p>
        <Link to="/checkout" className="block rounded-lg bg-brand-500 px-4 py-2 text-center font-semibold text-white">Proceed to checkout</Link>
      </aside>
    </section>
  );
}
