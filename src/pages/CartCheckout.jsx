import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Building2,
  Check,
  CreditCard,
  MapPin,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Trash2,
  Truck
} from "lucide-react";
import {
  FREE_DELIVERY_THRESHOLD,
  useCart
} from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import { getProductImageUrl } from "../components/ProductCard";
import LocationModal from "../components/LocationModal";

export function CartPage() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    deliveryFee,
    finalTotal,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart
  } = useCart();

  const [error, setError] = useState("");
  const [validating, setValidating] = useState(false);
  const navigate = useNavigate();

  const handleProceed = async () => {
    setError("");
    setValidating(true);
    try {
      await api.post("/orders/validate-stock", {
        items: cartItems.map((item) => ({
          productId: item._id,
          quantity: item.quantity
        }))
      });
      navigate("/shop/checkout");
    } catch (err) {
      const issues = err.response?.data?.issues;
      if (Array.isArray(issues) && issues.length > 0) {
        setError(issues.map((i) => i.message).join(" "));
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to validate cart stock. Please try again."
        );
      }
    } finally {
      setValidating(false);
    }
  };

  if (!cartItems.length) {
    return (
      <div className="cart-page">
        <div className="cart-empty">
          <ShoppingCart size={42} />
          <h2>Your cart is empty</h2>
          <p>Explore StudentMart products and add items to your cart.</p>
          <Link className="primary-action" to="/shop/products">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_DELIVERY_THRESHOLD - cartTotal);

  return (
    <div className="cart-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">YOUR MARKETPLACE</span>
          <h1>Shopping Cart</h1>
          <p>Review your selected products before checkout.</p>
        </div>
        <Link to="/shop/products" className="back-button">
          <ArrowLeft size={17} /> Continue Shopping
        </Link>
      </div>

      <div className="cart-layout">
        <section className="cart-items-panel">
          <div className="cart-panel-heading">
            <h2>Cart Items</h2>
            <span>{cartCount} item{cartCount === 1 ? "" : "s"}</span>
          </div>

          {cartItems.map((item) => {
            const imgSrc = getProductImageUrl(item.imageUrl);
            return (
              <div className="cart-item" key={item._id}>
                <div className="cart-item-placeholder">
                  {imgSrc ? (
                    <img src={imgSrc} alt={item.name} />
                  ) : (
                    <Package size={24} />
                  )}
                </div>

                <div className="cart-item-details">
                  <span>{item.category}</span>
                  <h3>{item.name}</h3>
                  <strong>₹{Number(item.price || 0).toLocaleString("en-IN")} each</strong>

                  <div className="quantity-control">
                    <button
                      type="button"
                      onClick={() => decreaseQuantity(item._id)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= Number(item.stock)}
                      onClick={() => increaseQuantity(item._id)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>

                <div className="cart-item-end">
                  <strong>
                    ₹{(Number(item.price || 0) * item.quantity).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    className="remove-cart-item"
                    onClick={() => removeFromCart(item._id)}
                  >
                    <Trash2 size={15} /> Remove
                  </button>
                </div>
              </div>
            );
          })}
        </section>

        <aside className="cart-summary-panel">
          <h2>Order Summary</h2>

          <div className="summary-line">
            <span>Total Items</span>
            <strong>{cartCount}</strong>
          </div>
          <div className="summary-line">
            <span>Subtotal</span>
            <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
          </div>
          <div className="summary-line">
            <span>Delivery Fee</span>
            <strong>
              {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toLocaleString("en-IN")}`}
            </strong>
          </div>

          {remainingForFree > 0 && (
            <p className="sm-free-ship-note">
              <Truck size={14} /> Add ₹{remainingForFree.toLocaleString("en-IN")} more for
              free delivery!
            </p>
          )}

          <div className="summary-total">
            <span>Total</span>
            <strong>₹{finalTotal.toLocaleString("en-IN")}</strong>
          </div>

          {error && <div className="form-error">{error}</div>}

          <button
            type="button"
            className="checkout-button"
            disabled={validating}
            onClick={handleProceed}
          >
            {validating ? "Checking stock..." : "Proceed to Checkout"}
          </button>
        </aside>
      </div>
    </div>
  );
}

const PAYMENT_METHODS = [
  { id: "COD", label: "Cash on Delivery", desc: "Pay when your order arrives", icon: Banknote },
  { id: "UPI", label: "UPI", desc: "Google Pay, PhonePe, Paytm via Razorpay", icon: Smartphone },
  { id: "CARD", label: "Debit / Credit Card", desc: "Visa, Mastercard, RuPay via Razorpay", icon: CreditCard },
  { id: "NETBANKING", label: "Net Banking", desc: "All major banks via Razorpay", icon: Building2 }
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const { cartItems, clearCart, cartTotal, deliveryFee, finalTotal } = useCart();
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();

  const savedAddresses = user?.savedAddresses || [];
  const defaultAddr =
    savedAddresses.find((a) => a.isDefault) || savedAddresses[0] || null;

  const [selectedAddressId, setSelectedAddressId] = useState(
    defaultAddr?._id || "custom"
  );
  const [address, setAddress] = useState({
    fullName: defaultAddr?.fullName || user?.name || "",
    phone: defaultAddr?.phone || user?.phone || "",
    addressLine: defaultAddr?.addressLine || user?.address || "",
    city: defaultAddr?.city || "",
    state: defaultAddr?.state || "",
    pincode: defaultAddr?.pincode || ""
  });
  const [saveAddress, setSaveAddress] = useState(savedAddresses.length === 0);
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [paymentConfig, setPaymentConfig] = useState({
    onlinePaymentsEnabled: false,
    keyId: null
  });
  const [clientRequestId] = useState(
    () => `sm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
  );
  const [locationOpen, setLocationOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get("/orders/payment-config")
      .then(({ data }) => setPaymentConfig(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const def = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];
    if (def && (selectedAddressId === "custom" || !savedAddresses.some((a) => a._id === selectedAddressId))) {
      setSelectedAddressId(def._id);
    }
  }, [savedAddresses]);

  useEffect(() => {
    if (selectedAddressId !== "custom") {
      const found = savedAddresses.find((a) => a._id === selectedAddressId);
      if (found) {
        setAddress({
          fullName: found.fullName || "",
          phone: found.phone || "",
          addressLine: found.addressLine || "",
          city: found.city || "",
          state: found.state || "",
          pincode: found.pincode || ""
        });
      }
    }
  }, [selectedAddressId, savedAddresses]);

  const update = (e) => {
    setSelectedAddressId("custom");
    setAddress({ ...address, [e.target.name]: e.target.value });
  };

  const isOnlineMethod = paymentMethod !== "COD";
  const onlineUnavailable = isOnlineMethod && !paymentConfig.onlinePaymentsEnabled;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!cartItems.length) return setError("Your cart is empty.");

    if (onlineUnavailable) {
      setError(
        "Razorpay test credentials are not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env, or select Cash on Delivery."
      );
      return;
    }

    setBusy(true);
    try {
      if (saveAddress && selectedAddressId === "custom") {
        await api
          .post("/addresses", {
            label: "Campus",
            ...address,
            isDefault: savedAddresses.length === 0
          })
          .then(() => refreshUser())
          .catch(() => {});
      }

      const itemsPayload = cartItems.map((i) => ({
        productId: i._id,
        quantity: i.quantity
      }));

      if (paymentMethod === "COD") {
        const { data } = await api.post("/orders", {
          items: itemsPayload,
          shippingAddress: address,
          clientRequestId
        });
        clearCart();
        navigate(`/shop/orders?placed=${data._id}`);
        return;
      }

      // Online Payment via Razorpay Test Mode
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error("Unable to load Razorpay payment gateway. Check your connection.");
      }

      const { data: rzpOrder } = await api.post("/orders/razorpay/create-order", {
        items: itemsPayload,
        shippingAddress: address,
        paymentMethod,
        clientRequestId
      });

      const options = {
        key: rzpOrder.keyId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency || "INR",
        name: "StudentMart",
        description: "Campus Marketplace Order (Test Mode)",
        order_id: rzpOrder.razorpayOrderId,
        prefill: {
          name: address.fullName,
          email: user?.email || "",
          contact: address.phone
        },
        theme: { color: "#8050dc" },
        handler: async (response) => {
          try {
            const { data: verified } = await api.post("/orders/razorpay/verify", {
              orderId: rzpOrder.order._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            clearCart();
            navigate(`/shop/orders?placed=${verified.order._id}`);
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.message ||
                "Payment verification failed. Your order was not confirmed."
            );
            setBusy(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await api
              .post("/orders/razorpay/fail", { orderId: rzpOrder.order._id })
              .catch(() => {});
            setError("Payment was cancelled before completion. Stock has been restored.");
            setBusy(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", async (resp) => {
        await api
          .post("/orders/razorpay/fail", { orderId: rzpOrder.order._id })
          .catch(() => {});
        setError(resp?.error?.description || "Online payment failed. Please try again.");
        setBusy(false);
      });
      razorpay.open();
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Unable to place order.");
      setBusy(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">SECURE CHECKOUT</span>
          <h1>Delivery & Payment</h1>
          <p>Choose your delivery address and preferred payment method.</p>
        </div>
        <button
          type="button"
          className="back-button"
          onClick={() => setLocationOpen(true)}
        >
          <MapPin size={16} /> Manage Addresses
        </button>
      </div>

      {savedAddresses.length > 0 && (
        <div className="sm-checkout-saved">
          <h3>Saved Delivery Addresses</h3>
          <div className="sm-checkout-addr-grid">
            {savedAddresses.map((addr) => (
              <button
                key={addr._id}
                type="button"
                className={`sm-checkout-addr-card ${
                  selectedAddressId === addr._id ? "selected" : ""
                }`}
                onClick={() => setSelectedAddressId(addr._id)}
              >
                <div className="sm-addr-badges">
                  <span className="sm-category-chip">{addr.label || "Campus"}</span>
                  {selectedAddressId === addr._id && (
                    <span className="sm-default-badge">
                      <Check size={12} /> Using
                    </span>
                  )}
                </div>
                <strong>{addr.fullName}</strong>
                <span>{addr.phone}</span>
                <p>
                  {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}

      <form className="product-form" onSubmit={submit}>
        <section className="form-section">
          <div className="form-section-title">
            <div className="form-icon">
              <MapPin />
            </div>
            <div>
              <h2>Shipping Address</h2>
              <p>All fields are required.</p>
            </div>
          </div>

          <div className="form-grid">
            {[
              ["fullName", "Full name"],
              ["phone", "Phone number"],
              ["addressLine", "Address"],
              ["city", "City"],
              ["state", "State"],
              ["pincode", "PIN code"]
            ].map(([name, label]) => (
              <div className="form-field" key={name}>
                <label>{label}</label>
                <input
                  name={name}
                  value={address[name]}
                  onChange={update}
                  required
                  maxLength={name === "addressLine" ? 200 : name === "pincode" ? 6 : 80}
                />
              </div>
            ))}
          </div>

          {selectedAddressId === "custom" && (
            <label className="sm-checkbox-row" style={{ marginTop: 12 }}>
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(e) => setSaveAddress(e.target.checked)}
              />
              <span>Save this address to my StudentMart account</span>
            </label>
          )}
        </section>

        {/* Payment Method Selection */}
        <section className="form-section">
          <div className="form-section-title">
            <div className="form-icon">
              <ShieldCheck />
            </div>
            <div>
              <h2>Payment Method</h2>
              <p>Select Cash on Delivery or online payment via Razorpay Test Mode.</p>
            </div>
          </div>

          <div className="sm-payment-grid">
            {PAYMENT_METHODS.map(({ id, label, desc, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`sm-payment-option ${paymentMethod === id ? "selected" : ""}`}
                onClick={() => {
                  setPaymentMethod(id);
                  setError("");
                }}
              >
                <div className="sm-payment-icon">
                  <Icon size={20} />
                </div>
                <div>
                  <strong>{label}</strong>
                  <span>{desc}</span>
                </div>
              </button>
            ))}
          </div>

          {onlineUnavailable && (
            <div className="sm-payment-setup-note">
              <AlertCircle size={18} />
              <div>
                <strong>Razorpay Test Mode Not Configured</strong>
                <p>
                  To enable UPI, Card, and Net Banking payments, add{" "}
                  <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> to{" "}
                  <code>server/.env</code> and restart the backend. No card details are
                  stored in StudentMart. You can still place orders using{" "}
                  <strong>Cash on Delivery</strong>.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* Order Summary */}
        <div className="cart-summary-panel">
          <h2>Order Summary ({cartItems.length} item{cartItems.length === 1 ? "" : "s"})</h2>
          {cartItems.map((item) => (
            <div className="summary-line" key={item._id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <strong>
                ₹{(Number(item.price || 0) * item.quantity).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}
          <div className="summary-line">
            <span>Subtotal</span>
            <strong>₹{cartTotal.toLocaleString("en-IN")}</strong>
          </div>
          <div className="summary-line">
            <span>Delivery Fee</span>
            <strong>
              {deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toLocaleString("en-IN")}`}
            </strong>
          </div>
          <div className="summary-line">
            <span>Selected Payment</span>
            <strong>{paymentMethod}</strong>
          </div>
          <div className="summary-total">
            <span>Final Amount</span>
            <strong>₹{finalTotal.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="form-actions">
          <button
            className="save-product-button"
            disabled={busy || !cartItems.length || onlineUnavailable}
          >
            {busy
              ? "Processing..."
              : paymentMethod === "COD"
              ? "Place COD Order"
              : `Pay ₹${finalTotal.toLocaleString("en-IN")} via Razorpay`}
          </button>
        </div>
      </form>

      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
    </div>
  );
}
