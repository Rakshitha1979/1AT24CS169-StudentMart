import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import StoreLayout from "./components/StoreLayout";
import { Login, Register } from "./pages/AuthPages";
import { AdminDashboard, AdminProducts, AdminUsers } from "./pages/AdminPages";
import ProductForm from "./pages/ProductForm";
import { ShopDashboard, ShopProducts } from "./pages/Marketplace";
import ProductDetail from "./pages/ProductDetail";
import Wishlist from "./pages/Wishlist";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import { CartPage, CheckoutPage } from "./pages/CartCheckout";
import { AdminOrders, MyOrders, OrderDetail } from "./pages/Orders";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import { useAuth } from "./context/AuthContext";

function PublicHomeEntry() {
  const { user, authLoading } = useAuth();
  if (authLoading) return <div className="page-loading">Loading StudentMart...</div>;
  if (user?.role === "admin") return <Navigate to="/admin" replace />;
  return <ShopDashboard />;
}

export default function App() {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public Storefront Routes (Accessible without login) */}
      <Route element={<StoreLayout />}>
        <Route path="/" element={<PublicHomeEntry />} />
        <Route path="/products" element={<ShopProducts />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />

        {/* Keep /shop public browsing aliases working for existing links */}
        <Route path="/shop" element={<ShopDashboard />} />
        <Route path="/shop/products" element={<ShopProducts />} />
        <Route path="/shop/products/:id" element={<ProductDetail />} />
        <Route path="/shop/about" element={<AboutUs />} />
        <Route path="/shop/contact" element={<ContactUs />} />
      </Route>

      {/* Shared Authenticated Route */}
      <Route element={<ProtectedRoute />}>
        <Route element={<StoreLayout />}>
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Customer-Only Protected Routes */}
      <Route element={<ProtectedRoute role="user" />}>
        <Route element={<StoreLayout />}>
          <Route path="/shop/wishlist" element={<Wishlist />} />
          <Route path="/shop/cart" element={<CartPage />} />
          <Route path="/shop/checkout" element={<CheckoutPage />} />
          <Route path="/shop/orders" element={<MyOrders />} />
          <Route path="/shop/orders/:id" element={<OrderDetail />} />
        </Route>
      </Route>

      {/* Admin-Only Protected Routes */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route element={<StoreLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/add" element={<ProductForm />} />
          <Route path="/admin/products/edit/:id" element={<ProductForm editing />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
