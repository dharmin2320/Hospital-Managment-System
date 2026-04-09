
````markdown
# Prescripto Frontend  
**Smart Hospital Management & Online Appointment Booking System**

This is the **Frontend Panel** of the Prescripto system, designed for **Users** and **Doctors**.  
It provides a modern, responsive interface for appointment booking, doctor management, and patient interaction.

---

## **Features**

### **User Panel**
- Browse and search doctors by specialty.  
- Book appointments with preferred time slots.  
- Make payments using **Razorpay** or **Stripe**.  
- View past and upcoming appointments.  

### **Doctor Panel**
- View and manage scheduled appointments.  
- Set available time slots for patient booking.  
- Track appointment status and patient details.  

### **Common Features**
- Responsive design for desktop and mobile.  
- Authentication using JWT tokens.  
- Integration with backend APIs for real-time data.  
- Clean and user-friendly interface.  

---

## **Technologies / Stack**

- React.js  
- Redux / Context API (State Management)  
- Axios (API calls)  
- React Router (Routing)  
- Tailwind CSS / Bootstrap (Styling)  

---

## **Installation Steps**

1. Clone the repository:

```bash
git clone https://github.com/sharmasatyam121104-devloper/hospital-mangement-frontend.git
cd hospital-mangement-frontend
````

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file in the root directory and add the backend API URL:

```env
REACT_APP_API_URL=http://localhost:5000
```

4. Start the frontend server:

```bash
npm start
```

The frontend will run on `http://localhost:3000`.

---

## **API Endpoints**

*(All frontend API requests interact with the backend server)*

* **User Authentication:**
  `/api/users/register` – User signup
  `/api/users/login` – User login

* **Doctor Information:**
  `/api/doctors` – List all doctors

* **Appointments:**
  `/api/appointments` – Book, view, and manage appointments

* **Payments:**
  `/api/payments` – Make payments via Razorpay or Stripe

> **Note:** Make sure the **backend server** is running for full functionality.

---

## **Contributors / Author**

* Satyam Sharma
