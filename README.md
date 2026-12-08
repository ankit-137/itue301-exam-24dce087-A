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

## Frontend Setup & Run

```bash
cd frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```

The frontend runs on `http://localhost:5173` by default.
