import React, { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Download,
  Eye,
  MapPin,
  Package,
  Truck,
  XCircle
} from "lucide-react";
import api from "../api";
import { getProductImageUrl } from "../components/ProductCard";

async function downloadOrderInvoice(orderId, setBusyId, setErr) {
  try {
    setErr?.("");
    setBusyId?.(orderId);
    const response = await api.get(`/orders/${orderId}/invoice`, {
      responseType: "blob"
    });
    const blob = new Blob([response.data], { type: "application/pdf" });
    const url = window.URL.createObjectURL(blob);
    const shortId = String(orderId).slice(-8).toUpperCase();
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `StudentMart_Invoice_${shortId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err) {
    setErr?.(err.response?.data?.message || "Unable to download invoice PDF.");
  } finally {
    setBusyId?.("");
  }
}

const TRACKING_STEPS = ["PLACED", "CONFIRMED", "PACKED", "SHIPPED", "DELIVERED"];

function OrderTimeline({ status }) {
  if (status === "CANCELLED") {
    return (
      <div className="sm-order-cancelled">
        <XCircle size={17} />
        <span>This order has been cancelled.</span>
      </div>
    );
  }

  const currentIdx = TRACKING_STEPS.indexOf(status);

  return (
    <div className="sm-timeline" aria-label="Order tracking timeline">
      {TRACKING_STEPS.map((step, index) => {
        const done = index <= currentIdx;
        const active = index === currentIdx;
        return (
          <div
            key={step}
            className={`sm-timeline-step ${done ? "done" : ""} ${
              active ? "active" : ""
            }`}
          >
            <div className="sm-timeline-dot">{done ? "✓" : index + 1}</div>
            <span>{step.charAt(0) + step.slice(1).toLowerCase()}</span>
          </div>
        );
      })}
    </div>
  );
}

function formatPaymentMethod(method) {
  if (!method || method === "COD") return "Cash on Delivery (COD)";
  if (method === "UPI_DEMO") return "UPI Demo (Simulated)";
  return method;
}

function PaymentBadge({ status }) {
  const cls =
    status === "PAID" || status === "DEMO_PAID"
      ? "paid"
      : status === "FAILED"
      ? "failed"
      : "pending";
  const label = status === "DEMO_PAID" ? "DEMO PAID (Simulated)" : status;
  return <span className={`sm-pay-badge ${cls}`}>{label}</span>;
}

export function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const [searchParams] = useSearchParams();
  const placedId = searchParams.get("placed");

  useEffect(() => {
    setLoading(true);
    api
      .get("/orders/mine")
      .then((r) => setOrders(Array.isArray(r.data) ? r.data : []))
      .catch((e) =>
        setError(e.response?.data?.message || "Unable to load orders.")
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">PURCHASE HISTORY</span>
          <h1>My Orders</h1>
          <p>Track your StudentMart orders, payments, and delivery progress.</p>
        </div>
        <Link className="primary-action" to="/shop/products">
          Shop Products
        </Link>
      </div>

      {placedId && (
        <div className="sm-added-banner" style={{ marginBottom: 20 }}>
          <CheckCircle2 size={18} />
          <span>
            Order #{placedId.slice(-8).toUpperCase()} placed successfully! Track its
            progress below.
          </span>
        </div>
      )}

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <p>Loading your orders...</p>
      ) : orders.length === 0 && !error ? (
        <div className="products-empty">
          <ClipboardList size={42} />
          <h3>No orders yet</h3>
          <p>Your placed orders will appear here once you checkout.</p>
          <Link to="/shop/products" className="primary-action" style={{ marginTop: 12 }}>
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="sm-orders-list">
          {orders.map((order) => (
            <article
              className={`sm-order-card ${
                placedId === order._id ? "highlighted" : ""
              }`}
              key={order._id}
            >
              <div className="sm-order-top">
                <div>
                  <strong>Order #{order._id.slice(-8).toUpperCase()}</strong>
                  <span className="sm-order-date">
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="sm-order-badges">
                  <span className="role-pill">{order.orderStatus}</span>
                  <PaymentBadge status={order.paymentStatus} />
                </div>
              </div>

              <OrderTimeline status={order.orderStatus} />

              <div className="sm-order-items">
                {order.items.map((item, idx) => {
                  const img = getProductImageUrl(item.imageUrl);
                  return (
                    <div className="sm-order-item-row" key={idx}>
                      <div className="sm-order-thumb">
                        {img ? <img src={img} alt={item.name} /> : <Package size={18} />}
                      </div>
                      <div className="sm-order-item-meta">
                        <strong>{item.name}</strong>
                        <span>
                          Qty: {item.quantity} × ₹{Number(item.price || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <strong className="sm-order-item-price">
                        ₹{(Number(item.price || 0) * item.quantity).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  );
                })}
              </div>

              <div className="sm-order-bottom">
                <div className="sm-order-meta-info">
                  <span>
                    <CreditCard size={14} /> {formatPaymentMethod(order.paymentMethod)}
                  </span>
                  {order.shippingAddress && (
                    <span>
                      <MapPin size={14} /> {order.shippingAddress.city},{" "}
                      {order.shippingAddress.pincode}
                    </span>
                  )}
                </div>

                <div className="sm-order-total-group">
                  <strong>
                    Total: ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                  </strong>
                  <button
                    type="button"
                    className="sm-invoice-btn"
                    disabled={downloadingId === order._id}
                    onClick={() => downloadOrderInvoice(order._id, setDownloadingId, setError)}
                  >
                    <Download size={14} />{" "}
                    {downloadingId === order._id ? "Downloading..." : "Download Invoice"}
                  </button>
                  <Link to={`/shop/orders/${order._id}`} className="sm-order-detail-btn">
                    <Eye size={14} /> View Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");

  useEffect(() => {
    setLoading(true);
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch((err) =>
        setError(err.response?.data?.message || "Unable to load order details.")
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="page-loading">Loading order details...</div>;
  if (error || !order) {
    return (
      <div className="products-empty">
        <Package size={42} />
        <h3>{error || "Order not found"}</h3>
        <Link to="/shop/orders" className="primary-action" style={{ marginTop: 12 }}>
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>
    );
  }

  const itemsSubtotal = order.subtotal || order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = Number(order.deliveryFee || 0);

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">ORDER DETAILS</span>
          <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
          <p>Placed on {new Date(order.createdAt).toLocaleString("en-IN")}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="primary-action"
            disabled={downloadingId === order._id}
            onClick={() => downloadOrderInvoice(order._id, setDownloadingId, setError)}
          >
            <Download size={16} />{" "}
            {downloadingId === order._id ? "Downloading..." : "Download Invoice"}
          </button>
          <Link to="/shop/orders" className="back-button">
            <ArrowLeft size={16} /> Back to My Orders
          </Link>
        </div>
      </div>

      <div className="sm-order-card" style={{ marginBottom: 20 }}>
        <div className="sm-order-top">
          <strong>Live Order Tracking</strong>
          <div className="sm-order-badges">
            <span className="role-pill">{order.orderStatus}</span>
            <PaymentBadge status={order.paymentStatus} />
          </div>
        </div>
        <OrderTimeline status={order.orderStatus} />
      </div>

      <div className="sm-order-detail-grid">
        <section className="sm-order-card">
          <h3>Purchased Products</h3>
          <div className="sm-order-items" style={{ marginTop: 12 }}>
            {order.items.map((item, idx) => {
              const img = getProductImageUrl(item.imageUrl);
              return (
                <div className="sm-order-item-row" key={idx}>
                  <div className="sm-order-thumb">
                    {img ? <img src={img} alt={item.name} /> : <Package size={18} />}
                  </div>
                  <div className="sm-order-item-meta">
                    <strong>{item.name}</strong>
                    <span>
                      Qty: {item.quantity} × ₹{Number(item.price || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <strong className="sm-order-item-price">
                    ₹{(Number(item.price || 0) * item.quantity).toLocaleString("en-IN")}
                  </strong>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="sm-order-card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <h3>
              <Truck size={16} style={{ verticalAlign: "text-bottom", marginRight: 6 }} />
              Delivery Address
            </h3>
            <p className="sm-order-addr-block">
              <strong>{order.shippingAddress?.fullName}</strong>
              <br />
              {order.shippingAddress?.phone}
              <br />
              {order.shippingAddress?.addressLine}
              <br />
              {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
              {order.shippingAddress?.pincode}
            </p>
          </div>

          <div>
            <h3>Payment Summary</h3>
            <div className="summary-line">
              <span>Payment Method</span>
              <strong>{formatPaymentMethod(order.paymentMethod)}</strong>
            </div>
            <div className="summary-line">
              <span>Payment Status</span>
              <PaymentBadge status={order.paymentStatus} />
            </div>
            <div className="summary-line">
              <span>Subtotal</span>
              <strong>₹{itemsSubtotal.toLocaleString("en-IN")}</strong>
            </div>
            <div className="summary-line">
              <span>Delivery Fee</span>
              <strong>{deliveryFee === 0 ? "FREE" : `₹${deliveryFee.toLocaleString("en-IN")}`}</strong>
            </div>
            <div className="summary-total">
              <span>Total Paid / Payable</span>
              <strong>₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const load = () =>
    api
      .get("/orders")
      .then((r) => setOrders(r.data))
      .catch((e) => setError(e.response?.data?.message || "Unable to load orders."));
  useEffect(() => {
    load();
  }, []);
  const update = async (id, orderStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { orderStatus });
      load();
    } catch (e) {
      setError(e.response?.data?.message || "Update failed.");
    }
  };
  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">ADMINISTRATION</span>
          <h1>Customer Orders</h1>
          <p>Review and update customer orders.</p>
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="order-list">
        {orders.map((o) => (
          <article className="order-card" key={o._id}>
            <div className="order-card-head">
              <strong>
                #{o._id.slice(-8).toUpperCase()} · {o.user?.name || "Customer"}
              </strong>
              <span className="role-pill">{o.orderStatus}</span>
            </div>
            <p>
              {o.user?.email} · {new Date(o.createdAt).toLocaleString()}
            </p>
            {o.items.map((i, n) => (
              <div className="order-line" key={n}>
                <span>
                  {i.name} × {i.quantity}
                </span>
                <strong>₹{(i.price * i.quantity).toLocaleString("en-IN")}</strong>
              </div>
            ))}
            <div className="order-card-foot">
              <strong>
                ₹{o.totalAmount.toLocaleString("en-IN")} · {formatPaymentMethod(o.paymentMethod)} ({o.paymentStatus === "DEMO_PAID" ? "DEMO PAID" : o.paymentStatus})
              </strong>
              <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="sm-invoice-btn"
                  disabled={downloadingId === o._id}
                  onClick={() => downloadOrderInvoice(o._id, setDownloadingId, setError)}
                >
                  <Download size={13} />{" "}
                  {downloadingId === o._id ? "..." : "Invoice"}
                </button>
                <select
                  value={o.orderStatus}
                  onChange={(e) => update(o._id, e.target.value)}
                  disabled={["DELIVERED", "CANCELLED"].includes(o.orderStatus)}
                >
                <option value="PLACED">Placed</option>
                <option value="CONFIRMED">Confirmed</option>
                <option value="PACKED">Packed</option>
                <option value="SHIPPED">Shipped</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancel order</option>
                </select>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
