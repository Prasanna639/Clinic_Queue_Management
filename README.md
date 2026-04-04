# Clinic Queue Management System

A modern **web-based clinic queue management system** built using **Django, React, and SQLite**.  
This project helps clinics manage patient flow digitally through a **QR-based queue system**, reducing crowding, improving efficiency, and providing a smoother experience for both patients and clinic staff.

---

## 📌 Project Overview

The **Clinic Queue Management System** is designed to replace traditional manual waiting lines with a **smart digital queue process**.

Patients can scan a clinic QR code, enter their details, and join the queue online.  
The clinic can then monitor the queue in real time, manage patient flow, and provide a more organized consultation experience.

This project focuses on:
- Simplicity
- Real-time queue visibility
- Better patient experience
- Improved clinic workflow
- Mobile-friendly usability

---

## 🚀 Tech Stack

### Frontend
- **React**
- **Vite**
- **CSS / Modern Responsive UI**

### Backend
- **Django**
- **Django REST Framework**

### Database
- **SQLite**

---

## ✨ Features

### Clinic Side
- Clinic registration and login
- Dashboard to manage active queue
- View patient queue in order
- Move to next patient
- Open / close clinic status
- QR code generation for patient access
- Logout functionality
- Thank you / session completion UI

### Patient Side
- Scan QR code to access clinic queue
- Patient login / details entry
- Join queue digitally
- View queue position
- Mobile-friendly access
- Smooth redirection based on clinic status

---

## 🧠 Problem Statement

Traditional clinic waiting systems often involve:
- Long physical queues
- Poor patient visibility
- Manual handling by staff
- Confusion in patient order
- Inefficient workflow

This project solves these problems by providing a **digital queue platform** that is easy to use for both clinics and patients.

---

## 🎯 Objectives

- Digitize clinic queue handling
- Reduce patient waiting confusion
- Improve clinic workflow efficiency
- Provide a user-friendly interface
- Make queue access simple through QR scanning
- Support real-time queue management

---

## 🏗️ Project Structure

```bash
Clinic_Queue_Management/
│
├── backend/                 # Django backend
│   ├── manage.py
│   ├── ...
│
├── frontend/                # React frontend
│   ├── src/
│   ├── public/
│   ├── ...
│
└── README.md


⚙️ Installation & Setup
1) Clone the Repository
git clone <your-repository-link>
cd Clinic_Queue_Management
2) Backend Setup (Django)
cd backend
python -m venv venv
Activate Virtual Environment
Windows
venv\Scripts\activate
Mac/Linux
source venv/bin/activate
Install Dependencies
pip install -r requirements.txt
Run Migrations
python manage.py makemigrations
python manage.py migrate
Start Django Server
python manage.py runserver

Backend usually runs at:

http://127.0.0.1:8000/
3) Frontend Setup (React)

Open a new terminal:

cd frontend
npm install
npm run dev

Frontend usually runs at:

http://localhost:5173/
🔗 How the System Works
Clinic Flow
Clinic registers or logs in
Clinic dashboard opens
QR code is displayed
Patients scan the QR code
Joined patients appear in queue
Clinic manages queue in real time
Patient Flow
Patient scans clinic QR code
Patient enters required details
Patient joins queue
Patient waits based on queue position
Queue progresses as clinic updates it
📱 Mobile Accessibility

This project is designed to work on:

Desktop browsers
Mobile browsers
QR-based patient access on mobile devices

It can also be exposed to mobile devices using tools like:

ngrok

This allows the clinic QR code to open the app directly on a patient’s phone.

🔐 Future Improvements

Possible future enhancements:

SMS notifications
WhatsApp alerts
Token number generation
Estimated waiting time
Doctor-wise queue analytics
Cloud database deployment
Multi-clinic support
Admin panel enhancements
📚 Learning Outcomes

Through this project, concepts involved include:

Full stack web development
Frontend-backend integration
REST API communication
QR-based workflow design
Real-time queue logic
UI/UX thinking for practical systems
👩‍💻 Author

Y Roshni , Caroline Vineeta , Vedika Singh

📄 License

This project is created for academic / learning purposes and can be extended for real-world use.
