import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { useProducts } from "../context/ProductContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import ProductCard, { getProductImageUrl } from "../components/ProductCard";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedMsg, setAddedMsg] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setSelectedImage(0);
    setQty(1);
    setAddedMsg("");

    api
      .get(`/products/${id}`)
      .then(({ data }) => {
        if (active) setProduct(data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load product.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [];
    if (product.imageUrl) list.push(getProductImageUrl(product.imageUrl));
    if (Array.isArray(product.images)) {
      product.images.forEach((img) => {
        const url = getProductImageUrl(img);
        if (url && !list.includes(url)) list.push(url);
      });
    }
    return list;
  }, [product]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p._id !== product._id && p.category === product.category)
      .slice(0, 4);
  }, [products, product]);

  if (loading) {
    return <div className="page-loading">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="products-empty">
        <Package size={44} />
        <h3>{error || "Product not found"}</h3>
        <Link to="/shop/products" className="primary-action" style={{ marginTop: 12 }}>
          <ArrowLeft size={16} /> Back to Products
        </Link>
      </div>
    );
  }

  const stock = Math.max(0, Number(product.stock || 0));
  const wishlisted = isInWishlist(product._id);

  const handleAddToCart = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      addToCart(product, qty);
      setAddedMsg(`Added ${qty} item${qty > 1 ? "s" : ""} to your cart.`);
    } catch (err) {
      setError(err.message || "Unable to add to cart.");
    }
  };

  const handleToggleWishlist = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    toggleWishlist(product);
  };

  return (
    <div className="sm-detail-page">
      <div className="sm-detail-breadcrumb">
        <button type="button" className="back-button" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back
        </button>
        <span>
          <Link to="/shop">Home</Link> /{" "}
          <Link to={`/shop/products?category=${encodeURIComponent(product.category)}`}>
            {product.category}
          </Link>{" "}
          / <strong>{product.name}</strong>
        </span>
      </div>

      <div className="sm-detail-grid">
        {/* Left: Image Gallery */}
        <div className="sm-detail-gallery">
          <div className="sm-detail-main-img">
            {gallery[selectedImage] ? (
              <img src={gallery[selectedImage]} alt={product.name} />
            ) : (
              <div className="sm-product-fallback">
                <Package size={64} />
                <span>Image unavailable</span>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="sm-detail-thumbs">
              {gallery.map((src, index) => (
                <button
                  key={src}
                  type="button"
                  className={`sm-thumb-btn ${selectedImage === index ? "active" : ""}`}
                  onClick={() => setSelectedImage(index)}
                >
                  <img src={src} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Actions */}
        <div className="sm-detail-info">
          <div className="sm-product-meta">
            <span className="sm-category-chip">{product.category}</span>
            {Number(product.rating) > 0 && (
              <span className="sm-rating-chip">
                <Star size={14} fill="currentColor" />
                {Number(product.rating).toFixed(1)}
              </span>
            )}
          </div>

          <h1>{product.name}</h1>

          <div className="sm-detail-price-row">
            <strong>₹{Number(product.price || 0).toLocaleString("en-IN")}</strong>
            {Number(product.originalPrice) > Number(product.price) && (
              <span className="sm-original-price">
                ₹{Number(product.originalPrice).toLocaleString("en-IN")}
              </span>
            )}
            <span
              className={`sm-detail-stock ${
                stock > 5 ? "in-stock" : stock > 0 ? "low-stock" : "out-stock"
              }`}
            >
              {stock > 0 ? `${stock} units available` : "Out of stock"}
            </span>
          </div>

          <p className="sm-detail-desc">{product.description}</p>

          {Array.isArray(product.specifications) && product.specifications.length > 0 && (
            <div className="sm-detail-specs">
              <h3>Specifications</h3>
              <div className="sm-specs-grid">
                {product.specifications.map((spec, idx) => (
                  <div className="sm-spec-row" key={idx}>
                    <span>{spec.label}</span>
                    <strong>{spec.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="sm-detail-controls">
            <div className="sm-detail-qty">
              <span>Quantity</span>
              <div className="sm-qty-selector">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1 || stock <= 0}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{stock > 0 ? qty : 0}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  disabled={qty >= stock || stock <= 0}
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>
            </div>

            <div className="sm-detail-buttons">
              <button
                type="button"
                className="sm-add-cart-btn sm-detail-cart-btn"
                disabled={stock <= 0}
                onClick={handleAddToCart}
              >
                <ShoppingCart size={18} />
                {stock > 0 ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                type="button"
                className={`sm-detail-wish-btn ${wishlisted ? "active" : ""}`}
                onClick={handleToggleWishlist}
              >
                <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
                {wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}
              </button>
            </div>
          </div>

          {addedMsg && (
            <div className="sm-added-banner">
              <CheckCircle2 size={17} />
              <span>{addedMsg}</span>
              <Link to="/shop/cart">Go to Cart</Link>
            </div>
          )}

          <div className="sm-detail-perks">
            <div>
              <Truck size={18} />
              <span>Campus-friendly delivery & order tracking</span>
            </div>
            <div>
              <ShieldCheck size={18} />
              <span>Verified StudentMart listing & secure checkout</span>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section style={{ marginTop: 48 }}>
          <div className="sm-section-head">
            <div>
              <span className="sm-section-eyebrow">MORE IN {product.category.toUpperCase()}</span>
              <h2>Related Products</h2>
            </div>
          </div>
          <div className="sm-products-grid">
            {related.map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                isWishlisted={isInWishlist(item._id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
