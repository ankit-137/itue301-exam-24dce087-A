# AWDF Minor Project

A full-stack web application built with React, Express.js, Node.js, and MongoDB.

## Technology Stack

- **Frontend:** React (Vite)
- **Backend:** Express.js with Node.js
- **Database:** MongoDB with Mongoose

## Project Structure

```
.
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18 or higher recommended)
- npm
- MongoDB (local installation or MongoDB Atlas)

## MongoDB Setup

1. Install MongoDB Community Server locally or create a free cluster on MongoDB Atlas.
2. Copy `.env.example` to `.env` in the root or `backend/` directory:
   ```bash
   cp .env.example backend/.env
   ```
3. Update `MONGO_URI` in `.env` with your MongoDB connection string (for example: `mongodb://localhost:27017/awdf_minor_project`).
4. Set a secure value for `JWT_SECRET` in `.env`.

## Backend Setup & Run

```bash
cd backend
npm install
```

Start the backend server:
```bash
npm start
# or
node server.js
```

The backend runs on `http://localhost:5000` by default (configured via `PORT` in `.env`).
Health check endpoint: `GET /api/health`

### Seed Sample Doctors

Run the idempotent seed script inside `backend/` to insert 3 sample doctors (safe to run multiple times without creating duplicates):
```bash
cd backend
npm run seed
```

### Appointment Business Rules (Task 4)

- **Server-Side Fee Calculation:** Appointment fees are always computed on the backend from the doctor's `consultationFee` (`in-person` = 100%, `video` = `Math.round(consultationFee * 0.8)`). Client-supplied fees are ignored so users cannot tamper with pricing.
- **Midnight UTC Date Normalization:** All appointment dates are normalized to `00:00:00.000Z` via `normalizeToMidnightUTC()` before querying or saving, preventing local timezone offsets or time-of-day differences from missing duplicate slot clashes on the same calendar day.
- **Duplicate Slot Prevention:** Both a query check (`status: { $ne: 'cancelled' }`) and a partial unique index (`unique_active_doctor_slot` on `{ doctorId, date, timeSlot }` excluding `cancelled`) prevent concurrent double-bookings while allowing cancelled slots to be rebooked.
- **Forward-Only Status Workflow:** `booked` → `checked-in` → `in-consultation` → `completed` (cancellation allowed only while `booked`).
- **Mongoose Collections & Indexes:** Explicit collection names `User`, `Doctor`, and `Appointment`, with compound indexes `{ doctorId: 1, date: 1, timeSlot: 1 }` and `{ patientId: 1, date: -1 }`.

### Richardson Maturity Model Level

This API implements **Richardson Maturity Model Level 2**. It uses distinct resource URIs (`/api/v1/auth`, `/api/v1/doctors`, `/api/v1/appointments`), standard HTTP verbs (`GET`, `POST`, `PATCH`), and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without HATEOAS hypermedia links (which would be required for Level 3).

## Frontend Setup & Run

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env` and set the backend API base URL:
```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend development server:
```bash
npm run dev
```

The frontend runs on `http://localhost:5173` by default.

## Lazy-Loading Performance Evidence (`DoctorPanel`)

`DoctorPanel` (`/doctor`) is lazily loaded using `React.lazy` and `Suspense` so its chunk is only downloaded when the route is visited.

| Build | Loading method | Main JavaScript bundle size |
| --- | --- | --- |
| Before lazy loading | Eager static import (`import DoctorPanel`) | `190.94 kB` (gzip: `62.22 kB`, 48 modules) |
| After lazy loading | `React.lazy` + `Suspense` | `191.94 kB` (gzip: `62.68 kB`, 49 modules) + separate `DoctorPanel` chunk (`0.26 kB`, gzip: `0.22 kB`) |

> Note: With the current minimal `DoctorPanel` placeholder, Vite's dynamic chunk-loader helper adds ~1 kB to the main bundle while isolating `DoctorPanel` into its own `dist/assets/DoctorPanel-*.js` chunk so future doctor workflow code does not bloat the initial bundle.

### Pending Manual Screenshots
- `docs/evidence/doctor-panel-build.png`: Capture screenshot of `npm run build` terminal output showing the separate `DoctorPanel` chunk.
- `docs/evidence/doctor-panel-network.png`: Capture Chrome DevTools Network tab (Slow 3G throttling) showing `DoctorPanel` chunk only downloads when opening `/doctor`.
