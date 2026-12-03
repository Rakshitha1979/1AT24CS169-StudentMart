import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Package, ClipboardList, UserRound, Settings, LogOut, Store, Users } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import CustomerNavbar from "./CustomerNavbar";
import Footer from "./Footer";

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const admin = user?.role === "admin";

  if (!admin) {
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

  const links = [
    ["/admin", "Dashboard", LayoutDashboard],
    ["/admin/products", "Products", Package],
    ["/admin/orders", "Orders", ClipboardList],
    ["/admin/users", "Customers", Users],
  ];

  const signOut = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"><Store size={27}/></div>
          <div className="brand-details"><h2>StudentMart</h2><span>Campus Marketplace</span></div>
        </div>
        <p className="menu-heading">MAIN MENU</p>
        <nav className="nav-menu">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} end className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={19}/><span>{label}</span>
            </NavLink>
          ))}
          <NavLink to="/profile" className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}>
            <UserRound size={19}/><span>My Profile</span>
          </NavLink>
          <NavLink to="/settings" className={({isActive}) => `nav-link ${isActive ? "active" : ""}`}>
            <Settings size={19}/><span>Settings</span>
          </NavLink>
        </nav>
        <div className="sidebar-support">
          <h3>Administrator</h3>
          <p>{user?.name}<br/>{user?.email}</p>
          <span className="role-pill">{user?.role?.toUpperCase()}</span>
        </div>
        <button className="sidebar-logout" onClick={signOut}><LogOut size={19}/><span>Logout</span></button>
      </aside>
      <main className="main-content">
        <header className="top-navbar">
          <div className="breadcrumb"><span>StudentMart</span><span>/</span><strong>Admin Portal</strong></div>
          <div className="navbar-right">
            <div className="navbar-user">
              <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
              <div className="user-details"><strong>{user?.name}</strong><span>Administrator</span></div>
            </div>
          </div>
        </header>
        <div className="page-content"><Outlet/></div>
      </main>
    </div>
  );
}
