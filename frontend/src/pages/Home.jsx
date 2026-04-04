import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="page home-page">
      <header className="topbar">
        <div className="brand">
          <div className="brand-logo-box">🧾</div>
          <span className="brand-text">QueueUp</span>
        </div>
      </header>

      <main className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">Smart Clinic Queue System</div>

          <h1>Streamline Your Clinic Queue Management</h1>

          <p>
            Digital queue management system for healthcare providers. Reduce wait
            times, improve patient flow, and enhance clinic efficiency.
          </p>

          <div className="hero-buttons">
            <button className="primary-btn large-btn" onClick={() => navigate("/register")}>
              Register Your Clinic
            </button>
            <button className="secondary-btn large-btn" onClick={() => navigate("/login")}>
              Login to Your Account
            </button>
          </div>
        </div>

        <div className="features">
          <div className="feature-card">
            <div className="feature-icon">⌘</div>
            <h3>QR Check-in</h3>
            <p>Contactless patient registration</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">🕒</div>
            <h3>Real-time Updates</h3>
            <p>Live queue status tracking</p>
          </div>

          <div className="feature-card">
            <div className="feature-icon">👥</div>
            <h3>Simple Management</h3>
            <p>Intuitive dashboard interface</p>
          </div>
        </div>
      </main>
    </div>
  );
}