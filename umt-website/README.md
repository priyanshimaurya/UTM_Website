# Usha Machine Tools (UMT) — Packaging Machinery Website & CMS

Official web application for **Usha Machine Tools** (`https://www.umtpackaging.com/`), featuring an interactive machinery catalog, SEO/AI-SEO hub & FAQ architecture, quote notification API (Gmail SMTP + WhatsApp links), and a MySQL-backed Blog Admin CMS (`/admin`).

## Quick Start (After Cloning from GitHub)

1. Install dependencies (automatically creates `umt-website/.env` from `.env.example` if missing):
   ```bash
   cd umt-website
   npm install
   ```
2. Open `umt-website/.env` and update your local secrets:
   - `MYSQL_PASSWORD=` -> your local MySQL 8 password
   - `SMTP_USER=`, `SMTP_APP_PASSWORD=` (16-letter Google App Password), `OWNER_EMAIL=` -> email notification credentials
3. Run both frontend (`http://localhost:5173`) and backend (`http://localhost:5000`):
   ```bash
   npm run dev
   ```
4. Open the **Blog Admin Panel** at `http://localhost:5173/admin` (default login: `admin` / `umt@admin2026`, configurable via `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`).
