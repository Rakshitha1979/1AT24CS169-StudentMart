import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  CheckCircle2,
  Loader2,
  LocateFixed,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  X
} from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const EMPTY_FORM = {
  label: "Campus",
  fullName: "",
  phone: "",
  houseBuilding: "",
  street: "",
  area: "",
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
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setInfo("");
    setEditingId(null);
    setShowForm((user?.savedAddresses || []).length === 0);
    setForm({
      ...EMPTY_FORM,
      fullName: user?.name || "",
      phone: user?.phone || ""
    });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const startNewAddress = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      fullName: user?.name || "",
      phone: user?.phone || "",
      isDefault: addresses.length === 0
    });
    setShowForm(true);
    setError("");
    setInfo("");
  };

  const startEdit = (addr) => {
    setEditingId(addr._id);
    setForm({
      label: addr.label || "Campus",
      fullName: addr.fullName || "",
      phone: addr.phone || "",
      houseBuilding: addr.houseBuilding || addr.addressLine || "",
      street: addr.street || "",
      area: addr.area || "",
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

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    const composedAddressLine = [
      form.houseBuilding.trim(),
      form.street.trim(),
      form.area.trim()
    ]
      .filter(Boolean)
      .join(", ");

    if (!composedAddressLine) {
      setError("Please enter your house/building, street, or area.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        ...form,
        addressLine: composedAddressLine
      };
      if (editingId) {
        await api.put(`/addresses/${editingId}`, payload);
      } else {
        await api.post("/addresses", payload);
      }
      await refreshUser();
      setShowForm(false);
      setEditingId(null);
      setInfo(editingId ? "Delivery address updated." : "Delivery address saved.");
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
      setInfo("Address removed.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete address.");
    } finally {
      setBusy(false);
    }
  };

  const handleDetectCurrentLocation = () => {
    setError("");
    setInfo("");

    if (!navigator.geolocation) {
      setShowForm(true);
      setError(
        "Geolocation is not supported by your browser. Please enter your address manually."
      );
      return;
    }

    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            { headers: { Accept: "application/json" } }
          );

          if (!res.ok) {
            throw new Error("Geocoding service unavailable.");
          }

          const data = await res.json();
          const addr = data?.address || {};

          const detectedHouse = [addr.house_number, addr.building]
            .filter(Boolean)
            .join(" ");
          const detectedStreet = addr.road || addr.pedestrian || addr.residential || "";
          const detectedArea =
            addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || "";
          const detectedCity =
            addr.city || addr.town || addr.village || addr.county || "";
          const detectedState = addr.state || "";
          const detectedPincode = addr.postcode
            ? String(addr.postcode).replace(/\D/g, "").slice(0, 6)
            : "";

          setForm((prev) => ({
            ...prev,
            houseBuilding: detectedHouse || prev.houseBuilding,
            street: detectedStreet || prev.street,
            area: detectedArea || prev.area,
            city: detectedCity || prev.city,
            state: detectedState || prev.state,
            pincode: detectedPincode || prev.pincode
          }));

          setShowForm(true);
          const summary = [detectedCity, detectedState, detectedPincode]
            .filter(Boolean)
            .join(", ");
          setInfo(
            summary
              ? `Location detected (${summary}). Verify details and save.`
              : "Coordinates detected. Please complete and save your address."
          );
        } catch {
          setShowForm(true);
          setError(
            "Unable to convert your coordinates into an address. Please enter your address manually."
          );
        } finally {
          setGeoBusy(false);
        }
      },
      (geoErr) => {
        setGeoBusy(false);
        setShowForm(true);
        if (geoErr.code === geoErr.PERMISSION_DENIED) {
          setError(
            "Location permission was denied. Please enter your delivery address manually below."
          );
        } else if (geoErr.code === geoErr.POSITION_UNAVAILABLE) {
          setError(
            "Location information is currently unavailable. Please enter your address manually."
          );
        } else if (geoErr.code === geoErr.TIMEOUT) {
          setError(
            "Location detection timed out. Please try again or enter your address manually."
          );
        } else {
          setError(
            "Unable to detect your location. Please enter your address manually."
          );
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  return createPortal(
    <div
      className="sm-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Delivery Location"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sm-modal-card">
        <div className="sm-modal-head">
          <div className="sm-modal-title">
            <MapPin size={20} />
            <div>
              <h3>Delivery Location</h3>
              <p>Use your current location or manage saved delivery addresses.</p>
            </div>
          </div>
          <button
            type="button"
            className="sm-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sm-modal-body">

        {geoBusy && (
          <div className="sm-geo-loading">
            <Loader2 size={17} className="sm-spin" />
            <span>Detecting your current location...</span>
          </div>
        )}

        {error && <div className="form-error">{error}</div>}
        {info && (
          <div className="sm-added-banner">
            <CheckCircle2 size={17} />
            <span>{info}</span>
          </div>
        )}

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
                        <Check size={12} /> Default
                      </span>
                    )}
                  </div>
                  <strong>
                    {addr.fullName} · {addr.phone}
                  </strong>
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

        {!showForm ? (
          <div className="sm-modal-toolbar">
            <button
              type="button"
              className="primary-action"
              onClick={startNewAddress}
            >
              <Plus size={16} /> Add New Address
            </button>

            <button
              type="button"
              className="back-button"
              onClick={handleDetectCurrentLocation}
              disabled={geoBusy}
            >
              <LocateFixed size={16} />{" "}
              {geoBusy ? "Detecting..." : "Use Current Location"}
            </button>
          </div>
        ) : (
          <form className="sm-addr-form" onSubmit={handleSave}>
            <div className="sm-addr-form-top">
              <strong>{editingId ? "Edit Address" : "Add Delivery Address"}</strong>
              <button
                type="button"
                className="back-button"
                onClick={handleDetectCurrentLocation}
                disabled={geoBusy}
              >
                <LocateFixed size={15} />{" "}
                {geoBusy ? "Detecting..." : "Use Current Location"}
              </button>
            </div>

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
                  placeholder="Recipient full name"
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
                <label>House / Building / Hostel</label>
                <input
                  name="houseBuilding"
                  value={form.houseBuilding}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Hostel Block B, Room 204"
                />
              </div>

              <div className="form-field">
                <label>Street / Road</label>
                <input
                  name="street"
                  value={form.street}
                  onChange={handleChange}
                  placeholder="Street or campus road"
                />
              </div>

              <div className="form-field">
                <label>Area / Locality</label>
                <input
                  name="area"
                  value={form.area}
                  onChange={handleChange}
                  placeholder="Area or landmark"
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
            </div>

            <label className="sm-checkbox-row">
              <input
                type="checkbox"
                name="isDefault"
                checked={form.isDefault}
                onChange={handleChange}
              />
              <span>Set as default delivery address</span>
            </label>

            <div className="sm-modal-toolbar">
              <button type="submit" className="primary-action" disabled={busy}>
                {busy
                  ? "Saving..."
                  : editingId
                  ? "Update Address"
                  : "Save Address"}
              </button>
              {addresses.length > 0 && (
                <button
                  type="button"
                  className="back-button"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setError("");
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}
        </div>
      </div>
    </div>,
    document.body
  );
}
