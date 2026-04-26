import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import PrivateRoute from './components/layout/PrivateRoute';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Orders from './pages/Orders';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Wishlist from './pages/Wishlist';
import PolicyPage from './pages/PolicyPage';
import ProductHelp from './pages/ProductHelp';
import { fetchProfile } from './features/auth/authSlice';
import usePageMeta from './hooks/usePageMeta';

function NotFound() {
  usePageMeta({
    title: 'Page Not Found | Shopva',
    description: 'The page you are looking for is not available on Shopva.'
  });
  return <div className="page-wrap py-12 text-center">Page not found</div>;
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    if (localStorage.getItem('token')) dispatch(fetchProfile());
  }, [dispatch]);

  return (
    <div className="min-h-screen transition-colors duration-300">
      <Navbar />
      <main className="py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
          <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
          <Route path="/help" element={<PrivateRoute><ProductHelp /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
          <Route path="/wishlist" element={<PrivateRoute><Wishlist /></PrivateRoute>} />
          <Route path="/privacy" element={<PolicyPage policyKey="privacy" />} />
          <Route path="/terms" element={<PolicyPage policyKey="terms" />} />
          <Route path="/returns" element={<PolicyPage policyKey="returns" />} />
          <Route path="/shipping" element={<PolicyPage policyKey="shipping" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
