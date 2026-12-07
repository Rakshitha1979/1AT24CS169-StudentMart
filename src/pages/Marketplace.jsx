import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Backpack,
  BookOpen,
  Coffee,
  Cpu,
  Flame,
  FlaskConical,
  GraduationCap,
  Home,
  Laptop,
  Package,
  PenTool,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
  Truck,
  Watch
} from "lucide-react";
import { useProducts } from "../context/ProductContext";
import { useWishlist } from "../context/WishlistContext";
import ProductCard from "../components/ProductCard";

export const ALL_CATEGORIES = [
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

const CATEGORY_CARDS = [
  { name: "Books", desc: "Textbooks & notes", icon: BookOpen },
  { name: "Stationery", desc: "Pens & organizers", icon: PenTool },
  { name: "Electronics", desc: "Audio & power", icon: Cpu },
  { name: "Laptop Accessories", desc: "Stands, mice & hubs", icon: Laptop },
  { name: "Bags & Backpacks", desc: "College bags", icon: Backpack },
  { name: "Hostel Essentials", desc: "Kettle, desk & power", icon: Home },
  { name: "Lab & Engineering", desc: "Lab coats & kits", icon: FlaskConical },
  { name: "Daily Use", desc: "Bottles & lunchboxes", icon: Coffee },
  { name: "Accessories", desc: "Campus gear", icon: Watch },
  { name: "Clothing", desc: "Campus hoodies", icon: Shirt }
];

export function ProductGrid({ products = [] }) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  return (
    <div className="sm-products-grid">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          product={product}
          isWishlisted={isInWishlist(product._id)}
          onToggleWishlist={toggleWishlist}
        />
      ))}
    </div>
  );
}

