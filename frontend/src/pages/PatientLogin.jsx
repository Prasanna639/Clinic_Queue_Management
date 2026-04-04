import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_BASE = "http://127.0.0.1:8000/api";

export default function PatientLogin() {
  const { clinicId } = useParams();
  const navigate = useNavigate();

  const [clinicName, setClinicName] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [formData, setFormData] = useState({
    patient_name: "",
    doctor_id: "",
    mobile_number: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const fetchClinicStatus = async () => {
      try {
        const response = await fetch(`${API_BASE}/clinics/${clinicId}/status/`);
        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Could not load clinic details.");
          setLoadingDoctors(false);
          return;
        }

        if (!data.is_open) {
          navigate(`/clinic-status/${clinicId}`);
          return;
        }

        setClinicName(data.clinic_name);
        const fetchedDoctors = data.doctors || [];
        setDoctors(fetchedDoctors);

        if (fetchedDoctors.length > 0) {
          setFormData((prev) => ({
            ...prev,
            doctor_id: String(fetchedDoctors[0].id),
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            doctor_id: "",
          }));
        }
      } catch (err) {
        setError("Could not connect to backend.");
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchClinicStatus();
  }, [clinicId, navigate]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleJoinQueue = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setJoining(true);

    try {
      const response = await fetch(`${API_BASE}/queues/join/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clinic_id: Number(clinicId),
          doctor_id: Number(formData.doctor_id),
          patient_name: formData.patient_name,
          mobile_number: formData.mobile_number
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Could not join queue.");
        setJoining(false);
        return;
      }

      localStorage.setItem(
        "patientQueueData",
        JSON.stringify({
          queueEntryId: data.queue_entry_id,
          clinicId: Number(clinicId),
          patientName: formData.patient_name,
          doctorId: Number(formData.doctor_id),
          mobileNumber: formData.mobile_number
        })
      );

      setMessage("Joined queue successfully. Redirecting...");
      setTimeout(() => {
        navigate(`/patient-queue/${data.queue_entry_id}`);
      }, 1000);
    } catch (err) {
      setError("Could not connect to backend.");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="auth-page patient-page-bg">
      <div className="brand auth-brand">
        <div className="brand-logo-box">🧾</div>
        <span className="brand-text">ClinicQ</span>
      </div>

      <div className="auth-card patient-login-card">
        <h1 className="auth-title">Patient Login</h1>
        <p className="auth-subtitle">
          Enter your details to check your queue position
        </p>

        {clinicName && <p className="patient-clinic-name">{clinicName}</p>}

        <form onSubmit={handleJoinQueue} className="auth-form">
          <label>Full Name</label>
          <input
            type="text"
            name="patient_name"
            placeholder="Enter your full name"
            value={formData.patient_name}
            onChange={handleChange}
            required
          />

          <label>Select Doctor</label>
          <select
            name="doctor_id"
            value={formData.doctor_id}
            onChange={handleChange}
            className="custom-select"
            required
            disabled={loadingDoctors}
          >
            {doctors.length === 0 ? (
              <option value="">No doctors available</option>
            ) : (
              doctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>
                  {doctor.doctor_name}
                </option>
              ))
            )}
          </select>

          <label>Mobile Number</label>
          <input
            type="text"
            name="mobile_number"
            placeholder="Enter mobile number"
            value={formData.mobile_number}
            onChange={handleChange}
            required
          />

          {message && <p className="success-text">{message}</p>}
          {error && <p className="error-text">{error}</p>}

          <button
            type="submit"
            className="primary-btn full-btn"
            disabled={joining || doctors.length === 0}
          >
            {joining ? "Joining..." : "Join Queue"}
          </button>
        </form>
      </div>
    </div>
  );
}