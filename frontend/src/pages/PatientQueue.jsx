import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function PatientQueue() {
  const { queueEntryId } = useParams();
  const navigate = useNavigate();

  const storedPatientData = JSON.parse(localStorage.getItem("patientQueueData") || "null");
  const clinicId = storedPatientData?.clinicId || null;

  const [queueData, setQueueData] = useState(null);
  const [error, setError] = useState("");
  const [leaving, setLeaving] = useState(false);

  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    const fetchQueueStatus = async () => {
      try {
        const response = await fetch(`${API_BASE}/queues/status/${queueEntryId}/`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Could not fetch queue status.");
          return;
        }

        setQueueData(data);

        if (!hasRedirectedRef.current) {
          if (data.status === "completed") {
            hasRedirectedRef.current = true;
            navigate("/thank-you", {
              state: {
                reason: "completed",
                clinicId: clinicId
              },
              replace: true,
            });
            return;
          }

          if (data.status === "left") {
            hasRedirectedRef.current = true;
            navigate("/thank-you", {
              state: {
                reason: "left",
                clinicId: clinicId
              },
              replace: true,
            });
            return;
          }
        }
      } catch (err) {
        setError("Could not connect to backend.");
      }
    };

    fetchQueueStatus();
    const interval = setInterval(fetchQueueStatus, 5000);

    return () => clearInterval(interval);
  }, [queueEntryId, navigate, clinicId]);

  const handleLeaveQueue = async () => {
    setLeaving(true);
    setError("");

    try {
      const response = await fetch(`${API_BASE}/queues/leave/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          queue_entry_id: Number(queueEntryId)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not leave queue.");
        setLeaving(false);
        return;
      }

      hasRedirectedRef.current = true;
      navigate("/thank-you", {
        state: {
          reason: "left",
          clinicId: clinicId
        },
        replace: true,
      });
    } catch (err) {
      setError("Could not connect to backend.");
    } finally {
      setLeaving(false);
    }
  };

  if (error) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2 className="auth-title">Error</h2>
          <p className="error-text">{error}</p>
        </div>
      </div>
    );
  }

  if (!queueData) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2 className="auth-title">Loading Queue...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="patient-queue-page">
      <div className="topbar">
        <div className="brand">
          <div className="brand-logo-box">🧾</div>
          <span className="brand-text">ClinicQ</span>
        </div>
      </div>

      <div className="patient-position-card">
        <div className="patient-position-icon">👥</div>
        <h2>Your Position</h2>

        <div className="position-number">
          {queueData.status === "waiting" ? queueData.position : "-"}
        </div>

        <p className="patient-welcome">Welcome, {queueData.patient_name}</p>
        <p>Doctor: {queueData.doctor_name}</p>
        <p>
          {queueData.status === "waiting"
            ? `${(queueData.position || 1) - 1} patient(s) ahead of you`
            : queueData.message}
        </p>
      </div>

      <div className="queue-info-card">
        <h3>Queue Information</h3>

        <div className="queue-info-row">
          <span>Clinic Name</span>
          <strong>{queueData.clinic_name}</strong>
        </div>

        <div className="queue-info-row">
          <span>Doctor</span>
          <strong>{queueData.doctor_name}</strong>
        </div>

        <div className="queue-info-row">
          <span>Total in Queue</span>
          <strong>{queueData.status === "waiting" ? queueData.position : "-"}</strong>
        </div>

        <div className="queue-info-row">
          <span>Your Status</span>
          <strong className="status-strong">{queueData.status}</strong>
        </div>

        <div className="queue-info-row">
          <span>Your Mobile</span>
          <strong>{queueData.mobile_number || "-"}</strong>
        </div>
      </div>

      {queueData.status === "waiting" && (
        <button
          className="leave-btn"
          onClick={handleLeaveQueue}
          disabled={leaving}
        >
          {leaving ? "Leaving..." : "Leave Queue"}
        </button>
      )}

      <p className="auto-update-text">
        This page will update automatically when your status changes
      </p>
    </div>
  );
}