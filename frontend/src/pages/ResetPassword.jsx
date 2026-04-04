import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();

  const passedEmail = location.state?.email || "";

  const [formData, setFormData] = useState({
    email: passedEmail,
    new_password: "",
    confirm_password: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/clinics/reset-password/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Password reset failed.");
        setLoading(false);
        return;
      }

      setMessage("Password reset successful. Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="brand auth-brand">
        <div className="brand-logo-box">🧾</div>
        <span className="brand-text">QueueUp</span>
      </div>

      <h1 className="auth-title">Reset Password</h1>
      <p className="auth-subtitle">Create your new password</p>

      <div className="auth-card">
        <form onSubmit={handleResetPassword} className="auth-form">
          <label>Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>New Password</label>
          <input
            type="password"
            name="new_password"
            placeholder="Enter new password"
            value={formData.new_password}
            onChange={handleChange}
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirm_password"
            placeholder="Confirm new password"
            value={formData.confirm_password}
            onChange={handleChange}
            required
          />

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="primary-btn full-btn" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <p className="bottom-text">
          Back to <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}