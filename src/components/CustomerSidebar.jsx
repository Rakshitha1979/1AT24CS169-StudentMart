import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Heart,
  Home,
  Info,
  Layers,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Package,
  ShoppingCart,
  Store,
  UserPlus,
  UserRound,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import LocationModal from "./LocationModal";

const CATEGORIES = [
  "Books",
  "Stationery",
  "Electronics",
  "Laptop Accessories",
  "Bags & Backpacks",
  "Hostel Essentials",
  "Lab & Engineering",
  "Daily Use",
  "Accessories",
  "Clothing",
  "Other"
];

export default function CustomerSidebar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catsExpanded, setCatsExpanded] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);

  const homePath = user ? "/shop" : "/";
  const productsPath = user ? "/shop/products" : "/products";
  const aboutPath = user ? "/shop/about" : "/about";
  const contactPath = user ? "/shop/contact" : "/contact";

  const defaultAddress =
    user?.savedAddresses?.find((addr) => addr.isDefault) ||
    user?.savedAddresses?.[0];

  const deliveryLabel = defaultAddress
    ? `${defaultAddress.city}, ${defaultAddress.pincode}`
    : user?.address
    ? user.address.split(",")[0].slice(0, 22)
    : "Set Delivery Location";

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    closeMobile();
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <>
      {/* Mobile-only compact header to toggle left sidebar */}
      <div className="cust-mobile-bar">
        <button
          type="button"
          className="cust-mobile-menu-btn"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <Link to={homePath} className="cust-brand">
          <div className="cust-brand-icon" style={{ width: 34, height: 34 }}>
            <Store size={18} />
          </div>
          <div className="cust-brand-text">
            <strong style={{ fontSize: 16 }}>StudentMart</strong>
          </div>
        </Link>

        {user ? (
          <Link to="/shop/cart" className="cust-icon-btn" aria-label="Shopping Cart">
            <ShoppingCart size={18} />
            {cartCount > 0 && <span className="cust-badge">{cartCount}</span>}
          </Link>
        ) : (
          <Link to="/login" className="cust-auth-btn solid" style={{ padding: "7px 12px", fontSize: 12 }}>
            Login
          </Link>
        )}
      </div>

      {mobileOpen && (
        <div
          className="cust-sidebar-backdrop"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      <aside className={`cust-sidebar ${mobileOpen ? "open" : ""}`} aria-label="Customer Navigation">
        {/* Top Brand */}
        <div className="cust-sidebar-top">
          <Link to={homePath} className="cust-brand" onClick={closeMobile}>
            <div className="cust-brand-icon">
              <Store size={22} />
            </div>
            <div className="cust-brand-text">
              <strong>StudentMart</strong>
              <span>Everything You Need for Campus Life.</span>
            </div>
          </Link>

          <button
            type="button"
            className="cust-sidebar-close"
            onClick={closeMobile}
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main Marketplace Links */}
        <div className="cust-sidebar-section">
          <span className="cust-sidebar-heading">MARKETPLACE</span>
          <nav className="cust-sidebar-nav">
            <NavLink
              to={homePath}
              end
              className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
              onClick={closeMobile}
            >
              <Home size={18} />
              <span>Home</span>
            </NavLink>

            <NavLink
              to={productsPath}
              className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
              onClick={closeMobile}
            >
              <Package size={18} />
              <span>Browse Products</span>
            </NavLink>

            <button
              type="button"
              className={`cust-side-link cust-side-accordion ${catsExpanded ? "expanded" : ""}`}
              onClick={() => setCatsExpanded((prev) => !prev)}
            >
              <Layers size={18} />
              <span>Categories</span>
              {catsExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </button>

            {catsExpanded && (
              <div className="cust-side-sublist">
                {CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    to={`${productsPath}?category=${encodeURIComponent(category)}`}
                    className="cust-side-sublink"
                    onClick={closeMobile}
                  >
                    {category}
                  </Link>
                ))}
              </div>
            )}

            <NavLink
              to={aboutPath}
              className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
              onClick={closeMobile}
            >
              <Info size={18} />
              <span>About Us</span>
            </NavLink>

            <NavLink
              to={contactPath}
              className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
              onClick={closeMobile}
            >
              <Mail size={18} />
              <span>Contact Us</span>
            </NavLink>
          </nav>
        </div>

        {/* Customer Account Links (Authenticated) OR Login/Register (Guest) */}
        {user ? (
          <>
            <div className="cust-sidebar-section">
              <span className="cust-sidebar-heading">MY SHOPPING</span>
              <nav className="cust-sidebar-nav">
                <NavLink
                  to="/shop/wishlist"
                  className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
                  onClick={closeMobile}
                >
                  <Heart size={18} />
                  <span>Wishlist</span>
                  {wishlistCount > 0 && (
                    <span className="cust-side-badge">{wishlistCount}</span>
                  )}
                </NavLink>

                <NavLink
                  to="/shop/cart"
                  className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
                  onClick={closeMobile}
                >
                  <ShoppingCart size={18} />
                  <span>Shopping Cart</span>
                  {cartCount > 0 && (
                    <span className="cust-side-badge">{cartCount}</span>
                  )}
                </NavLink>

                <NavLink
                  to="/shop/orders"
                  className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
                  onClick={closeMobile}
                >
                  <ClipboardList size={18} />
                  <span>My Orders</span>
                </NavLink>

                <NavLink
                  to="/profile"
                  className={({ isActive }) => `cust-side-link ${isActive ? "active" : ""}`}
                  onClick={closeMobile}
                >
                  <UserRound size={18} />
                  <span>My Profile</span>
                </NavLink>
              </nav>
            </div>

            <div className="cust-sidebar-footer">
              <button
                type="button"
                className="cust-side-location-btn"
                onClick={() => {
                  closeMobile();
                  setLocationOpen(true);
                }}
              >
                <MapPin size={16} />
                <div>
                  <small>Deliver to</small>
                  <strong>{deliveryLabel}</strong>
                </div>
              </button>

              <div className="cust-side-user">
                <div className="cust-avatar">
                  {user?.name?.[0]?.toUpperCase() || "S"}
                </div>
                <div className="cust-side-user-meta">
                  <strong>{user?.name}</strong>
                  <span>{user?.email}</span>
                </div>
              </div>

              <button
                type="button"
                className="cust-side-logout"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                <span>Logout</span>
              </button>
            </div>
          </>
        ) : (
          <div className="cust-sidebar-footer">
            <div className="cust-side-guest-card">
              <strong>Student Account</strong>
              <p>Sign in to use Wishlist, Cart, Saved Addresses, and Order Tracking.</p>
              <Link to="/login" className="cust-auth-btn solid" onClick={closeMobile}>
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="cust-auth-btn outline" onClick={closeMobile}>
                <UserPlus size={16} /> Register
              </Link>
            </div>
          </div>
        )}
      </aside>

      {user && (
        <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
      )}
    </>
  );
}
