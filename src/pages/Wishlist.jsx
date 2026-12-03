import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { getProductImageUrl } from "../components/ProductCard";

export default function Wishlist() {
  const { wishlistItems, wishlistLoading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    try {
      addToCart(product, 1);
      removeFromWishlist(product._id);
    } catch (error) {
      alert(error.message || "Unable to add to cart.");
    }
  };

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">SAVED ITEMS</span>
          <h1>My Wishlist</h1>
          <p>Products you saved for later campus shopping.</p>
        </div>

        <Link to="/shop/products" className="primary-action">
          Browse Products <ArrowRight size={17} />
        </Link>
      </div>

      {wishlistLoading ? (
        <p>Loading your wishlist...</p>
      ) : wishlistItems.length === 0 ? (
        <div className="products-empty">
          <Heart size={42} />
          <h3>Your wishlist is empty</h3>
          <p>Tap the heart icon on any product to save it here.</p>
          <Link to="/shop/products" className="primary-action" style={{ marginTop: 12 }}>
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="sm-products-grid">
          {wishlistItems.map((product) => {
            const stock = Math.max(0, Number(product.stock || 0));
            const imageSrc = getProductImageUrl(product.imageUrl);
            return (
              <article key={product._id} className="sm-product-card">
                <div className="sm-product-media">
                  <Link to={`/shop/products/${product._id}`} className="sm-product-image-link">
                    {imageSrc ? (
                      <img src={imageSrc} alt={product.name} className="sm-product-image" />
                    ) : (
                      <div className="sm-product-fallback">
                        <span>No image</span>
                      </div>
                    )}
                  </Link>
                  <span
                    className={`sm-stock-pill ${
                      stock > 5 ? "in-stock" : stock > 0 ? "low-stock" : "out-stock"
                    }`}
                  >
                    {stock > 0 ? `${stock} in stock` : "Out of stock"}
                  </span>
                </div>

                <div className="sm-product-body">
                  <span className="sm-category-chip" style={{ alignSelf: "flex-start" }}>
                    {product.category}
                  </span>
                  <Link to={`/shop/products/${product._id}`} className="sm-product-title">
                    <h3>{product.name}</h3>
                  </Link>
                  <p className="sm-product-desc">{product.description}</p>
                  <div className="sm-price-row">
                    <strong>₹{Number(product.price || 0).toLocaleString("en-IN")}</strong>
                    <Link to={`/shop/products/${product._id}`} className="sm-details-link">
                      View Details
                    </Link>
                  </div>

                  <div className="sm-wishlist-actions">
                    <button
                      type="button"
                      className="sm-add-cart-btn"
                      disabled={stock <= 0}
                      onClick={() => handleMoveToCart(product)}
                    >
                      <ShoppingCart size={15} />
                      {stock > 0 ? "Add to Cart" : "Out of Stock"}
                    </button>
                    <button
                      type="button"
                      className="sm-remove-wish-btn"
                      onClick={() => removeFromWishlist(product._id)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
