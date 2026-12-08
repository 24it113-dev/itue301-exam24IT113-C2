# MediSlot — Clinic Appointment Booking System

**Examination:** ITUE301: Advanced Web Development Frameworks (Open-Book Practical Examination)  
**Set:** SET B — MediSlot Clinic Appointment Booking System  
**Roll Number:** 24IT113  

---

## 1. Project Description

MediSlot is a full-stack clinic appointment booking web platform built with React (Vite), Express.js, and MongoDB (Mongoose). It replaces manual phone/register booking with:
- Patient registration and JWT-based authentication
- Doctor listing with in-memory caching (`node-cache`, 60s TTL) and cache invalidation on availability updates
- Slot-clash prevention, server-side fee calculation (20% discount for video visits), and appointment cancellation
- Asynchronous SMS reminder simulation using a custom Node.js `EventEmitter` without blocking the HTTP `201` response
- Lazy-loaded Doctor Panel (`React.lazy` + `Suspense`) with role-based route protection

---

## 2. Technologies Used

- **Frontend:** React.js (Vite), React Router DOM, Axios, HTML5, CSS3
- **Backend:** Node.js, Express.js, JSON Web Token (`jsonwebtoken`), `bcrypt`, `node-cache`, Node.js `events`, `dotenv`, `cors`
- **Database:** MongoDB with Mongoose ODM

---

## 3. Folder Structure

```text
itue301-exam24IT113-C2/
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   └── doctorController.js
│   ├── events/
│   │   └── appointmentEvents.js
│   ├── listeners/
│   │   └── reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

- Node.js (v18+ recommended; tested on v24.15.0)
- npm (tested on v11.12.1)
- MongoDB (Local MongoDB Community Server or MongoDB Atlas)

---

## 5. MongoDB Setup & Environment Configuration

1. Start MongoDB locally (or create a MongoDB Atlas cluster and copy its connection string).
2. Create a `.env` file inside `backend/` using `.env.example` as a template:
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/medislot_db
   JWT_SECRET=replace_with_a_secure_secret
   PORT=5000
   ```
3. Create a `.env` file inside `frontend/` using `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

---

## 6. Installation & Startup Instructions

### Backend
```bash
cd backend
npm install
npm run seed
npm start
```
*(Or start directly with `node server.js`)*

The seed script inserts 4 doctors (1 with `isAvailable: false`) and a doctor user account (`doctor@medislot.com` / `Doctor@123`).

### Frontend
```bash
cd frontend
npm install
npm run dev
```

To build the production bundle:
```bash
cd frontend
npm run build
```

---

## 7. API Documentation

Base URL: `/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register a patient (`role` always forced to `patient`, password hashed with `bcrypt`) |
| POST | `/api/v1/auth/login` | Public | Verify password and issue JWT (`{ id, role }`, expiry `1h`) |
| GET | `/api/v1/doctors` | Public | List all doctors with fees (cached 60s with `node-cache`, returns `X-Cache: HIT/MISS`) |
| PATCH | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate `doctors:all` cache |
| POST | `/api/v1/appointments` | Patient | Book appointment (validates slot, prevents double-booking, computes fee server-side, emits reminder event) |
| GET | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments sorted newest first with populated doctor name & specialization |
| PATCH | `/api/v1/appointments/:id/cancel` | Owner only | Cancel own `booked` appointment (`403` if not owner, `400` if not `booked`) |
| PATCH | `/api/v1/appointments/:id/status` | Doctor | Move appointment status forward (`booked` -> `checked-in` -> `in-consultation` -> `completed`) |

### Richardson Maturity Model
This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model because it exposes distinct resource URIs (`/doctors`, `/appointments`) and uses proper HTTP methods (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## 8. Database Collection Details

- **User:** `name` (String, required), `email` (String, required, unique, lowercase), `password` (String, required, `select: false`), `phone` (String, 10-digit regex), `role` (`patient | doctor | admin`, default `patient`), `timestamps: true`.
- **Doctor:** `name` (String, required), `specialization` (String, required), `consultationFee` (Number, required, min 100, max 5000), `isAvailable` (Boolean, default `true`), `timestamps: true`.
- **Appointment:** `appointmentNo` (String, required, unique), `patientId` (ObjectId ref `User`, required), `doctorId` (ObjectId ref `Doctor`, required), `date` (Date, required, stored at midnight UTC), `timeSlot` (enum of 8 slots `09:00`–`12:30`), `visitType` (`in-person | video`, default `in-person`), `fee` (Number, min 0), `status` (`booked | checked-in | in-consultation | completed | cancelled`, default `booked`), `timestamps: true`.
  - Compound indexes: `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.

---

## 9. Measurement Tables & Analysis

### Task 2: Lazy Loading Bundle Size Comparison (`npm run build`)

| Build Configuration | Main JS Bundle | Separate `DoctorPanel` Chunk |
|---|---|---|
| Before lazy loading (static import) | `221.17 kB` (gzip: `74.06 kB`) | None |
| After lazy loading (`React.lazy` + `Suspense`) | `222.02 kB` (gzip: `74.52 kB`) | `DoctorPanel-Bo88NbpT.js` (`0.42 kB`, gzip: `0.31 kB`) |

### Task 5(b): Cache Response-Time Evidence (`GET /api/v1/doctors`)

> Run `GET /api/v1/doctors` in Postman (after `PATCH /api/v1/doctors/:id` or server restart for MISS, and consecutive requests for HIT) and record the observed times below:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
|---|---|---|
| 1 | _Pending live DB test_ | _Pending live DB test_ |
| 2 | _Pending live DB test_ | _Pending live DB test_ |
| 3 | _Pending live DB test_ | _Pending live DB test_ |
| **Average** | _Pending_ | _Pending_ |

### Task 5(d): Scaling Analysis (3 Instances Behind a Load Balancer)

With 3 backend instances behind a load balancer, in-memory `node-cache` becomes inconsistent across instances (invalidating on Instance A leaves stale data on Instances B and C), in-process `EventEmitter` only runs listeners on the instance that handled the request (losing events if that instance restarts), and the read-then-write slot-clash check suffers a race condition when two patients book the same slot on different instances simultaneously. To maintain stateless service design, replace `node-cache` with a shared **Redis** cache, replace `EventEmitter` with a durable message broker/queue (e.g., **RabbitMQ** or **BullMQ/Redis**), and enforce slot uniqueness atomically in MongoDB using a **partial unique index** on `{ doctorId, date, timeSlot }` where `status: { $ne: 'cancelled' }` (or a MongoDB transaction).
