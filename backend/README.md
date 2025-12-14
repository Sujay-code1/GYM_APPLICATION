# Backend — Setup & Redis Notes

This document explains how to run the backend locally.

## What this repo expects
- Node.js >= 18
- npm
- MongoDB (Atlas or local)
Note: Redis support has been removed from this project.

## Environment
Copy `backend/.env.example` to `backend/.env` and fill values.
Important variables:
- `MONGO_URI` — MongoDB connection string
- `FRONTEND_URL` — frontend origin for CORS

## Install dependencies
```bash
cd backend
npm install
```

docker run -d -p 6379:6379 redis:7-alpine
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
- Use a managed Redis (AWS ElastiCache, Redis Cloud) for high availability.
- Keep `REDIS_DISABLED` false in production.
Use secure secrets management in production for DB credentials.

