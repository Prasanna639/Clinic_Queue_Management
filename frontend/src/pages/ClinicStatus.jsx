import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function ClinicStatus() {
  const { clinicId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [clinicData, setClinicData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinicStatus = async () => {
      try {
        const response = await fetch(`${API_BASE}/clinics/${clinicId}/status/`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Could not fetch clinic status.");
          setLoading(false);
          return;
        }

        setClinicData(data);
        setLoading(false);

        if (data.is_open) {
          setTimeout(() => {
            navigate(`/patient-login/${clinicId}`);
          }, 1800);
        }
      } catch (err) {
        setError("Could not connect to backend.");
        setLoading(false);
      }
    };

    fetchClinicStatus();
  }, [clinicId, navigate]);

  if (loading) {
    return (
      <div className="status-page">
        <div className="status-card">
          <h1>Checking Clinic Status...</h1>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-page">
        <div className="status-card status-closed-card">
          <h1>Error</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!clinicData.is_open) {
    return (
      <div className="status-page">
        <div className="status-card status-closed-card">
          <div className="status-badge closed-badge">CLINIC IS CLOSED</div>
          <p className="status-main-text">We are currently not accepting patients.</p>
          <p className="status-sub-text">
            Please check back later or contact us for more information.
          </p>
          <p className="status-light-text">Thank you for your understanding</p>
        </div>
      </div>
    );
  }

  return (
    <div className="status-page status-page-open">
      <div className="status-card status-open-card">
        <div className="status-badge open-badge">CLINIC IS OPEN</div>
        <p className="status-main-text white-text">We are now accepting patients</p>
      </div>

      <button
        className="primary-btn status-login-btn"
        onClick={() => navigate(`/patient-login/${clinicId}`)}
      >
        Proceed to Login
      </button>

      <div className="status-note-card">
        <p>Please proceed to check your queue position</p>
        <span>Thank you for visiting ClinicQ</span>
      </div>
    </div>
  );
}