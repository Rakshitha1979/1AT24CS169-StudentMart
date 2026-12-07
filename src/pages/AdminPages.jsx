import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  BarChart3,
  Check,
  ClipboardList,
  Eye,
  IndianRupee,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X
} from "lucide-react";

import { useProducts } from "../context/ProductContext";
import { API_BASE } from "../api";
import api from "../api";

function getProductImageUrl(imageUrl) {
  if (!imageUrl) return "";
  const image = String(imageUrl).trim();
  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }
  return `${API_BASE}/${image.replace(/^\/+/, "")}`;
}

function ProductThumbnail({ imageUrl }) {
  const [failed, setFailed] = useState(false);
  const imageSrc = getProductImageUrl(imageUrl);

  if (!imageSrc || failed) {
    return <Package size={28} className="product-image-fallback" />;
  }

  return <img src={imageSrc} alt="Product" onError={() => setFailed(true)} />;
}

const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED"
];

// ==========================================
// ADMIN DASHBOARD
// ==========================================
export function AdminDashboard() {
  const { products, loading } = useProducts();

  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    orders: 0,
    orderValue: 0,
    ordersByStatus: {},
    dailySales: [],
    recentOrders: [],
    lowStockProducts: []
  });
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    setStatsLoading(true);
    api
      .get("/admin/stats")
      .then((response) => setStats(response.data))
      .catch((error) => console.error("Stats error:", error))
      .finally(() => setStatsLoading(false));
  }, []);

  const stock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const cards = [
    ["Products", stats.products || products.length, Package, "Active catalog items"],
    ["Total Stock", stock, Package, "Units across inventory"],
    ["Customers", stats.users, Users, "Registered student accounts"],
    ["Orders", stats.orders, ClipboardList, "All placed orders"],
    [
      "Verified Revenue",
      `₹${Number(stats.orderValue || 0).toLocaleString("en-IN")}`,
      IndianRupee,
      "Paid online & delivered COD"
    ]
  ];

  const maxStatusCount = Math.max(
    1,
    ...ORDER_STATUSES.map((s) => Number(stats.ordersByStatus?.[s] || 0))
  );

  const maxDailyRevenue = Math.max(
    1,
    ...(stats.dailySales || []).map((d) => Number(d.revenue || 0))
  );

  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span>ADMINISTRATOR PORTAL</span>
          <h1>Welcome back, Admin!</h1>
          <p>Monitor verified revenue, inventory alerts, and customer orders.</p>

          <Link className="welcome-action" to="/admin/products/add">
            <Plus size={16} /> Add Product
          </Link>
        </div>
      </section>

      <div className="dashboard-section-heading">
        <div>
          <h2>Store Overview</h2>
          <p>Live MongoDB marketplace statistics</p>
        </div>
      </div>

      <div className="dashboard-stats-grid admin-stats">
        {cards.map(([title, value, Icon, subtitle]) => (
          <div className="dashboard-stat-card" key={title}>
            <div className="stat-card-top">
              <div className="stat-icon">
                <Icon size={20} />
              </div>
              {title}
            </div>
            <strong>{loading || statsLoading ? "..." : value}</strong>
            <p>{subtitle}</p>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="admin-analytics-grid">
        <section className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>
                <BarChart3 size={17} /> Order Status Breakdown
              </h3>
              <p>Distribution across fulfillment stages</p>
            </div>
          </div>
          <div className="admin-bar-chart">
            {ORDER_STATUSES.map((status) => {
              const count = Number(stats.ordersByStatus?.[status] || 0);
              const pct = Math.round((count / maxStatusCount) * 100);
              return (
                <div className="admin-bar-row" key={status}>
                  <span className="admin-bar-label">{status}</span>
                  <div className="admin-bar-track">
                    <div
                      className={`admin-bar-fill ${
                        status === "CANCELLED" ? "danger" : ""
                      }`}
                      style={{ width: `${count > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                  <strong className="admin-bar-value">{count}</strong>
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>
                <IndianRupee size={17} /> Recent 7-Day Sales
              </h3>
              <p>Non-cancelled order value by day</p>
            </div>
          </div>

          {!stats.dailySales || stats.dailySales.length === 0 ? (
            <p className="admin-muted-empty">No recent sales recorded in the last 7 days.</p>
          ) : (
            <div className="admin-daily-chart">
              {stats.dailySales.map((day) => {
                const heightPct = Math.round(
                  (Number(day.revenue || 0) / maxDailyRevenue) * 100
                );
                return (
                  <div className="admin-daily-col" key={day._id}>
                    <span className="admin-daily-val">
                      ₹{Number(day.revenue || 0).toLocaleString("en-IN")}
                    </span>
                    <div className="admin-daily-bar-wrap">
                      <div
                        className="admin-daily-bar"
                        style={{ height: `${Math.max(10, heightPct)}%` }}
                        title={`${day._id}: ${day.orders} order(s)`}
                      />
                    </div>
                    <span className="admin-daily-date">{day._id.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="admin-analytics-grid">
        <section className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest customer purchases</p>
            </div>
            <Link to="/admin/orders" className="admin-link-btn">
              View All
            </Link>
          </div>

          {!stats.recentOrders || stats.recentOrders.length === 0 ? (
            <p className="admin-muted-empty">No orders placed yet.</p>
          ) : (
            <div className="admin-mini-list">
              {stats.recentOrders.map((order) => (
                <div className="admin-mini-row" key={order._id}>
                  <div>
                    <strong>
                      #{order._id.slice(-6).toUpperCase()} ·{" "}
                      {order.user?.name || "Customer"}
                    </strong>
                    <span>
                      {order.paymentMethod || "COD"} ({order.paymentStatus}) ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <div className="admin-mini-end">
                    <strong>
                      ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                    </strong>
                    <span className="role-pill">{order.orderStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel-card">
          <div className="admin-panel-head">
            <div>
              <h3>
                <AlertTriangle size={17} /> Low & Out-of-Stock Alerts
              </h3>
              <p>Products with 5 or fewer units left</p>
            </div>
            <Link to="/admin/products" className="admin-link-btn">
              Manage Stock
            </Link>
          </div>

          {!stats.lowStockProducts || stats.lowStockProducts.length === 0 ? (
            <p className="admin-muted-empty">All products are well stocked.</p>
          ) : (
            <div className="admin-mini-list">
              {stats.lowStockProducts.map((item) => (
                <div className="admin-mini-row" key={item._id}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.category}</span>
                  </div>
                  <span
                    className={`admin-stock-tag ${
                      item.stock === 0 ? "out" : "low"
                    }`}
                  >
                    {item.stock === 0 ? "Out of Stock" : `${item.stock} left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <h2>Quick Actions</h2>
          <p>Common administration tasks</p>
        </div>
      </div>

      <div className="admin-quick-actions">
        <Link to="/admin/products" className="primary-action">
          <Package size={17} /> Manage Products
        </Link>

        <Link to="/admin/orders" className="back-button">
          <ClipboardList size={17} /> Manage Orders
        </Link>

        <Link to="/admin/users" className="back-button">
          <Users size={17} /> View Customers
        </Link>
      </div>
    </div>
  );
}

// ==========================================
// ADMIN PRODUCTS & INVENTORY
// ==========================================
export function AdminProducts() {
  const { products, loading, error, deleteProduct, fetchProducts } = useProducts();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [stockDrafts, setStockDrafts] = useState({});
  const [savingId, setSavingId] = useState("");
  const [actionMsg, setActionMsg] = useState("");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = category === "All" || p.category === category;
      const matchQuery = `${p.name} ${p.category}`
        .toLowerCase()
        .includes(search.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [products, category, search]);

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await deleteProduct(product._id);
      setActionMsg(`Deleted "${product.name}".`);
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  };

  const handleStockSave = async (productId) => {
    const val = Number(stockDrafts[productId]);
    if (!Number.isInteger(val) || val < 0) {
      alert("Enter a valid non-negative whole number for stock.");
      return;
    }
    try {
      setSavingId(productId);
      await api.patch(`/products/${productId}/stock`, { stock: val });
      await fetchProducts();
      setActionMsg("Inventory stock updated.");
    } catch (err) {
      alert(err.response?.data?.message || "Unable to update stock.");
    } finally {
      setSavingId("");
    }
  };

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">INVENTORY CONTROL</span>
          <h1>Manage Products</h1>
          <p>Add, edit, delete products and update stock quantities.</p>
        </div>

        <Link className="primary-action" to="/admin/products/add">
          <Plus size={17} /> Add Product
        </Link>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-filter">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {[
              "All",
              "Electronics",
              "Books",
              "Stationery",
              "Laptop Accessories",
              "Bags & Backpacks",
              "Hostel Essentials",
              "Lab & Engineering",
              "Daily Use",
              "Accessories",
              "Clothing",
              "Other"
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionMsg && (
        <div className="sm-added-banner" style={{ marginBottom: 14 }}>
          <Check size={16} />
          <span>{actionMsg}</span>
        </div>
      )}
      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="admin-product-table-wrap">
          <table className="admin-product-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock Status</th>
                <th>Update Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((product) => {
                const draftVal =
                  stockDrafts[product._id] !== undefined
                    ? stockDrafts[product._id]
                    : product.stock;
                const stockNum = Number(product.stock || 0);
                return (
                  <tr key={product._id}>
                    <td>
                      <div className="admin-table-product">
                        <ProductThumbnail imageUrl={product.imageUrl} />
                        <strong>{product.name}</strong>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td>
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`admin-stock-tag ${
                          stockNum === 0
                            ? "out"
                            : stockNum <= 5
                            ? "low"
                            : "good"
                        }`}
                      >
                        {stockNum === 0
                          ? "Out of Stock"
                          : stockNum <= 5
                          ? `Low (${stockNum})`
                          : `${stockNum} in stock`}
                      </span>
                    </td>

                    <td>
                      <div className="admin-stock-editor">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={draftVal}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [product._id]: e.target.value
                            }))
                          }
                          aria-label={`Stock for ${product.name}`}
                        />
                        <button
                          type="button"
                          disabled={savingId === product._id}
                          onClick={() => handleStockSave(product._id)}
                        >
                          {savingId === product._id ? "..." : "Save"}
                        </button>
                      </div>
                    </td>

                    <td>
                      <div className="table-actions">
                        <Link to={`/admin/products/edit/${product._id}`}>
                          <Pencil size={15} /> Edit
                        </Link>

                        <button type="button" onClick={() => remove(product)}>
                          <Trash2 size={15} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6">No products match your filter.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ==========================================
// ADMIN CUSTOMERS
// ==========================================
export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/admin/users");
        if (active) {
          setUsers(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load customer details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadUsers();
    return () => {
      active = false;
    };
  }, []);

  const openCustomerOrders = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerOrders([]);
    setOrdersLoading(true);
    try {
      const { data } = await api.get(`/admin/users/${customer._id}/orders`);
      setCustomerOrders(Array.isArray(data?.orders) ? data.orders : []);
    } catch {
      setCustomerOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    return (
      String(user.name || "").toLowerCase().includes(query) ||
      String(user.email || "").toLowerCase().includes(query) ||
      String(user.department || "").toLowerCase().includes(query)
    );
  });

  const formatDate = (date) => {
    if (!date) return "Not available";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Not available";
    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">CUSTOMER MANAGEMENT</span>
          <h1>Customers</h1>
          <p>View registered StudentMart accounts and their order history.</p>
        </div>

        <div className="customer-total-card">
          <Users size={22} />
          <div>
            <strong>{users.length}</strong>
            <span>Total Customers</span>
          </div>
        </div>
      </div>

      <div className="customer-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search by name, email or department..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="customers-message">Loading customer details...</div>
      ) : error ? null : (
        <div className="admin-product-table-wrap">
          <table className="admin-product-table customer-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email & Phone</th>
                <th>Department / Year</th>
                <th>Orders</th>
                <th>Registered</th>
                <th>History</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user._id}>
                  <td>
                    <div className="customer-name-cell">
                      <div className="customer-avatar">
                        {String(user.name || "U").trim().charAt(0).toUpperCase()}
                      </div>
                      <strong>{user.name || "Unnamed Customer"}</strong>
                    </div>
                  </td>

                  <td>
                    <div>{user.email || "No email"}</div>
                    {user.phone && (
                      <small style={{ color: "#8a81a0" }}>{user.phone}</small>
                    )}
                  </td>

                  <td>
                    {user.department || "—"}
                    {user.year ? ` (${user.year})` : ""}
                  </td>

                  <td>
                    <strong>{user.orderCount || 0}</strong>
                  </td>

                  <td>{formatDate(user.createdAt)}</td>

                  <td>
                    <button
                      type="button"
                      className="admin-link-btn"
                      onClick={() => openCustomerOrders(user)}
                    >
                      <Eye size={14} /> Orders
                    </button>
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className="customer-empty-cell">
                    {users.length === 0
                      ? "No customer accounts found."
                      : "No customers match your search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {selectedCustomer && (
        <div className="sm-modal-backdrop" role="dialog" aria-modal="true">
          <div className="sm-modal-card">
            <div className="sm-modal-head">
              <div className="sm-modal-title">
                <Users size={20} />
                <div>
                  <h3>{selectedCustomer.name}&apos;s Orders</h3>
                  <p>{selectedCustomer.email}</p>
                </div>
              </div>
              <button
                type="button"
                className="sm-modal-close"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {ordersLoading ? (
              <p>Loading customer orders...</p>
            ) : customerOrders.length === 0 ? (
              <p className="admin-muted-empty">This customer has not placed any orders yet.</p>
            ) : (
              <div className="admin-mini-list">
                {customerOrders.map((order) => (
                  <div className="admin-mini-row" key={order._id}>
                    <div>
                      <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                      <span>
                        {order.items.length} item(s) · {order.paymentMethod || "COD"} (
                        {order.paymentStatus}) ·{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                    <div className="admin-mini-end">
                      <strong>
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </strong>
                      <span className="role-pill">{order.orderStatus}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
