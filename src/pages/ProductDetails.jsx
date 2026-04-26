import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import api from '../services/api';
import { fetchProductDetails } from '../features/products/productSlice';
import { addToCart } from '../features/cart/cartSlice';
import RatingStars from '../components/common/RatingStars';
import usePageMeta from '../hooks/usePageMeta';

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { selected: product, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);

  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);
  const [productLikes, setProductLikes] = useState(0);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    dispatch(fetchProductDetails(id));
  }, [dispatch, id]);

  useEffect(() => {
    setSize(product?.sizes?.[0] || '');
    setProductLikes(product?.likes?.length || 0);
    setActiveImageIndex(0);
  }, [product]);

  usePageMeta({
    title: product ? `${product.name} | Shopva` : 'Product Details | Shopva',
    description: product?.description || 'View product details, pricing, ratings and reviews on Shopva.',
    image: product?.thumbnail || product?.images?.[0] || '/shopva_logo.jpg',
    url: `https://shopva.in/products/${id}`
  });

  if (!product) {
    return (
      <div className="page-wrap">
        <div className="card p-6 text-sm text-slate-600">
          {error || 'Product details loading...'}
        </div>
      </div>
    );
  }

  const finalPrice = product.finalPrice || product.price - (product.price * (product.discount || 0)) / 100;
  const galleryImages = [product.thumbnail, ...(product.images || [])].filter(Boolean);
  const uniqueGalleryImages = [...new Set(galleryImages)];
  const activeImage = uniqueGalleryImages[activeImageIndex] || uniqueGalleryImages[0];

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to comment and rate.');
      return;
    }
    if (!comment.trim()) {
      alert('Please add a comment.');
      return;
    }
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setComment('');
      setRating(5);
      dispatch(fetchProductDetails(id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to post comment');
    }
  };

  const toggleProductLike = async () => {
    if (!user) {
      alert('Please login to like this product.');
      return;
    }
    try {
      const { data } = await api.post(`/products/${id}/like`);
      setProductLikes(data.likes || 0);
      dispatch(fetchProductDetails(id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to like');
    }
  };

  const voteReview = async (reviewId, mode) => {
    if (!user) {
      alert('Please login to vote on reviews.');
      return;
    }
    try {
      await api.post(`/reviews/${reviewId}/vote`, { mode });
      dispatch(fetchProductDetails(id));
    } catch (err) {
      alert(err.response?.data?.message || 'Voting failed');
    }
  };

  const addCart = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    dispatch(addToCart({ productId: product._id, quantity: qty, size }));
  };

  const buyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    await dispatch(addToCart({ productId: product._id, quantity: qty, size }));
    navigate('/checkout');
  };

  const openLightbox = (index) => {
    setActiveImageIndex(index);
    setLightboxOpen(true);
  };

  const goToPrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? uniqueGalleryImages.length - 1 : prev - 1));
  };

  const goToNextImage = () => {
    setActiveImageIndex((prev) => (prev === uniqueGalleryImages.length - 1 ? 0 : prev + 1));
  };

  return (
    <section className="page-wrap grid gap-6 lg:grid-cols-2">
      <div className="space-y-3">
        <button type="button" className="block w-full" onClick={() => openLightbox(activeImageIndex)}>
          <img
            src={activeImage}
            alt={product.name}
            className="h-[420px] w-full rounded-2xl border border-slate-200 object-cover"
          />
        </button>
        <div className="grid grid-cols-4 gap-2">
          {uniqueGalleryImages.slice(0, 4).map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActiveImageIndex(index)}
              className={`overflow-hidden rounded-lg border ${activeImageIndex === index ? 'border-[#0f8b9d]' : 'border-slate-200'}`}
            >
              <img src={image} alt={`${product.name} ${index + 1}`} className="h-20 w-full object-cover" />
            </button>
          ))}
        </div>
        <p className="text-sm text-slate-500">Image par click karke fullscreen gallery me sab photos dekh sakte ho.</p>
      </div>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">{product.name}</h1>
        <RatingStars value={product.ratings || 0} />
        <p className="text-slate-600">{product.description}</p>
        <div className="flex items-center gap-3">
          <p className="text-2xl font-bold text-brand-700">Rs.{Math.round(finalPrice)}</p>
          {product.discount > 0 && <p className="text-sm text-emerald-600">{product.discount}% OFF</p>}
          <button onClick={toggleProductLike} className="rounded-lg border px-3 py-1 text-sm">
            Like Product ({productLikes})
          </button>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">Select size</p>
          <div className="flex flex-wrap gap-2">
            {(product.sizes || []).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-lg border px-3 py-1 text-sm ${size === s ? 'border-brand-600 bg-brand-50' : ''}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-semibold">Quantity</p>
          <input
            type="number"
            min="1"
            max={product.stock || 99}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value) || 1)}
            className="w-20 rounded-lg border border-slate-300 p-2"
          />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={addCart} className="rounded-lg bg-slate-900 px-5 py-2 font-semibold text-white">Add to cart</button>
          <button type="button" onClick={buyNow} className="rounded-lg bg-brand-500 px-5 py-2 font-semibold text-white">Buy now</button>
        </div>

        <div className="card p-4">
          <h3 className="mb-3 font-semibold">Reviews</h3>
          <div className="space-y-3">
            {(product.reviews || []).map((review) => (
              <div key={review._id} className="border-b border-slate-100 pb-2">
                <p className="text-sm font-semibold">{review.user?.name}</p>
                <RatingStars value={review.rating} />
                <p className="text-sm text-slate-600">{review.comment}</p>
                <p className="text-xs text-slate-400">Like: {review.likes?.length || 0} | Dislike: {review.dislikes?.length || 0}</p>
                <div className="mt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => voteReview(review._id, 'like')}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    Like
                  </button>
                  <button
                    type="button"
                    onClick={() => voteReview(review._id, 'dislike')}
                    className="rounded border px-2 py-1 text-xs"
                  >
                    Dislike
                  </button>
                </div>
              </div>
            ))}
          </div>

          {user && (
            <form onSubmit={submitReview} className="mt-4 space-y-2">
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="rounded-lg border border-slate-300 p-2">
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Star</option>)}
              </select>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your review"
                className="w-full rounded-lg border border-slate-300 p-3"
                rows={3}
                required
              />
              <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-white">Comment & Rate</button>
            </form>
          )}
        </div>
      </div>

      {lightboxOpen && (
        <div className="product-lightbox" onClick={() => setLightboxOpen(false)}>
          <div className="product-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="product-lightbox-close" onClick={() => setLightboxOpen(false)}>×</button>
            {uniqueGalleryImages.length > 1 && (
              <button type="button" className="product-lightbox-nav product-lightbox-prev" onClick={goToPrevImage}>
                ‹
              </button>
            )}
            <img src={activeImage} alt={product.name} className="product-lightbox-image" />
            {uniqueGalleryImages.length > 1 && (
              <button type="button" className="product-lightbox-nav product-lightbox-next" onClick={goToNextImage}>
                ›
              </button>
            )}
            <div className="product-lightbox-strip">
              {uniqueGalleryImages.map((image, index) => (
                <button
                  key={image}
                  type="button"
                  onClick={() => setActiveImageIndex(index)}
                  className={`product-lightbox-thumb ${activeImageIndex === index ? 'active' : ''}`}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
