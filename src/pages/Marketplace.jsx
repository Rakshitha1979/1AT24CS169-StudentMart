import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  Cpu,
  GraduationCap,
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

const CATEGORY_CARDS = [
  { name: "Electronics", desc: "Gadgets & tech", icon: Cpu },
  { name: "Books", desc: "Textbooks & guides", icon: BookOpen },
  { name: "Stationery", desc: "Notebooks & pens", icon: PenTool },
  { name: "Accessories", desc: "Bags & essentials", icon: Watch },
  { name: "Clothing", desc: "Campus apparel", icon: Shirt },
  { name: "Other", desc: "More campus finds", icon: Package }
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
// CUSTOMER HOME PAGE
// ==========================================
export function ShopDashboard() {
  const { products, loading, error } = useProducts();

  const featuredProducts = useMemo(() => {
    const inStock = products.filter((p) => Number(p.stock || 0) > 0);
    return (inStock.length > 0 ? inStock : products).slice(0, 4);
  }, [products]);

  const newArrivals = useMemo(() => {
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [products]);

  const discountedProducts = useMemo(() => {
    return products.filter(
      (p) =>
        Number(p.discountPercent) > 0 ||
        (Number(p.originalPrice) > Number(p.price) && Number(p.originalPrice) > 0)
    );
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
            <Link to="/shop/products" className="sm-btn-primary">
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
                <strong>6</strong>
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

      {/* B. CATEGORY SECTION */}
      <section id="categories">
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">BROWSE BY CATEGORY</span>
            <h2>Shop Campus Categories</h2>
            <p>Find curated essentials across every department of student life.</p>
          </div>
          <Link to="/shop/products" className="sm-view-all">
            All Products <ArrowRight size={15} />
          </Link>
        </div>

        <div className="sm-category-grid">
          {CATEGORY_CARDS.map(({ name, desc, icon: Icon }) => (
            <Link
              key={name}
              to={`/shop/products?category=${encodeURIComponent(name)}`}
              className="sm-category-card"
            >
              <div className="sm-category-icon">
                <Icon size={24} />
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
            <p>Popular campus essentials ready to order right now.</p>
          </div>
          <Link to="/shop/products" className="sm-view-all">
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

      {/* D. SPECIAL OFFERS */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">CAMPUS DEALS</span>
            <h2>Special Offers & Highlights</h2>
            <p>Smart ways to save on your semester essentials.</p>
          </div>
        </div>

        <div className="sm-offers-grid">
          <div className="sm-offer-banner primary">
            <div>
              <span className="sm-offer-tag">
                <Tag size={12} /> SEMESTER ESSENTIALS
              </span>
              <h3>Study Gear & Electronics</h3>
              <p>
                Upgrade your study desk with reliable electronics, stationery,
                and academic tools priced for students.
              </p>
              <Link
                to="/shop/products?category=Electronics"
                className="sm-offer-cta"
              >
                Explore Electronics <ArrowRight size={15} />
              </Link>
            </div>
            <div className="sm-offer-icon">
              <ShoppingBag size={30} />
            </div>
          </div>

          <div className="sm-offer-banner secondary">
            <div>
              <span className="sm-offer-tag">
                <BookOpen size={12} /> CAMPUS FAVORITES
              </span>
              <h3>Books & Daily Stationery</h3>
              <p>
                {discountedProducts.length > 0
                  ? `${discountedProducts.length} products currently have active discounts available.`
                  : "Browse textbooks, notebooks, and everyday campus supplies."}
              </p>
              <Link
                to="/shop/products?category=Books"
                className="sm-offer-cta"
              >
                Browse Books <ArrowRight size={15} />
              </Link>
            </div>
            <div className="sm-offer-icon">
              <BookOpen size={30} />
            </div>
          </div>
        </div>
      </section>

      {/* E. NEW ARRIVALS */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">FRESHLY LISTED</span>
            <h2>New Arrivals</h2>
            <p>Recently added products in the StudentMart catalog.</p>
          </div>
          <Link to="/shop/products" className="sm-view-all">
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

      {/* F. WHY STUDENTMART */}
      <section>
        <div className="sm-section-head">
          <div>
            <span className="sm-section-eyebrow">THE STUDENTMART PROMISE</span>
            <h2>Why StudentMart?</h2>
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
            <p>Protected checkout with Cash on Delivery and verified payment support.</p>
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

  const categories = [
    "All",
    "Electronics",
    "Books",
    "Stationery",
    "Accessories",
    "Clothing",
    "Other"
  ];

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
          <p>Find what you need for campus life.</p>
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
