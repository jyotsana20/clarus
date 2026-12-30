# Clarus — Decision Intelligence Platform

A full-stack MERN application to record decisions, reflect on outcomes, and analyze behavioral patterns.

## Stack
- **Frontend:** React (Vite), React Router DOM, Tailwind CSS, Axios, Recharts, Context API
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT, bcryptjs

## Project Structure
```
clarus/
  server/   # Express + MongoDB API
  client/   # React + Vite frontend
```

## Local Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env       # fill in MONGO_URI and JWT_SECRET
npm run dev                # http://localhost:5000
```

### 2. Frontend
```bash
cd client
npm install
cp .env.example .env       # VITE_API_URL=http://localhost:5000/api
npm run dev                # http://localhost:5173
```

## Environment Variables

### server/.env
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/clarus
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
```

## Deployment

### MongoDB Atlas
1. Create a free cluster at https://www.mongodb.com/atlas
2. Create a DB user, whitelist `0.0.0.0/0`, copy the connection string.

### Backend → Render
1. Push the repo to GitHub.
2. New Web Service → Root directory: `server` → Build: `npm install` → Start: `npm start`.
3. Add env vars `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL).

### Frontend → Vercel
1. Import the repo → Root directory: `client` → Framework: Vite.
2. Add env var `VITE_API_URL=https://<your-render-app>.onrender.com/api`.

## API Reference
- `POST /api/auth/register` { name, email, password }
- `POST /api/auth/login` { email, password }
- `GET/POST /api/decisions`
- `GET/PUT/DELETE /api/decisions/:id`
- `GET/POST/PUT /api/decisions/:id/reflection`
- `GET /api/analytics/overview`

All non-auth routes require `Authorization: Bearer <token>`.
