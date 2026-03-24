# Deployment Guide

This project has:
- `frontend` (React + Vite)
- `backend` (Node.js + Express + MongoDB)

## 1) Deploy backend (Render)

1. Create a new Web Service on [Render](https://render.com/).
2. Set root directory to `backend`.
3. Build command:
   - `npm install`
4. Start command:
   - `npm start`
5. Add environment variables:
   - `PORT=5000`
   - `MONGO_URI=<your-mongodb-connection-string>`
   - `JWT_SECRET=<strong-secret>`
   - `CLIENT_URL=<your-frontend-url>`
6. Deploy and copy backend URL, for example:
   - `https://your-backend.onrender.com`

## 2) Deploy frontend (Vercel)

1. Import project on [Vercel](https://vercel.com/).
2. Set root directory to `frontend`.
3. Framework preset: `Vite`.
4. Add environment variable:
   - `VITE_API_URL=https://your-backend.onrender.com/api`
5. Deploy.

## 3) CORS check

Backend CORS already uses:
- `CLIENT_URL` from backend env

Make sure `CLIENT_URL` exactly matches your Vercel frontend URL.

## 4) First data setup (optional)

If you want demo users/jobs in production:
1. Open a shell in backend environment.
2. Run:
   - `node utils/seedData.js`

Warning: this script clears old users/jobs before inserting demo data.
