import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  Store,
  UserRound,
  Users,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CustomerNavbar from "./CustomerNavbar";
import CustomerSidebar from "./CustomerSidebar";
import Footer from "./Footer";

export default function StoreLayout() {
  const { user, authLoading, logout } = useAuth();
  const navigate = useNavigate();

  if (authLoading) {
    return <div className="page-loading">Loading StudentMart...</div>;
  }

  // 1. Logged-out visitor -> PublicLayout with horizontal top navigation (NO left sidebar)
  if (!user) {
    return (
      <div className="cust-shell" id="top">
        <CustomerNavbar />
        <main className="cust-main">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  const admin = user.role === "admin";

  // 2. Logged-in customer -> CustomerLayout with LEFT SIDEBAR
  if (!admin) {
    return (
      <div className="cust-layout" id="top">
        <CustomerSidebar />
        <div className="cust-content-wrap">
          <main className="cust-main">
            <Outlet />
          </main>
          <Footer />
        </div>
      </div>
    );
  }

  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  const links = [
    ["/admin", "Admin Dashboard", LayoutDashboard],
    ["/admin/products", "Manage Products", Package],
    ["/admin/products/add", "Add Product", PlusCircle],
    ["/admin/orders", "Orders", ClipboardList],
    ["/admin/users", "Customers", Users],
    ["/profile", "My Profile", UserRound],
    ["/settings", "Store Settings", Settings]
  ];

  const signOut = async () => {
    setAdminMenuOpen(false);
    await logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="app-layout">
      {adminMenuOpen && (
        <div
          className="cust-sidebar-backdrop"
          onClick={() => setAdminMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar admin-sidebar ${adminMenuOpen ? "open" : ""}`}>
        <div className="sidebar-brand" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="brand-icon"><Store size={27} /></div>
            <div className="brand-details">
              <h2>StudentMart</h2>
              <span>Admin Portal</span>
            </div>
          </div>
          <button
            type="button"
            className="cust-sidebar-close"
            onClick={() => setAdminMenuOpen(false)}
            aria-label="Close admin menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="menu-heading">ADMINISTRATION</p>
        <nav className="nav-menu">
          {links.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
              onClick={() => setAdminMenuOpen(false)}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-support">
          <h3>Administrator</h3>
          <p>{user?.name}<br />{user?.email}</p>
          <span className="role-pill">{user?.role?.toUpperCase()}</span>
        </div>

        <button className="sidebar-logout" onClick={signOut}>
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </aside>

      <main className="main-content">
        <div className="admin-mobile-bar">
          <button
            type="button"
            className="cust-mobile-menu-btn"
            onClick={() => setAdminMenuOpen(true)}
            aria-label="Open admin menu"
          >
            <Menu size={22} />
          </button>
          <strong>StudentMart Admin</strong>
        </div>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}
