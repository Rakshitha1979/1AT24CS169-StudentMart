import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Compass,
  GraduationCap,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Truck
} from "lucide-react";

export default function AboutUs() {
  return (
    <div className="sm-about-page">
      <section className="sm-about-hero">
        <span className="sm-hero-pill">
          <Sparkles size={14} /> ABOUT STUDENTMART
        </span>
        <h1>Everything You Need for Campus Life.</h1>
        <p>
          StudentMart is a dedicated campus e-commerce marketplace built to help
          college students discover, compare, and order academic and everyday
          essentials with ease.
        </p>
        <div className="sm-hero-actions">
          <Link to="/shop/products" className="sm-btn-primary">
            Explore Marketplace <ArrowRight size={17} />
          </Link>
          <Link to="/shop/contact" className="sm-btn-secondary">
            Contact Us
          </Link>
        </div>
      </section>

      <section className="sm-mv-grid">
        <article className="sm-mv-card">
          <div className="sm-why-icon">
            <Target size={22} />
          </div>
          <h2>Our Mission</h2>
          <p>
            To make campus shopping simple, transparent, and budget-friendly by
            bringing electronics, books, stationery, accessories, and apparel
            together in one trusted student platform.
          </p>
        </article>

        <article className="sm-mv-card">
          <div className="sm-why-icon">
            <Compass size={22} />
          </div>
          <h2>Our Vision</h2>
          <p>
            To become every student&apos;s go-to campus marketplace where quality
            study tools and daily essentials are always a few clicks away.
          </p>
        </article>
      </section>

      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">WHY CHOOSE US</span>
            <h2>Built Around Student Needs</h2>
            <p>Designed to save you time and effort throughout the semester.</p>
          </div>
        </div>

        <div className="sm-why-grid">
          <div className="sm-why-card">
            <div className="sm-why-icon">
              <GraduationCap size={22} />
            </div>
            <h3>Student-First Curation</h3>
            <p>
              Categories organized specifically for textbooks, tech, stationery,
              and hostel essentials.
            </p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <BookOpen size={22} />
            </div>
            <h3>Transparent Pricing</h3>
            <p>
              Clear pricing, real-time stock counts, and no hidden surprises at
              checkout.
            </p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <Truck size={22} />
            </div>
            <h3>Flexible Delivery</h3>
            <p>
              Save multiple hostel, PG, or home addresses and track orders from
              placement to delivery.
            </p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <ShieldCheck size={22} />
            </div>
            <h3>Secure & Reliable</h3>
            <p>
              Protected accounts, verified payment flows, and Cash on Delivery
              support.
            </p>
          </div>
        </div>
      </section>

      <section className="sm-about-cta">
        <div>
          <h2>Ready to start shopping?</h2>
          <p>Browse our latest campus arrivals and student essentials.</p>
        </div>
        <Link to="/shop/products" className="primary-action">
          <ShoppingBag size={17} /> Shop Now
        </Link>
      </section>
    </div>
  );
}
