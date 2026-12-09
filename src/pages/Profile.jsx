import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Check,
  ClipboardList,
  KeyRound,
  MapPin,
  Pencil,
  Save,
  UserRound
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import LocationModal from "../components/LocationModal";

export default function Profile() {
  const { user, refreshUser, updateUser } = useAuth();
  const isAdmin = user?.role === "admin";
  const savedAddresses = user?.savedAddresses || [];

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [locationOpen, setLocationOpen] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    year: "",
    address: ""
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  useEffect(() => {
    if (user && !editing) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        department: user.department || "",
        year: user.year || "",
        address: user.address || ""
      });
    }
  }, [user, editing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setEditing(true);
    setMessage("");
    setError("");
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      department: user?.department || "",
      year: user?.year || "",
      address: user?.address || ""
    });
    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!formData.name.trim()) {
      return setError("Please enter your full name.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      return setError("Please enter a valid email address.");
    }

    try {
      setSaving(true);
      const { data } = await api.put("/profile/me", formData);
      if (data?.user) {
        updateUser(data.user);
      }
      await refreshUser();
      setFormData({
        name: data.user.name || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
        department: data.user.department || "",
        year: data.user.year || "",
        address: data.user.address || ""
      });
      setEditing(false);
      setMessage(data.message || "Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Profile update failed.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      return setPwErr("Please fill in your current and new passwords.");
    }
    if (pwForm.newPassword.length < 8) {
      return setPwErr("New password must be at least 8 characters.");
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      return setPwErr("New passwords do not match.");
    }

    try {
      setPwBusy(true);
      const { data } = await api.put("/profile/change-password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword
      });
      setPwMsg(data.message || "Password changed successfully.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPwErr(err.response?.data?.message || "Unable to change password.");
    } finally {
      setPwBusy(false);
    }
  };

  return (
    <div className="form-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your StudentMart profile, delivery addresses, and password.</p>
        </div>

        {!isAdmin && (
          <Link to="/shop/orders" className="primary-action">
            <ClipboardList size={17} /> View My Orders
          </Link>
        )}
      </div>

      {/* Profile Details Card */}
      <section className="profile-card">
        <div className="profile-cover">
          <div className="profile-avatar-large">
            {(formData.name || "U")[0].toUpperCase()}
          </div>
          <div>
            <h2>{formData.name || "Student"}</h2>
            <span>{user?.role?.toUpperCase() || "USER"}</span>
          </div>
        </div>

        {message && <div className="profile-success">{message}</div>}
        {error && <div className="profile-error">{error}</div>}

        <form onSubmit={handleSave}>
          <div className="profile-form-grid">
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your full name"
                required
              />
            </div>

            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="form-field">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your phone number"
              />
            </div>

            <div className="form-field">
              <label>Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="e.g. Computer Science"
              />
            </div>

            <div className="form-field">
              <label>Academic Year</label>
              <input
                type="text"
                name="year"
                value={formData.year}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="e.g. 3rd Year"
              />
            </div>

            <div className="form-field">
              <label>Account Role</label>
              <input type="text" value={user?.role || "user"} readOnly />
            </div>

            <div className="form-field profile-address-field">
              <label>Primary Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your campus or home address"
                rows={3}
              />
            </div>
          </div>

          <div className="profile-actions">
            {!editing ? (
              <button
                key="edit-profile-btn"
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                <Pencil size={15} /> Edit Profile
              </button>
            ) : (
              <>
                <button
                  key="save-profile-btn"
                  type="button"
                  className="profile-save-btn"
                  onClick={handleSave}
                  disabled={saving}
                >
                  <Save size={15} /> {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  key="cancel-profile-btn"
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </section>

      {/* Saved Delivery Addresses */}
      {!isAdmin && (
        <section className="profile-card" style={{ marginTop: 22 }}>
          <div className="sm-order-top" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <MapPin size={20} color="#5935a8" />
              <div>
                <h3 style={{ margin: 0 }}>Saved Delivery Addresses</h3>
                <p style={{ margin: "2px 0 0", fontSize: 13, color: "#6f6689" }}>
                  Manage your campus, hostel, and home delivery locations.
                </p>
              </div>
            </div>
            <button
              type="button"
              className="primary-action"
              onClick={() => setLocationOpen(true)}
            >
              Manage Addresses
            </button>
          </div>

          {savedAddresses.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: "#6f6689" }}>
              No saved delivery addresses yet. Click &ldquo;Manage Addresses&rdquo; to add
              one.
            </p>
          ) : (
            <div className="sm-checkout-addr-grid">
              {savedAddresses.map((addr) => (
                <div
                  key={addr._id}
                  className={`sm-checkout-addr-card ${addr.isDefault ? "selected" : ""}`}
                >
                  <div className="sm-addr-badges">
                    <span className="sm-category-chip">{addr.label || "Campus"}</span>
                    {addr.isDefault && (
                      <span className="sm-default-badge">
                        <Check size={12} /> Default
                      </span>
                    )}
                  </div>
                  <strong>{addr.fullName}</strong>
                  <span>{addr.phone}</span>
                  <p>
                    {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Change Password */}
      <section className="profile-card" style={{ marginTop: 22 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
          <KeyRound size={20} color="#5935a8" />
          <div>
            <h3 style={{ margin: 0 }}>Change Password</h3>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "#6f6689" }}>
              Use a strong password of at least 8 characters.
            </p>
          </div>
        </div>

        {pwMsg && <div className="profile-success">{pwMsg}</div>}
        {pwErr && <div className="profile-error">{pwErr}</div>}

        <form onSubmit={handlePasswordSubmit}>
          <div className="profile-form-grid">
            <div className="form-field">
              <label>Current Password</label>
              <input
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
                }
                placeholder="Enter current password"
                required
              />
            </div>

            <div className="form-field">
              <label>New Password</label>
              <input
                type="password"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, newPassword: e.target.value }))
                }
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </div>

            <div className="form-field">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter new password"
                minLength={8}
                required
              />
            </div>
          </div>

          <div className="profile-actions">
            <button type="submit" className="profile-save-btn" disabled={pwBusy}>
              <UserRound size={15} /> {pwBusy ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>

      <LocationModal open={locationOpen} onClose={() => setLocationOpen(false)} />
    </div>
  );
}
