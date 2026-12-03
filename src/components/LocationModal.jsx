import React, { useEffect, useState } from "react";
import { Check, LocateFixed, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  label: "Campus",
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
  isDefault: true
};

export default function LocationModal({ open, onClose }) {
  const { user, refreshUser } = useAuth();
  const addresses = user?.savedAddresses || [];

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [busy, setBusy] = useState(false);
  const [geoBusy, setGeoBusy] = useState(false);
  const [askGeoConsent, setAskGeoConsent] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (open) {
      setError("");
      setInfo("");
      setAskGeoConsent(false);
      setShowForm(addresses.length === 0);
      setEditingId(null);
      setForm({
        ...EMPTY_FORM,
        fullName: user?.name || "",
        phone: user?.phone || ""
      });
    }
  }, [open, addresses.length, user?.name, user?.phone]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const startEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      label: addr.label || "Campus",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      addressLine: addr.addressLine || "",
      city: addr.city || "",
      state: addr.state || "",
      pincode: addr.pincode || "",
      isDefault: Boolean(addr.isDefault)
    });
    setShowForm(true);
    setError("");
    setInfo("");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);
    try {
      if (editingId) {
        await api.put(`/addresses/${editingId}`, form);
      } else {
        await api.post("/addresses", form);
      }
      await refreshUser();
      setShowForm(false);
      setEditingId(null);
      setInfo("Delivery address saved.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save address.");
    } finally {
      setBusy(false);
    }
  };

  const handleSetDefault = async (addressId) => {
    setError("");
    setBusy(true);
    try {
      await api.patch(`/addresses/${addressId}/default`);
      await refreshUser();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update default location.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (addressId) => {
    setError("");
    setBusy(true);
    try {
      await api.delete(`/addresses/${addressId}`);
      await refreshUser();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete address.");
    } finally {
      setBusy(false);
    }
  };

  const detectLocationWithConsent = () => {
    setError("");
    setInfo("");

    if (!navigator.geolocation) {
      setAskGeoConsent(false);
      setError("Geolocation is not supported by your browser. Please enter your address manually.");
      return;
    }

    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          if (!res.ok) throw new Error("Lookup failed");
          const data = await res.json();
          const addr = data?.address || {};
          const lineParts = [
            addr.house_number,
            addr.road,
            addr.suburb || addr.neighbourhood
          ].filter(Boolean);

          setForm((prev) => ({
            ...prev,
            addressLine: lineParts.join(", ") || data?.display_name?.slice(0, 120) || prev.addressLine,
            city: addr.city || addr.town || addr.village || addr.county || prev.city,
            state: addr.state || prev.state,
            pincode: addr.postcode ? String(addr.postcode).replace(/\D/g, "").slice(0, 6) : prev.pincode
          }));
          setShowForm(true);
          setAskGeoConsent(false);
          setInfo("Location detected. Please verify and save your address.");
        } catch {
          setAskGeoConsent(false);
          setError("Could not resolve street details automatically. Please enter your address manually.");
        } finally {
          setGeoBusy(false);
        }
      },
      (geoErr) => {
        setGeoBusy(false);
        setAskGeoConsent(false);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError("Location permission was denied. You can enter your delivery address manually below.");
        } else {
          setError("Unable to detect your location. Please enter your address manually.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  return (
    <div className="sm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Delivery Location">
      <div className="sm-modal-card">
        <div className="sm-modal-head">
          <div className="sm-modal-title">
            <MapPin size={20} />
            <div>
              <h3>Delivery Location</h3>
              <p>Choose a saved address or add a new campus/home address.</p>
            </div>
          </div>
          <button type="button" className="sm-modal-close" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        {error && <div className="form-error">{error}</div>}
        {info && <div className="sm-added-banner">{info}</div>}

        {/* Saved Addresses */}
        {addresses.length > 0 && !showForm && (
          <div className="sm-addr-list">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`sm-addr-item ${addr.isDefault ? "default" : ""}`}
              >
                <div className="sm-addr-info">
                  <div className="sm-addr-badges">
                    <span className="sm-category-chip">{addr.label || "Campus"}</span>
                    {addr.isDefault && (
                      <span className="sm-default-badge">
                        <Check size={12} /> Selected
                      </span>
                    )}
                  </div>
                  <strong>{addr.fullName} · {addr.phone}</strong>
                  <p>
                    {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>

                <div className="sm-addr-actions">
                  {!addr.isDefault && (
                    <button
                      type="button"
                      className="sm-addr-select-btn"
                      onClick={() => handleSetDefault(addr._id)}
                      disabled={busy}
                    >
                      Deliver Here
                    </button>
                  )}
                  <button
                    type="button"
                    className="sm-addr-icon-btn"
                    onClick={() => startEdit(addr)}
                    aria-label="Edit address"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="sm-addr-icon-btn danger"
                    onClick={() => handleDelete(addr._id)}
                    aria-label="Delete address"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action bar to add address or use geolocation */}
        {!showForm ? (
          <div className="sm-modal-toolbar">
            <button
              type="button"
              className="primary-action"
              onClick={() => {
                setEditingId(null);
                setForm({
                  ...EMPTY_FORM,
                  fullName: user?.name || "",
                  phone: user?.phone || ""
                });
                setShowForm(true);
              }}
            >
              <Plus size={16} /> Add New Address
            </button>

            <button
              type="button"
              className="back-button"
              onClick={() => setAskGeoConsent(true)}
            >
              <LocateFixed size={16} /> Use Current Location
            </button>
          </div>
        ) : (
          <form className="sm-addr-form" onSubmit={handleSave}>
            <div className="sm-addr-form-top">
              <strong>{editingId ? "Edit Address" : "New Delivery Address"}</strong>
              <button
                type="button"
                className="back-button"
                onClick={() => setAskGeoConsent(true)}
                disabled={geoBusy}
              >
                <LocateFixed size={15} /> {geoBusy ? "Detecting..." : "Detect Location"}
              </button>
            </div>

            {askGeoConsent && (
              <div className="sm-geo-consent">
                <p>
                  Allow StudentMart to request your browser location to prefill your city,
                  state, and PIN code?
                </p>
                <div className="sm-geo-consent-actions">
                  <button
                    type="button"
                    className="primary-action"
                    onClick={detectLocationWithConsent}
                    disabled={geoBusy}
                  >
                    {geoBusy ? "Locating..." : "Allow Location Access"}
                  </button>
                  <button
                    type="button"
                    className="back-button"
                    onClick={() => setAskGeoConsent(false)}
                  >
                    Enter Manually
                  </button>
                </div>
              </div>
            )}

            <div className="form-grid">
              <div className="form-field">
                <label>Address Label</label>
                <select name="label" value={form.label} onChange={handleChange}>
                  <option value="Campus">Campus / Hostel</option>
                  <option value="Home">Home</option>
                  <option value="PG">PG / Apartment</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-field">
                <label>Full Name</label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Recipient name"
                />
              </div>

              <div className="form-field">
                <label>Phone Number</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="10-digit mobile number"
                />
              </div>

              <div className="form-field">
                <label>PIN Code</label>
                <input
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  required
                  maxLength={6}
                  placeholder="6-digit PIN code"
                />
              </div>

              <div className="form-field full-width">
                <label>Street / Hostel / Block Address</label>
                <input
                  name="addressLine"
                  value={form.addressLine}
                  onChange={handleChange}
                  required
                  maxLength={200}
                  placeholder="Hostel block, room number, or street"
                />
              </div>

              <div className="form-field">
                <label>City</label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  placeholder="City"
                />
              </div>

              <div className="form-field">
                <label>State</label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  required
                  placeholder="State"
                />
              </div>
            </div>

            <label className="sm-checkbox-row">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
              />
              <span>Set as default delivery location</span>
            </label>

            <div className="sm-modal-toolbar">
              <button type="submit" className="primary-action" disabled={busy}>
                {busy ? "Saving..." : editingId ? "Update Address" : "Save Address"}
              </button>
              {addresses.length > 0 && (
                <button
                  type="button"
                  className="back-button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        {!showForm && askGeoConsent && (
          <div className="sm-geo-consent" style={{ marginTop: 12 }}>
            <p>
              Allow StudentMart to request your browser location to prefill your city,
              state, and PIN code?
            </p>
            <div className="sm-geo-consent-actions">
              <button
                type="button"
                className="primary-action"
                onClick={detectLocationWithConsent}
                disabled={geoBusy}
              >
                {geoBusy ? "Locating..." : "Allow Location Access"}
              </button>
              <button
                type="button"
                className="back-button"
                onClick={() => setAskGeoConsent(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
