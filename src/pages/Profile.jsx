import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  // Load user details
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
    }
  }, [user]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Enable editing
  const handleEdit = () => {
    setEditing(true);
    setMessage("");
    setError("");
  };

  // Cancel editing
  const handleCancel = () => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      address: user?.address || "",
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  // Save profile
  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!formData.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter your email.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/profile",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
      }

      // Update the displayed details
      setFormData({
        name: data.user.name || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
        address: data.user.address || "",
      });

      setEditing(false);
      setMessage("Profile updated successfully!");

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="form-page">

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your StudentMart account information.</p>
        </div>
      </div>

      <section className="profile-card">

        {/* Profile Header */}
        <div className="profile-cover">
          <div className="profile-avatar-large">
            {(formData.name || "U")[0].toUpperCase()}
          </div>

          <div>
            <h2>{formData.name || "User"}</h2>
            <span>{user?.role?.toUpperCase() || "USER"}</span>
          </div>
        </div>

        {/* Success Message */}
        {message && (
          <div className="profile-success">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSave}>

          <div className="profile-form-grid">

            {/* Name */}
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your full name"
              />
            </div>

            {/* Email */}
            <div className="form-field">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your email"
              />
            </div>

            {/* Phone */}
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

            {/* Role */}
            <div className="form-field">
              <label>Account Role</label>
              <input
                type="text"
                value={user?.role || "user"}
                readOnly
              />
            </div>

            {/* Address */}
            <div className="form-field profile-address-field">
              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter your address"
                rows={3}
              />
            </div>

          </div>

          {/* Buttons */}
          <div className="profile-actions">

            {!editing ? (
              <button
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                ✏️ Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="submit"
                  className="profile-save-btn"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "💾 Save Changes"}
                </button>

                <button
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
    </div>
  );
}