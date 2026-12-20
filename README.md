# Usha Machine Tools (UMT) — Separated Frontend & Backend

This repository separates the **React + Vite Frontend** (`frontend/`) and **Express + MySQL + Nodemailer Backend** (`backend/`) so they can run together locally or be deployed independently (e.g., **Frontend on Vercel**, **Backend on Render/Railway/VPS**, and **MySQL on Aiven.io**).

## Folder Structure
- **`frontend/`** — React 19 + Vite UI, SEO/AI-SEO hub pages, schema markup, Blog Reader, and `/admin` CMS UI (`vercel.json` included).
- **`backend/`** — Express v5 API (`/api/quote-inquiry`, `/api/blogs`, `/api/admin/*`, `/uploads`), Gmail SMTP mailer, `multer` image uploads, and MySQL (`mysql2`) integration (Aiven.io SSL + Service URI ready).

## Local Development (One Command)
1. Install root, frontend, and backend packages:
   ```bash
   npm install
   ```
   *(Automatically creates `backend/.env` from `backend/.env.example` if missing.)*
2. Configure `backend/.env` with your MySQL (`MYSQL_URL` for Aiven.io or local `MYSQL_*`) and Gmail SMTP credentials.
3. Run both servers together:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
   - Blog Admin Panel: `http://localhost:5173/admin` (`admin` / `umt@admin2026`)

## Separate Deployment
- **Frontend (Vercel):** Set Root Directory to `frontend` and add env var `VITE_API_BASE_URL=https://your-backend-domain.com`.
- **Backend (Render / Railway / VPS):** Set Root Directory to `backend`, Start Command `npm start`, and configure `MYSQL_URL` (Aiven), `SMTP_*`, `OWNER_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `CORS_ORIGIN`.
