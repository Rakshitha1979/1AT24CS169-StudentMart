import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  LogIn,
  LogOut,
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

export default function CustomerNavbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);

  const catRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (catRef.current && !catRef.current.contains(event.target)) {
        setCatOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/", { replace: true });
  };

  const defaultAddress =
    user?.savedAddresses?.find((addr) => addr.isDefault) ||
    user?.savedAddresses?.[0];

  const deliveryLabel = defaultAddress
    ? `${defaultAddress.city} ${defaultAddress.pincode}`
    : user?.address
    ? user.address.split(",")[0].slice(0, 18)
    : "Set Location";

  const closeAllMenus = () => {
    setMobileOpen(false);
    setCatOpen(false);
    setProfileOpen(false);
  };

  const homePath = user ? "/shop" : "/";
  const productsPath = user ? "/shop/products" : "/products";
  const aboutPath = user ? "/shop/about" : "/about";
  const contactPath = user ? "/shop/contact" : "/contact";

  return (
    <header className="cust-navbar">
      <div className="cust-navbar-inner">
        {/* Left: Logo & Brand */}
        <Link to={homePath} className="cust-brand" onClick={closeAllMenus}>
          <div className="cust-brand-icon">
            <Store size={22} />
          </div>
          <div className="cust-brand-text">
            <strong>StudentMart</strong>
            <span>Everything You Need for Campus Life.</span>
          </div>
        </Link>

        {/* Middle: Primary Links */}
        <nav className="cust-nav-links" aria-label="Main navigation">
          <NavLink
            to={homePath}
            end
            className={({ isActive }) => `cust-nav-link ${isActive ? "active" : ""}`}
          >
            Home
          </NavLink>

          <NavLink
            to={productsPath}
            className={({ isActive }) => `cust-nav-link ${isActive ? "active" : ""}`}
          >
            Browse Products
          </NavLink>

          {user && (
            <div className="cust-dropdown" ref={catRef}>
              <button
                type="button"
                className={`cust-nav-link cust-dropdown-trigger ${catOpen ? "open" : ""}`}
                onClick={() => setCatOpen((prev) => !prev)}
                aria-expanded={catOpen}
              >
                Categories <ChevronDown size={15} />
              </button>

              {catOpen && (
                <div className="cust-dropdown-menu cust-category-menu">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category}
                      to={`${productsPath}?category=${encodeURIComponent(category)}`}
                      className="cust-dropdown-item"
                      onClick={() => setCatOpen(false)}
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          <NavLink
            to={aboutPath}
            className={({ isActive }) => `cust-nav-link ${isActive ? "active" : ""}`}
          >
            About Us
          </NavLink>

          <NavLink
            to={contactPath}
            className={({ isActive }) => `cust-nav-link ${isActive ? "active" : ""}`}
          >
            Contact Us
          </NavLink>
        </nav>

        {/* Right: Guest (Login / Register) OR Authenticated Customer Actions */}
        <div className="cust-nav-actions">
          {!user ? (
            <div className="cust-guest-actions">
              <Link to="/login" className="cust-auth-btn outline">
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="cust-auth-btn solid">
                <UserPlus size={16} /> Register
              </Link>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="cust-location-pill"
                onClick={() => setLocationOpen(true)}
                title={
                  defaultAddress
                    ? `${defaultAddress.addressLine}, ${defaultAddress.city}`
                    : user?.address || "Set your delivery address"
                }
              >
                <MapPin size={16} />
                <span>{deliveryLabel}</span>
              </button>

              <Link
                to="/shop/wishlist"
                className="cust-icon-btn"
                aria-label={`Wishlist, ${wishlistCount} items`}
                title="Wishlist"
              >
                <Heart size={20} />
                {wishlistCount > 0 && (
                  <span className="cust-badge">{wishlistCount}</span>
                )}
              </Link>

              <Link
                to="/shop/cart"
                className="cust-icon-btn"
                aria-label={`Shopping cart, ${cartCount} items`}
                title="Shopping Cart"
              >
                <ShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="cust-badge">{cartCount}</span>
                )}
              </Link>

              <div className="cust-dropdown" ref={profileRef}>
                <button
                  type="button"
                  className="cust-profile-btn"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  aria-expanded={profileOpen}
                  aria-label="Profile menu"
                >
                  <span className="cust-avatar">
                    {user?.name?.[0]?.toUpperCase() || "S"}
                  </span>
                  <span className="cust-profile-name">
                    {user?.name?.split(" ")[0] || "Student"}
                  </span>
                  <ChevronDown size={15} />
                </button>

                {profileOpen && (
                  <div className="cust-dropdown-menu cust-profile-menu">
                    <div className="cust-profile-summary">
                      <strong>{user?.name || "Student"}</strong>
                      <span>{user?.email || ""}</span>
                    </div>
                    <Link
                      to="/profile"
                      className="cust-dropdown-item"
                      onClick={() => setProfileOpen(false)}
                    >
                      <UserRound size={16} /> My Profile
                    </Link>
                    <Link
                      to="/shop/orders"
                      className="cust-dropdown-item"
                      onClick={() => setProfileOpen(false)}
                    >
                      <Package size={16} /> My Orders
                    </Link>
                    <button
                      type="button"
                      className="cust-dropdown-item cust-logout-item"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          <button
            type="button"
            className="cust-mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="cust-mobile-drawer">
          <NavLink to={homePath} end className="cust-mobile-link" onClick={closeAllMenus}>
            Home
          </NavLink>
          <NavLink to={productsPath} className="cust-mobile-link" onClick={closeAllMenus}>
            Browse Products
          </NavLink>
          <NavLink to={aboutPath} className="cust-mobile-link" onClick={closeAllMenus}>
            About Us
          </NavLink>
          <NavLink to={contactPath} className="cust-mobile-link" onClick={closeAllMenus}>
            Contact Us
          </NavLink>

          {!user ? (
            <div className="cust-mobile-auth">
              <Link to="/login" className="cust-auth-btn outline" onClick={closeAllMenus}>
                <LogIn size={16} /> Login
              </Link>
              <Link to="/register" className="cust-auth-btn solid" onClick={closeAllMenus}>
                <UserPlus size={16} /> Register
              </Link>
            </div>
          ) : (
            <>
              <div className="cust-mobile-cats">
                <span className="cust-mobile-label">Categories</span>
                <div className="cust-mobile-cat-chips">
                  {CATEGORIES.map((category) => (
                    <Link
                      key={category}
                      to={`${productsPath}?category=${encodeURIComponent(category)}`}
                      className="cust-mobile-chip"
                      onClick={closeAllMenus}
                    >
                      {category}
                    </Link>
                  ))}
                </div>
              </div>
              <NavLink to="/shop/wishlist" className="cust-mobile-link" onClick={closeAllMenus}>
                Wishlist ({wishlistCount})
              </NavLink>
              <NavLink to="/shop/orders" className="cust-mobile-link" onClick={closeAllMenus}>
                My Orders
              </NavLink>
              <NavLink to="/profile" className="cust-mobile-link" onClick={closeAllMenus}>
                My Profile
              </NavLink>
              <button
                type="button"
                className="cust-mobile-link cust-mobile-loc-btn"
                onClick={() => {
                  closeAllMenus();
                  setLocationOpen(true);
                }}
              >
                <MapPin size={16} /> Delivery: {deliveryLabel}
              </button>
              <button type="button" className="cust-mobile-logout" onClick={handleLogout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          )}
        </div>
      )}

      {user && <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />}
    </header>
  );
}
