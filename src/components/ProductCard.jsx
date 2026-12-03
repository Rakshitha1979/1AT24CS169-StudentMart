import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, Heart, Minus, Package, Plus, ShoppingCart, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { API_BASE } from "../api";

export function getProductImageUrl(imageUrl) {
  if (!imageUrl) return "";
  const image = String(imageUrl).trim();
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  return `${API_BASE}/${image.replace(/^\/+/, "")}`;
}

export default function ProductCard({
  product,
  isWishlisted = false,
  onToggleWishlist
}) {
  const { user } = useAuth();
  const { cartItems, addToCart, increaseQuantity, decreaseQuantity } = useCart();
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [message, setMessage] = useState("");

  const detailPath = user ? `/shop/products/${product._id}` : `/products/${product._id}`;

  const cartItem = cartItems.find((item) => item._id === product._id);
  const quantity = cartItem ? Number(cartItem.quantity) : 0;
  const stock = Math.max(0, Number(product.stock || 0));
  const imageSrc = getProductImageUrl(product.imageUrl);

  const hasDiscount =
    Number(product.discountPercent) > 0 ||
    (Number(product.originalPrice) > Number(product.price) && Number(product.originalPrice) > 0);

  const discountLabel =
    Number(product.discountPercent) > 0
      ? `${Math.round(Number(product.discountPercent))}% OFF`
      : hasDiscount
      ? `${Math.round(
          ((Number(product.originalPrice) - Number(product.price)) /
            Number(product.originalPrice)) *
            100
        )}% OFF`
      : "";

  const handleAdd = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    try {
      addToCart(product);
      setMessage("");
    } catch (error) {
      setMessage(error.message || "Unable to add product.");
    }
  };

  const handleWishlistClick = () => {
    if (!user) {
      navigate("/login");
      return;
    }
    onToggleWishlist?.(product);
  };

  const handleIncrease = () => {
    if (quantity >= stock) {
      setMessage("Maximum available stock reached.");
      return;
    }
    increaseQuantity(product._id);
    setMessage("");
  };

  const handleDecrease = () => {
    decreaseQuantity(product._id);
    setMessage("");
  };

  return (
    <article className="sm-product-card">
      <div className="sm-product-media">
        <Link to={detailPath} className="sm-product-image-link">
          {imageSrc && !imageError ? (
            <img
              src={imageSrc}
              alt={product.name}
              className="sm-product-image"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="sm-product-fallback">
              <Package size={42} />
              <span>Image unavailable</span>
            </div>
          )}
        </Link>

        {discountLabel && (
          <span className="sm-discount-badge">{discountLabel}</span>
        )}

        <span
          className={`sm-stock-pill ${
            stock > 5 ? "in-stock" : stock > 0 ? "low-stock" : "out-stock"
          }`}
        >
          {stock > 0 ? `${stock} in stock` : "Out of stock"}
        </span>

        {onToggleWishlist && (
          <button
            type="button"
            className={`sm-wishlist-btn ${isWishlisted ? "active" : ""}`}
            onClick={handleWishlistClick}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
          </button>
        )}
      </div>

      <div className="sm-product-body">
        <div className="sm-product-meta">
          <span className="sm-category-chip">{product.category}</span>
          {Number(product.rating) > 0 && (
            <span className="sm-rating-chip">
              <Star size={13} fill="currentColor" />
              {Number(product.rating).toFixed(1)}
            </span>
          )}
        </div>

        <Link to={detailPath} className="sm-product-title">
          <h3>{product.name}</h3>
        </Link>

        <p className="sm-product-desc">{product.description}</p>

        <div className="sm-price-row">
          <div className="sm-price-group">
            <strong>₹{Number(product.price || 0).toLocaleString("en-IN")}</strong>
            {Number(product.originalPrice) > Number(product.price) && (
              <span className="sm-original-price">
                ₹{Number(product.originalPrice).toLocaleString("en-IN")}
              </span>
            )}
          </div>
          <Link to={detailPath} className="sm-details-link">
            <Eye size={14} /> Details
          </Link>
        </div>

        <div className="sm-card-actions">
          {quantity > 0 ? (
            <div className="sm-qty-bar">
              <button
                type="button"
                onClick={handleDecrease}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>
              <span>{quantity} in cart</span>
              <button
                type="button"
                onClick={handleIncrease}
                disabled={quantity >= stock}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="sm-add-cart-btn"
              disabled={stock <= 0}
              onClick={handleAdd}
            >
              <ShoppingCart size={16} />
              {stock > 0 ? "Add to Cart" : "Out of Stock"}
            </button>
          )}
        </div>

        {message && <p className="sm-card-msg">{message}</p>}
      </div>
    </article>
  );
}
