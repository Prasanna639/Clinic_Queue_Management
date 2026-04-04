import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "react-qr-code";

const API_BASE = "http://127.0.0.1:8000/api";

export default function Dashboard() {
  const qrWrapperRef = useRef(null);

  const storedClinic = JSON.parse(localStorage.getItem("clinicData") || "null");
  const clinicId = storedClinic?.id;

  const [clinicData, setClinicData] = useState(storedClinic || null);
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [queue, setQueue] = useState([]);
  const [statusLoading, setStatusLoading] = useState(true);

  const [newDoctorName, setNewDoctorName] = useState("");
  const [doctorMessage, setDoctorMessage] = useState("");
  const [doctorError, setDoctorError] = useState("");
  const [addingDoctor, setAddingDoctor] = useState(false);
  const [deletingDoctorId, setDeletingDoctorId] = useState(null);

  const patientUrl = useMemo(() => {
    if (!clinicId) return "";
    return `${window.location.origin}/clinic-status/${clinicId}`;
  }, [clinicId]);

  const fetchDashboardData = async () => {
    if (!clinicId) return;

    try {
      const dashboardRes = await fetch(`${API_BASE}/clinics/${clinicId}/dashboard/`);
      const dashboardData = await dashboardRes.json();

      if (dashboardRes.ok) {
        setClinicData(dashboardData.clinic);
        const fetchedDoctors = dashboardData.doctors || [];
        setDoctors(fetchedDoctors);

        if (fetchedDoctors.length > 0) {
          const stillExists = fetchedDoctors.some(
            (doctor) => String(doctor.id) === String(selectedDoctorId)
          );

          if (!selectedDoctorId || !stillExists) {
            setSelectedDoctorId(String(fetchedDoctors[0].id));
          }
        } else {
          setSelectedDoctorId("");
          setQueue([]);
        }
      }
    } catch (err) {
      console.error("Dashboard fetch failed");
    } finally {
      setStatusLoading(false);
    }
  };

  const fetchDoctorQueue = async (doctorId) => {
    if (!doctorId) {
      setQueue([]);
      return;
    }

    try {
      const response = await fetch(`${API_BASE}/queues/doctor/${doctorId}/`);
      const data = await response.json();

      if (response.ok) {
        setQueue(data.queue || []);
      } else {
        setQueue([]);
      }
    } catch (err) {
      console.error("Queue fetch failed");
      setQueue([]);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (selectedDoctorId) {
      fetchDoctorQueue(selectedDoctorId);
    } else {
      setQueue([]);
    }
  }, [selectedDoctorId]);

  const handleToggleClinicStatus = async () => {
    if (!clinicId || !clinicData) return;

    try {
      const response = await fetch(`${API_BASE}/clinics/${clinicId}/toggle-status/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          is_open: !clinicData.is_open
        })
      });

      const data = await response.json();

      if (response.ok) {
        setClinicData((prev) => ({
          ...prev,
          is_open: data.is_open
        }));
      }
    } catch (err) {
      console.error("Could not update clinic status");
    }
  };

  const handleNextPatient = async () => {
    if (!selectedDoctorId) return;

    try {
      await fetch(`${API_BASE}/queues/next/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          doctor_id: Number(selectedDoctorId)
        })
      });

      fetchDoctorQueue(selectedDoctorId);
    } catch (err) {
      console.error("Could not move to next patient");
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setDoctorMessage("");
    setDoctorError("");

    if (!newDoctorName.trim()) {
      setDoctorError("Doctor name is required.");
      return;
    }

    setAddingDoctor(true);

    try {
      const response = await fetch(`${API_BASE}/clinics/create-doctor/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          clinic_id: clinicId,
          doctor_name: newDoctorName.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setDoctorError(data.error || "Could not add doctor.");
        setAddingDoctor(false);
        return;
      }

      setDoctorMessage("Doctor added successfully.");
      setNewDoctorName("");
      await fetchDashboardData();
      setSelectedDoctorId(String(data.doctor.id));
    } catch (err) {
      setDoctorError("Could not connect to backend.");
    } finally {
      setAddingDoctor(false);
    }
  };

  const handleDeleteDoctor = async (doctorId) => {
    setDoctorMessage("");
    setDoctorError("");
    setDeletingDoctorId(doctorId);

    try {
      const response = await fetch(`${API_BASE}/clinics/delete-doctor/${doctorId}/`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        setDoctorError(data.error || "Could not delete doctor.");
        setDeletingDoctorId(null);
        return;
      }

      setDoctorMessage(data.message || "Doctor deleted successfully.");
      await fetchDashboardData();
    } catch (err) {
      setDoctorError("Could not connect to backend.");
    } finally {
      setDeletingDoctorId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("clinicData");
    window.location.href = "/login";
  };

  const handleDownloadQR = () => {
    const svg = qrWrapperRef.current?.querySelector("svg");
    if (!svg) return;

    const serializer = new XMLSerializer();
    const svgData = serializer.serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    canvas.width = 300;
    canvas.height = 300;

    img.onload = () => {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 300, 300);
      ctx.drawImage(img, 0, 0, 300, 300);

      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `clinic-${clinicId}-qr.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  if (!clinicData || statusLoading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2 className="auth-title">Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="topbar dashboard-topbar">
        <div className="brand">
          <div className="brand-logo-box">🧾</div>
          <span className="brand-text">ClinicQ</span>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="dashboard-container">
        <div className="dashboard-main-grid">
          <div className="qr-card">
            <h3>Clinic QR Code</h3>

            <div className="qr-box" ref={qrWrapperRef}>
              {patientUrl && (
                <QRCode value={patientUrl} size={240} bgColor="#ffffff" fgColor="#000000" />
              )}
            </div>

            <button className="primary-btn full-btn" onClick={handleDownloadQR}>
              Download QR
            </button>
          </div>

          <div className="clinic-info-card">
            <h1>{clinicData.clinic_name}</h1>

            <label>Select Doctor</label>
            <select
              className="custom-select"
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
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

            <div className="clinic-status-row">
              <label className="switch">
                <input
                  type="checkbox"
                  checked={clinicData.is_open}
                  onChange={handleToggleClinicStatus}
                />
                <span className="slider"></span>
              </label>

              <span>Clinic Status</span>

              <span className={clinicData.is_open ? "status-pill open" : "status-pill closed"}>
                {clinicData.is_open ? "Open" : "Closed"}
              </span>
            </div>

            <div className="doctor-manage-box">
              <h3 className="doctor-manage-title">Manage Doctors</h3>

              <form onSubmit={handleAddDoctor} className="doctor-add-form">
                <input
                  type="text"
                  placeholder="Enter doctor name"
                  value={newDoctorName}
                  onChange={(e) => setNewDoctorName(e.target.value)}
                  className="doctor-input"
                />
                <button type="submit" className="primary-btn add-doctor-btn" disabled={addingDoctor}>
                  {addingDoctor ? "Adding..." : "Add Doctor"}
                </button>
              </form>

              {doctorMessage && <p className="success-text">{doctorMessage}</p>}
              {doctorError && <p className="error-text">{doctorError}</p>}

              <div className="doctor-list">
                {doctors.length === 0 ? (
                  <p className="no-doctors-text">No doctors added yet.</p>
                ) : (
                  doctors.map((doctor) => (
                    <div key={doctor.id} className="doctor-list-item">
                      <span>{doctor.doctor_name}</span>
                      <button
                        className="delete-doctor-btn"
                        onClick={() => handleDeleteDoctor(doctor.id)}
                        disabled={deletingDoctorId === doctor.id}
                      >
                        {deletingDoctorId === doctor.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="queue-table-card">
          <table className="queue-table">
            <thead>
              <tr>
                <th>Position</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Doctor</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {queue.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-queue">
                    No patients in queue
                  </td>
                </tr>
              ) : (
                queue.map((item, index) => (
                  <tr key={item.queue_entry_id}>
                    <td>{item.position || index + 1}</td>
                    <td>{item.patient_name}</td>
                    <td>{item.mobile_number}</td>
                    <td>{item.doctor_name}</td>
                    <td>
                      {index === 0 ? (
                        <button className="next-btn" onClick={handleNextPatient}>
                          Next
                        </button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}