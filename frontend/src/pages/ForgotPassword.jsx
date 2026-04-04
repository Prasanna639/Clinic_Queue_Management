import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/clinics/forgot-password/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not verify email.");
        setLoading(false);
        return;
      }

      setMessage("Email found. Redirecting to reset password...");

      setTimeout(() => {
        navigate("/reset-password", { state: { email } });
      }, 1000);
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

      <h1 className="auth-title">Forgot Password</h1>
      <p className="auth-subtitle">Enter your registered clinic email</p>

      <div className="auth-card">
        <form onSubmit={handleForgotPassword} className="auth-form">
          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="primary-btn full-btn" disabled={loading}>
            {loading ? "Checking..." : "Continue"}
          </button>
        </form>

        <p className="bottom-text">
          Back to <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}