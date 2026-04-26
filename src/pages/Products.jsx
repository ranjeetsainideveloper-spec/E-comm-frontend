import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FiltersSidebar from '../components/product/FiltersSidebar';
import ProductCard from '../components/product/ProductCard';
import Loader from '../components/common/Loader';
import { fetchFilterMeta, fetchProducts } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import { fetchWishlist, toggleWishlist } from '../features/wishlist/wishlistSlice';
import api from '../services/api';
import usePageMeta from '../hooks/usePageMeta';

export default function Products() {
  usePageMeta({
    title: 'All Products | ShopVa',
    description: 'Browse ShopVa product listings with category, brand, size and rating filters for better shopping discovery.',
    url: 'https://shopva.in/products'
  });

  const dispatch = useDispatch();
  const { items, loading, pages, page, meta } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const wishlist = useSelector((state) => state.wishlist.items);
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [filters, setFilters] = useState({
    q: initialQuery,
    category: '',
    brand: '',
    size: '',
    minRating: 0,
    sort: 'newest',
    page: 1
  });

  useEffect(() => {
    dispatch(fetchFilterMeta());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchProducts(filters));
  }, [dispatch, filters]);

  useEffect(() => {
    const nextQuery = searchParams.get('q') || '';
    setFilters((prev) => (prev.q === nextQuery ? prev : { ...prev, q: nextQuery, page: 1 }));
  }, [searchParams]);

  useEffect(() => {
    if (user) dispatch(fetchWishlist());
  }, [dispatch, user]);

  const navigate = useNavigate();

  const addCart = (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    dispatch(addToCart({ productId: product._id, quantity: 1, size: product.sizes?.[0] || '' }));
  };

  const buyNow = async (product) => {
    if (!user) {
      navigate('/login');
      return;
    }
    await dispatch(addToCart({ productId: product._id, quantity: 1, size: product.sizes?.[0] || '' }));
    navigate('/checkout');
  };

  const likeProduct = async (productId) => {
    if (!user) {
      navigate('/login');
      return null;
    }
    const { data } = await api.post(`/products/${productId}/like`);
    return data.likes;
  };

  const updateSearchQuery = (value) => {
    setFilters((prev) => ({ ...prev, q: value, page: 1 }));
    const nextParams = new URLSearchParams(searchParams);
    if (value.trim()) nextParams.set('q', value);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  return (
    <section className="page-wrap grid gap-5 lg:grid-cols-4">
      <div className="space-y-4 lg:col-span-1">
        <input
          type="text"
          value={filters.q}
          onChange={(e) => updateSearchQuery(e.target.value)}
          placeholder="Search on ShopVa"
          className="w-full rounded-xl border border-slate-300 p-3"
        />
        <FiltersSidebar filters={filters} setFilters={setFilters} meta={meta} />
      </div>

      <div className="space-y-4 lg:col-span-3">
        <h2 className="text-2xl font-bold">Products</h2>
        {loading && <Loader text="Loading products..." />}
        {!loading && (
          <>
            <div className="shop-grid-market">
              {items.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={addCart}
                  onBuyNow={buyNow}
                  onWishlist={(id) => dispatch(toggleWishlist(id))}
                  onLike={likeProduct}
                  wishlisted={wishlist.some((w) => w._id === product._id)}
                />
              ))}
            </div>
            {items.length === 0 && (
              <div className="card p-6 text-sm text-slate-600">
                Abhi koi product available nahi hai. Admin panel se add kiye gaye real products hi yahan show honge.
              </div>
            )}
            <div className="flex items-center justify-center gap-2">
              <button
                className="rounded-lg border px-3 py-1"
                disabled={page <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              >
                Prev
              </button>
              <span className="text-sm">Page {page} / {pages}</span>
              <button
                className="rounded-lg border px-3 py-1"
                disabled={page >= pages}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
