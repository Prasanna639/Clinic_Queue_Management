import { useLocation, useNavigate } from "react-router-dom";

export default function ThankYou() {
  const navigate = useNavigate();
  const location = useLocation();

  const storedPatientData = JSON.parse(localStorage.getItem("patientQueueData") || "null");

  const reason = location.state?.reason || "completed";
  const clinicId = location.state?.clinicId || storedPatientData?.clinicId || null;

  const heading = "Thank You!";
  const subText = "For visiting our clinic";

  const cardTitle =
    reason === "left"
      ? "You have successfully exited the queue"
      : "We hope you had a great experience with us";

  const cardSubText =
    reason === "left"
      ? "You may continue based on current clinic availability"
      : "Your health and well-being are our top priority";

  const buttonText = clinicId ? "Back to Clinic Login" : "Logout & Exit";

  const handleExit = () => {
    localStorage.removeItem("patientQueueData");

    if (clinicId) {
      navigate(`/clinic-status/${clinicId}`);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="thankyou-page">
      <div className="thankyou-icon-circle">
        <span className="thankyou-check">✓</span>
      </div>

      <h1 className="thankyou-title">{heading}</h1>
      <p className="thankyou-subtitle">{subText}</p>

      <div className="thankyou-card">
        <p className="thankyou-card-title">{cardTitle}</p>
        <p className="thankyou-card-subtext">{cardSubText}</p>
      </div>

      <button className="primary-btn thankyou-btn" onClick={handleExit}>
        {buttonText}
      </button>
    </div>
  );
}