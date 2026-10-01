# Backend — Setup & Redis Notes

This document explains how to run the TypeScript backend locally.

## What this repo expects
- Node.js >= 18
- npm
- PostgreSQL 14 or newer
Note: Redis support has been removed from this project.

## Environment
Copy `backend/.env.example` to `backend/.env` and fill values.
Important variables:
- `DATABASE_URL` — PostgreSQL connection string
- `JWT_SECRET` and `OTP_HASH_SECRET` — independent random secrets
- SMTP settings — email verification and password reset OTP delivery
- Twilio settings — mobile verification and password reset OTP delivery
- `FRONTEND_URL` — frontend origin for CORS

## Authentication
Registration requires a mobile number in international E.164 format and sends separate six-digit codes to email and SMS. Both codes must be verified before login is enabled. Codes expire after 10 minutes, are stored as keyed hashes, allow at most five attempts, and can be resent once per minute per channel. Password reset requires both verified channels and revokes existing refresh tokens after a successful reset. Configure SMTP and Twilio credentials before using these flows; OTP values are never returned by the API.

## Install dependencies
```bash
cd backend
npm install
```

## Running the server
Start the backend locally after installing dependencies.

```bash
cd backend
npm install
npm run dev
```

Check health:

```bash
curl http://localhost:3000/api/health
```

## Caching
This project no longer includes Redis-based caching. Cache middleware is a no-op and the app falls back to database queries.

## Caching & Routes
Previously there was Redis caching; that has been removed.

## Troubleshooting
- If the server fails with `ERR_MODULE_NOT_FOUND` for dependencies, run `npm install` in `backend`.
If the server fails with `ERR_MODULE_NOT_FOUND` for dependencies, run `npm install` in `backend`.
- Check logs printed to console for connection errors.

## Production suggestions
Use HTTPS, secure secrets management, a managed PostgreSQL service, and `COOKIE_SECURE=true` in production.

