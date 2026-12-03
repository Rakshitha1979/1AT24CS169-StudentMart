import React, { useEffect, useState } from "react";
import { CheckCircle2, HelpCircle, MapPin, MessageSquare, Send } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function ContactUs() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || ""
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      return setError("Please fill out all fields.");
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError("Please enter a valid email address.");
    }
    if (form.message.trim().length < 10) {
      return setError("Please write a message of at least 10 characters.");
    }

    try {
      setBusy(true);
      const { data } = await api.post("/contact", form);
      setSuccess(data.message || "Your message has been sent successfully!");
      setForm((prev) => ({
        ...prev,
        subject: "",
        message: ""
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to send your message.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sm-contact-page">
      <div className="page-heading">
        <div>
          <span className="page-eyebrow">SUPPORT & INQUIRIES</span>
          <h1>Contact Us</h1>
          <p>Have a question about an order, product, or campus delivery? Send us a message.</p>
        </div>
      </div>

      <div className="sm-contact-grid">
        <section className="sm-order-card">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <MessageSquare size={20} color="#5935a8" />
            <h2 style={{ margin: 0, fontSize: 20 }}>Send a Message</h2>
          </div>

          {success && (
            <div className="sm-added-banner" style={{ marginBottom: 16 }}>
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="form-error" style={{ marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="sm-contact-form">
            <div className="form-grid">
              <div className="form-field">
                <label>Your Name</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                  maxLength={80}
                />
              </div>

              <div className="form-field">
                <label>Email Address</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  maxLength={120}
                />
              </div>

              <div className="form-field full-width">
                <label>Subject</label>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="What is your inquiry about?"
                  required
                  maxLength={140}
                />
              </div>

              <div className="form-field full-width">
                <label>Message</label>
                <textarea
                  name="message"
                  rows={5}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Write your message (at least 10 characters)..."
                  required
                  maxLength={2000}
                />
              </div>
            </div>

            <div className="form-actions" style={{ marginTop: 16 }}>
              <button type="submit" className="save-product-button" disabled={busy}>
                <Send size={16} /> {busy ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </section>

        <aside className="sm-contact-aside">
          <div className="sm-order-card">
            <div className="sm-why-icon">
              <HelpCircle size={22} />
            </div>
            <h3>StudentMart Support</h3>
            <p>
              Use this form for order questions, delivery address help, or feedback
              about products listed on StudentMart.
            </p>
          </div>

          <div className="sm-order-card">
            <div className="sm-why-icon">
              <MapPin size={22} />
            </div>
            <h3>Campus Marketplace</h3>
            <p>
              Serving students with textbooks, electronics, stationery, accessories,
              and everyday campus essentials.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
