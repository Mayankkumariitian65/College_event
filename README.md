# College Event Management

A React/Vite frontend and Express/MongoDB API for campus event discovery, registration, and organizer event management.

## Requirements

- Node.js 18 or newer
- MongoDB running locally, or a MongoDB connection string

## Start the backend

```powershell
cd backend
npm install
npm run dev
```

Set `MONGO_URI` and a private `JWT_SECRET` in `backend/.env` before running in a shared or production environment.

## Start the frontend

In another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). New accounts have the `student` role; event creation is restricted to users with the `organizer` or `admin` role.