// ==========================================
// CUSTOMER / PUBLIC HOME PAGE
// ==========================================
export function ShopDashboard() {
  const { products, loading, error } = useProducts();

  const featuredProducts = useMemo(() => {
    const flagged = products.filter((p) => p.isFeatured && Number(p.stock || 0) > 0);
    if (flagged.length >= 4) return flagged.slice(0, 4);
    const inStock = products.filter((p) => Number(p.stock || 0) > 0);
    return (inStock.length > 0 ? inStock : products).slice(0, 4);
  }, [products]);

  const bestSellers = useMemo(() => {
    const flagged = products.filter((p) => p.isBestSeller);
    return (flagged.length >= 4 ? flagged : products).slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [products]);

  const studentEssentials = useMemo(() => {
    const essentialCats = new Set([
      "Hostel Essentials",
      "Lab & Engineering",
      "Stationery",
      "Daily Use"
    ]);
    const matched = products.filter((p) => essentialCats.has(p.category));
    return (matched.length >= 4 ? matched : products).slice(0, 4);
  }, [products]);

  const discountedProducts = useMemo(() => {
    return products
      .filter(
        (p) =>
          Number(p.originalPrice) > Number(p.price) &&
          Number(p.originalPrice) > 0
      )
      .slice(0, 4);
  }, [products]);

  return (
    <div className="sm-home">
      {/* A. HERO SECTION */}
      <section className="sm-hero">
        <div className="sm-hero-copy">
          <span className="sm-hero-pill">
            <Sparkles size={14} /> Campus Student Marketplace
          </span>
          <h1>Everything You Need for Campus Life.</h1>
          <p>Shop smarter. Study better. Live easier.</p>
          <div className="sm-hero-actions">
            <Link to="/products" className="sm-btn-primary">
              Shop Now <ArrowRight size={17} />
            </Link>
            <a href="#categories" className="sm-btn-secondary">
              Explore Categories
            </a>
          </div>
        </div>

        <div className="sm-hero-visual">
          <div className="sm-hero-card">
            <div className="sm-hero-mini-grid">
              <div className="sm-hero-mini-item">
                <Laptop size={22} />
                <strong>{loading ? "..." : products.length}</strong>
                <span>Active Listings</span>
              </div>
              <div className="sm-hero-mini-item">
                <GraduationCap size={22} />
                <strong>{CATEGORY_CARDS.length}</strong>
                <span>Campus Categories</span>
              </div>
              <div className="sm-hero-mini-item">
                <Truck size={22} />
                <strong>Fast</strong>
                <span>Campus Delivery</span>
              </div>
              <div className="sm-hero-mini-item">
                <ShieldCheck size={22} />
                <strong>100%</strong>
                <span>Secure Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* B. SHOP BY CATEGORY */}
      <section id="categories">
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">BROWSE BY CATEGORY</span>
            <h2>Shop by Category</h2>
            <p>Curated essentials across books, tech, hostel, and lab gear.</p>
          </div>
          <Link to="/products" className="sm-view-all">
            All Products <ArrowRight size={15} />
          </Link>
        </div>

        <div className="sm-category-grid sm-category-grid-5">
          {CATEGORY_CARDS.map(({ name, desc, icon: Icon }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className="sm-category-card"
            >
              <div className="sm-category-icon">
                <Icon size={23} />
              </div>
              <strong>{name}</strong>
              <span>{desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* C. FEATURED PRODUCTS */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">CURATED FOR YOU</span>
            <h2>Featured Products</h2>
            <p>Handpicked campus favorites ready to order right now.</p>
          </div>
          <Link to="/products" className="sm-view-all">
            View All <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : error ? (
          <div className="form-error">{error}</div>
        ) : featuredProducts.length > 0 ? (
          <ProductGrid products={featuredProducts} />
        ) : (
          <div className="products-empty">
            <Package size={40} />
            <h3>No products available yet</h3>
            <p>Check back soon for new campus listings.</p>
          </div>
        )}
      </section>

      {/* D. BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section>
          <div className="sm-section-head">
            <div>
              <span className="sm-section-eyebrow">
                <Flame size={13} style={{ verticalAlign: "text-top" }} /> STUDENT FAVORITES
              </span>
              <h2>Best Sellers</h2>
              <p>Most popular items across campus hostels and departments.</p>
            </div>
            <Link to="/products" className="sm-view-all">
              Shop Best Sellers <ArrowRight size={15} />
            </Link>
          </div>
          <ProductGrid products={bestSellers} />
        </section>
      )}

      {/* E. SPECIAL OFFERS (GENUINE DISCOUNTS ONLY) */}
      {discountedProducts.length > 0 && (
        <section>
          <div className="sm-section-head">
            <div>
              <span className="sm-section-eyebrow">
                <Tag size={13} style={{ verticalAlign: "text-top" }} /> GENUINE SAVINGS
              </span>
              <h2>Special Offers</h2>
              <p>Active student discounts on textbooks, tech, and hostel essentials.</p>
            </div>
            <Link to="/products" className="sm-view-all">
              View Deals <ArrowRight size={15} />
            </Link>
          </div>
          <ProductGrid products={discountedProducts} />
        </section>
      )}

      {/* F. NEW ARRIVALS */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">FRESHLY LISTED</span>
            <h2>New Arrivals</h2>
            <p>Recently added products in the StudentMart catalog.</p>
          </div>
          <Link to="/products" className="sm-view-all">
            Explore Newest <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <p>Loading new arrivals...</p>
        ) : error ? (
          <div className="form-error">{error}</div>
        ) : (
          <ProductGrid products={newArrivals} />
        )}
      </section>

      {/* G. STUDENT ESSENTIALS */}
      {studentEssentials.length > 0 && (
        <section>
          <div className="sm-section-head">
            <div>
              <span className="sm-section-eyebrow">SEMESTER READY</span>
              <h2>Student Essentials</h2>
              <p>Everyday hostel, lab, and stationery must-haves.</p>
            </div>
            <Link
              to="/products?category=Hostel%20Essentials"
              className="sm-view-all"
            >
              Explore Essentials <ArrowRight size={15} />
            </Link>
          </div>
          <ProductGrid products={studentEssentials} />
        </section>
      )}

      {/* H. WHY STUDENTMART */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">THE STUDENTMART PROMISE</span>
            <h2>Why Choose StudentMart?</h2>
            <p>Built from the ground up for student convenience and trust.</p>
          </div>
        </div>

        <div className="sm-why-grid">
          <div className="sm-why-card">
            <div className="sm-why-icon">
              <Tag size={22} />
            </div>
            <h3>Affordable Prices</h3>
            <p>Student-friendly pricing across textbooks, tech, and daily campus gear.</p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <GraduationCap size={22} />
            </div>
            <h3>Student-Friendly Products</h3>
            <p>Every category is tailored to what college students actually use daily.</p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <ShoppingBag size={22} />
            </div>
            <h3>Easy Ordering</h3>
            <p>Quick cart management, saved delivery addresses, and live order tracking.</p>
          </div>

          <div className="sm-why-card">
            <div className="sm-why-icon">
              <ShieldCheck size={22} />
            </div>
            <h3>Secure Payment Options</h3>
            <p>Protected checkout with Cash on Delivery and verified Razorpay support.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

// ==========================================
// ALL PRODUCTS PAGE
// ==========================================
export function ShopProducts() {
  const { products, loading, error } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get("category") || "All";
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const paramCat = searchParams.get("category") || "All";
    setCategory(paramCat);
  }, [searchParams]);

  const categories = ["All", ...ALL_CATEGORIES];

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    if (nextCategory === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: nextCategory });
    }
  };

  const shown = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch = `${product.name} ${product.description}`
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "lowToHigh") {
        return Number(a.price || 0) - Number(b.price || 0);
      }
      if (sortBy === "highToLow") {
        return Number(b.price || 0) - Number(a.price || 0);
      }
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });
  }, [products, category, search, sortBy]);

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">CAMPUS MARKETPLACE</span>
          <h1>Browse Products</h1>
          <p>
            Showing {shown.length} of {products.length} campus products.
          </p>
        </div>

        <Link to="/shop/cart" className="primary-action">
          View Cart <ArrowRight size={17} />
        </Link>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="category-filter">
          <select
            value={category}
            onChange={(event) => handleCategoryChange(event.target.value)}
            aria-label="Filter by category"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="category-filter">
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            aria-label="Sort products"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="lowToHigh">Price: Low to High</option>
            <option value="highToLow">Price: High to Low</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : error ? (
        <div className="form-error">{error}</div>
      ) : shown.length > 0 ? (
        <ProductGrid products={shown} />
      ) : (
        <div className="products-empty">
          <Package size={40} />
          <h3>No products found</h3>
          <p>Try a different search or category.</p>
        </div>
      )}
    </div>
  );
}
