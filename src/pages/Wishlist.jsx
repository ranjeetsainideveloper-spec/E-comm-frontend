import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import { fetchWishlist, toggleWishlist } from '../features/wishlist/wishlistSlice';
import { addToCart } from '../features/cart/cartSlice';
import api from '../services/api';

export default function Wishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const wishlist = useSelector((state) => state.wishlist.items);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const likeProduct = async (productId) => {
    try {
      const { data } = await api.post(`/products/${productId}/like`);
      return data.likes;
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to like product');
      return null;
    }
  };

  return (
    <section className="page-wrap space-y-4">
      <h2 className="text-2xl font-bold">Wishlist</h2>
      {wishlist.length === 0 && <p className="card p-4">No wishlist items.</p>}
      <div className="shop-grid-market">
        {wishlist.map((product) => (
          <ProductCard
            key={product._id}
            product={product}
            onAddToCart={(p) => dispatch(addToCart({ productId: p._id, quantity: 1, size: p.sizes?.[0] || '' }))}
            onBuyNow={async (p) => {
              await dispatch(addToCart({ productId: p._id, quantity: 1, size: p.sizes?.[0] || '' }));
              navigate('/checkout');
            }}
            onWishlist={(id) => dispatch(toggleWishlist(id))}
            onLike={likeProduct}
            wishlisted
          />
        ))}
      </div>
    </section>
  );
}
