import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RatingStars from '../common/RatingStars';

export default function ProductCard({ product, onAddToCart, onBuyNow, onWishlist, onLike, wishlisted = false }) {
  const finalPrice = product.finalPrice || product.price - (product.price * (product.discount || 0)) / 100;
  const [likeCount, setLikeCount] = useState(product?.likes?.length || 0);

  useEffect(() => {
    setLikeCount(product?.likes?.length || 0);
  }, [product]);

  const handleLike = async () => {
    if (!onLike) return;
    const updatedCount = await onLike(product._id);
    if (typeof updatedCount === 'number') setLikeCount(updatedCount);
  };

  return (
    <article className="shop-product-card card overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={`/products/${product._id}`}>
        <img
          src={product.thumbnail || product.images?.[0] || 'https://via.placeholder.com/300'}
          alt={product.name}
          className="shop-product-card-image w-full object-cover"
        />
      </Link>
      <div className="space-y-1.5 p-2.5 sm:p-3">
        <div className="flex items-center justify-between">
          <span className="rounded bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
            {product.discount || 0}% OFF
          </span>
          <span className="text-[11px] text-slate-500">Stock: {product.stock || 0}</span>
        </div>
        <div className="flex items-start justify-between gap-2">
          <Link to={`/products/${product._id}`} className="line-clamp-2 text-[13px] font-semibold leading-[1.25rem] text-slate-800 sm:text-sm">
            {product.name}
          </Link>
          <button
            type="button"
            onClick={() => { if (onWishlist) onWishlist(product._id); }}
            disabled={!onWishlist}
            className={`rounded-md border px-2 py-1 text-[11px] font-semibold ${!onWishlist ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            {wishlisted ? 'Saved' : 'Save'}
          </button>
        </div>
        <p className="truncate text-[11px] text-slate-500 sm:text-xs">{product.brand}</p>
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-brand-700 sm:text-base">Rs.{Math.round(finalPrice)}</p>
          {product.discount > 0 && (
            <>
              <p className="text-[11px] text-slate-400 line-through">Rs.{product.price}</p>
              <p className="text-[11px] font-semibold text-emerald-600">{product.discount}% OFF</p>
            </>
          )}
        </div>
        <RatingStars value={product.ratings || 0} />
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleLike}
            disabled={!onLike}
            className={`rounded-lg border border-slate-300 px-2 py-2 text-[11px] font-semibold sm:px-3 sm:text-xs ${!onLike ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            Like ({likeCount})
          </button>
          <Link
            to={`/products/${product._id}`}
            className="rounded-lg border border-slate-300 px-2 py-2 text-center text-[11px] font-semibold sm:px-3 sm:text-xs"
          >
            Comment
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            className="rounded-lg bg-brand-500 px-2 py-2 text-[12px] font-semibold text-white hover:bg-brand-600 sm:px-3 sm:text-sm"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => onBuyNow?.(product)}
            className="rounded-lg bg-slate-900 px-2 py-2 text-[12px] font-semibold text-white hover:bg-slate-800 sm:px-3 sm:text-sm"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
