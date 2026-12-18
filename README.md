# Eco-Friendly Crop Residue Management (Decomposer Method)

Full-stack web application built with React.js, Tailwind CSS, Node.js, Express.js, MongoDB, Mongoose, JWT authentication, and 3-language internationalization (`English`, `తెలుగు`, `हिन्दी`).

## Folder Structure

- `backend/` – Express REST API, Mongoose schemas (`Users`, `Farmers`, `FarmingRecords`, `DecomposerUsage`, `Feedback`, `Admins`, `ContactMessage`, `AwarenessContent`), JWT & bcrypt auth, and seed script.
- `frontend/` – React + Vite + Tailwind CSS + Lucide Icons + Recharts + jsPDF + i18next portal with all 17 pages.

## Prerequisites

- Node.js v18+
- MongoDB Community Server (running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI)

## Environment Variables

1. Backend (`backend/.env`, copied from `backend/.env.example`):
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/eco_crop_residue_db
   JWT_SECRET=replace_with_a_strong_random_secret_key
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:5173
   ADMIN_EMAIL=admin@ecoresidue.gov.in
   ADMIN_PASSWORD=Admin@123
   ```
2. Frontend (`frontend/.env`, copied from `frontend/.env.example`):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

## Installation & Database Setup

```powershell
# 1. Install backend dependencies
cd backend
npm install

# 2. Install frontend dependencies
cd ../frontend
npm install

# 3. Optional: seed sample farmers, records, and default admin
cd ../backend
npm run seed
```

> Note: On startup, the backend automatically ensures the default administrator account (`ADMIN_EMAIL` / `ADMIN_PASSWORD`) and initial DTI awareness content exist in MongoDB.

## Running Locally

```powershell
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.
