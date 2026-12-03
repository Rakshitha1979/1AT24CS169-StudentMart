import React from "react";
import { Link } from "react-router-dom";
import { Store, ShieldCheck, Mail, MapPin, ArrowUpRight } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="cust-footer">
      <div className="cust-footer-inner">
        <div className="cust-footer-brand">
          <div className="cust-footer-logo-row">
            <div className="cust-brand-icon">
              <Store size={20} />
            </div>
            <div>
              <strong>StudentMart</strong>
              <span>Everything You Need for Campus Life.</span>
            </div>
          </div>
          <p>
            A dedicated student marketplace designed for affordable textbooks,
            electronics, stationery, and everyday campus essentials.
          </p>
          <div className="cust-footer-trust">
            <ShieldCheck size={16} />
            <span>Verified Campus Marketplace</span>
          </div>
        </div>

        <div className="cust-footer-col">
          <h4>Quick Links</h4>
          <Link to="/shop">Home</Link>
          <Link to="/shop/products">All Products</Link>
          <Link to="/shop/wishlist">Wishlist</Link>
          <Link to="/shop/cart">Shopping Cart</Link>
          <Link to="/shop/orders">My Orders</Link>
        </div>

        <div className="cust-footer-col">
          <h4>Customer Support</h4>
          <Link to="/profile">My Account</Link>
          <Link to="/shop/about">About StudentMart</Link>
          <Link to="/shop/contact">Contact Us</Link>
          <Link to="/shop/orders">Track Order</Link>
        </div>

        <div className="cust-footer-col">
          <h4>Campus Connect</h4>
          <span className="cust-footer-info">
            <MapPin size={15} /> Campus Marketplace Hub
          </span>
          <Link to="/shop/contact" className="cust-footer-info">
            <Mail size={15} /> Send Support Message
          </Link>
          <div className="cust-social-links">
            <a href="#top" aria-label="StudentMart Community">
              Community <ArrowUpRight size={13} />
            </a>
            <Link to="/shop/about">
              Mission <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      <div className="cust-footer-bottom">
        <span>© {year} StudentMart. All rights reserved.</span>
        <span>Built for students · Shop smarter. Study better. Live easier.</span>
      </div>
    </footer>
  );
}
