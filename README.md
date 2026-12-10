# TypeMaster

An Interactive Typing Practice and Performance Tracking Website.

## Project Structure

- `backend/` — Express + PostgreSQL REST API, JWT httpOnly cookie auth, and schema initialization (`users`, `lessons`, `typing_sessions`)
- `frontend/` — React + Vite + Tailwind CSS client application

## Quick Start

### Backend
```bash
cd backend
npm install
# Update backend/.env with your PostgreSQL credentials (see backend/.env.example)
# Make sure PostgreSQL is installed and running at the configured DB_HOST/DB_PORT
npm run dev
```

Useful database inspection scripts (from `backend/`):
- `npm run db:show` — prints `users`, `lessons`, and `typing_sessions` tables
- `npm run users:show` — prints registered users
- `npm run users:reset` — drops and recreates database tables on next server start

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Sprint 1 API Endpoints

- `GET /api/health` — server health check
- `GET /api/about` — project metadata
- `POST /api/auth/register` — create a new user account
- `POST /api/auth/login` — log in and set JWT `httpOnly` cookie
- `POST /api/auth/logout` — clear auth cookie
- `GET /api/auth/me` — get authenticated user (protected)
- `GET /api/lessons` — list lessons (optional `?level=beginner|intermediate|advanced`, protected)
- `GET /api/lessons/:id` — get single lesson (protected)
- `POST /api/lessons` — create lesson (protected)
- `PUT /api/lessons/:id` — update lesson (protected)
- `DELETE /api/lessons/:id` — delete lesson (protected)
- `GET /api/sessions` — get current user's typing sessions and summary stats (protected)
- `POST /api/sessions` — save a typing session result (protected)

Import `backend/postman/TypeMaster_Sprint1.postman_collection.json` into Postman to test all endpoints.
