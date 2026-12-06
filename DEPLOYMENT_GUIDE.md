# Production Deployment Guide — SiteMeasure AI (Aivanta Technologies)

This guide outlines the complete architecture and configuration steps for deploying SiteMeasure AI in a production environment with a decoupled frontend (Vercel / Render Static) and Express backend (Render Web Service).

---

## 1. Architecture Overview
- **Frontend:** React + Vite + TypeScript (Static SPA bundle). Hosted on Vercel or Render.
- **Backend:** Node.js + Express + TypeScript + Google Gemini API SDK. Hosted as a Web Service on Render or Google Cloud Run.
- **Database & Auth:** Firebase Authentication (Client & Admin SDK), Firestore / Supabase data store with Row Level Security (RLS).

---

## 2. Express Backend Setup (Render Web Service)
1. **Repository Link:** Connect your GitHub repository (`diku1968/Meserment-AI`).
2. **Environment:** `Node`
3. **Build Command:** `npm install && npm run build`
4. **Start Command:** `npm run start` (or `node server.ts` via tsx)
5. **Required Environment Variables:**
   - `PORT`: `3000` (or Render assigned port)
   - `NODE_ENV`: `production`
   - `GEMINI_API_KEY`: Your production Gemini API key from Google AI Studio.
   - `CORS_ALLOWED_ORIGIN`: Exact production frontend URL (e.g., `https://sitemeasure-ai.vercel.app`).

---

## 3. Frontend Hosting Setup (Vercel / Render Static)
1. **Framework Preset:** `Vite`
2. **Build Command:** `npm run build`
3. **Output Directory:** `dist`
4. **Required Environment Variables:**
   - `VITE_API_BASE_URL`: The public URL of your deployed Express backend (e.g., `https://sitemeasure-backend.onrender.com`).

---

## 4. Firebase & Supabase Production Configuration
- **Firebase:** Ensure production authorized domains in the Firebase Console include your Vercel/Render frontend domain.
- **Supabase:** Keep RLS policies active. Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend environment variables.

---

## 5. Build and Start Commands Summary
- **Frontend Build:** `npm run build`
- **Backend Build & Start:** `npm run build && npm run start`

---

## 6. Verification Steps
1. Verify backend health check endpoint: `GET https://your-backend-url.onrender.com/api/health` -> returns `{ status: 'ok', hasApiKey: true }`.
2. Access frontend URL, register/sign in with Firebase Auth, submit UPI payment, and verify admin approval workflow.
