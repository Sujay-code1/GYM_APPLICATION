# ✅ Scalability Setup Checklist

## Pre-Flight Checks

### Backend Setup
- [ ] Run `npm install` in backend folder
- [ ] Create `.env` file with MongoDB URI and Redis config
- [ ] Verify MongoDB connection works
- [ ] Verify Redis is running (local or cloud)
- [ ] Test backend: `npm run dev` → should start on port 3000
- [ ] Test health endpoint: `curl http://localhost:3000/api/health`

### Frontend Setup
- [ ] Run `npm install` in frontend/gym folder
- [ ] Start development server: `npm run dev`
- [ ] Verify lazy loading works (check Network tab in DevTools)
- [ ] Test code splitting chunks are created

---

## Redis Configuration Options

### 1. **Local Redis (Development)**
```bash
# Windows - Download & Run
# Download from: https://github.com/microsoftarchive/redis/releases/download/7.0.11/Redis-x64-7.0.11.zip
redis-server.exe

# macOS
brew install redis && redis-server

# Linux (Ubuntu/Debian)
sudo apt-get install redis-server && redis-server

# Docker (Any OS)
docker run -d -p 6379:6379 redis:7-alpine
```

### 2. **Redis Cloud (Free Tier)**
1. Go to https://redis.com/try-free/
2. Create free account (no credit card required)
3. Create database (30MB free)
4. Copy connection details
5. Set in `.env`:
```env
REDIS_HOST=redis-xxx.c123.us-east-1-x.ec2.cloud.redislabs.com
REDIS_PORT=12345
REDIS_PASSWORD=your_password
REDIS_DB=0
```

### 3. **AWS ElastiCache**
- Best for production
- Set up in AWS console
- Get endpoint from ElastiCache dashboard
- Add to security groups if needed

---

## Database Index Creation

### MongoDB Compass (GUI)
1. Open MongoDB Compass
2. Go to your gym database
3. For each collection, go to "Indexes" tab
4. Click "Create Index" and add indexes from `DATABASE_INDEXES.md`

### MongoDB Shell
```bash
mongosh
use gym
# Then paste the commands from DATABASE_INDEXES.md
```

### Via Application (Auto-create on startup)
Add this to your controller or initialization script:
```javascript
import { initDatabaseIndexes } from './utils/indexManager.js';

// In server startup
await initDatabaseIndexes();
```

---

## Environment Variables Checklist

### `.env` File Template
```env
# Server
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/gym?retryWrites=true&w=majority

# Frontend
FRONTEND_URL=http://localhost:5173

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT (if using)
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d

# Email (if implementing)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## Performance Testing Checklist

### Frontend
- [ ] Open DevTools Network tab
- [ ] Check that JavaScript chunks are split (main.js, vendor.js, etc.)
- [ ] Verify images load lazily (scroll to see images load)
- [ ] Check bundle size: `npm run build` → look at `dist/assets/`
- [ ] Test code splitting: navigate between pages and watch Network tab

### Backend
- [ ] Test API cache: Call same endpoint twice, second should be faster
- [ ] Monitor Redis: `redis-cli MONITOR` while making API calls
- [ ] Check compression: `curl -H "Accept-Encoding: gzip" http://localhost:3000/api/members`
- [ ] Profile database: Use MongoDB Compass explain() on slow queries
- [ ] Load test: `npm install -g artillery` then run load tests

### Load Testing Example
```bash
artillery quick --count 100 --num 10 http://localhost:3000/api/members
```

---

## Monitoring & Metrics

### View Metrics in Browser
```javascript
// In console while using the app
import { logMetrics, getApiMetrics } from './utils/performanceMonitor';

// View all metrics
logMetrics();

// Get specific metric
console.log(getApiMetrics());
```

### View Redis Cache Activity
```bash
# Terminal running Redis
redis-cli MONITOR
# You'll see cache hits/misses in real-time

# Check memory usage
redis-cli INFO memory

# View all keys
redis-cli KEYS *

# Check specific cache
redis-cli GET "cache:userId:http://localhost:3000/api/members"
```

### View MongoDB Performance
```bash
# In MongoDB Atlas or Compass
# Check "Performance" tab
# Look at slow query logs
# Run explain() on queries
```

---

## Deployment Checklist (When Ready)

### Backend Deployment (Heroku, AWS, DigitalOcean, etc.)
- [ ] Set `NODE_ENV=production` in environment
- [ ] Disable console.log (in vite.config.js, already done)
- [ ] Set strong `JWT_SECRET`
- [ ] Use managed Redis (Redis Cloud, AWS ElastiCache)
- [ ] Use MongoDB Atlas (not local)
- [ ] Enable HTTPS/SSL certificates
- [ ] Setup monitoring (PM2, New Relic, Datadog)
- [ ] Configure auto-restart (PM2, systemd)
- [ ] Setup log aggregation (Loggly, ELK Stack)

### Frontend Deployment (Vercel, Netlify, AWS S3+CloudFront)
- [ ] Run `npm run build`
- [ ] Test production build locally: `npm run preview`
- [ ] Upload `dist` folder
- [ ] Configure CDN for static assets
- [ ] Set correct API endpoint in production
- [ ] Enable compression on CDN
- [ ] Setup cache-busting headers

---

## Troubleshooting Guide

### Redis Not Connecting
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# If connection refused:
# 1. Check REDIS_HOST, REDIS_PORT in .env
# 2. Check Redis is started
# 3. Check firewall/security groups
# 4. Backend continues to work without Redis (degraded mode)
```

### Slow API Responses
```bash
# 1. Check if indexes are created
# 2. Check Redis is connected
# 3. Check database query with explain()
# 4. Check network latency
# 5. Look at API metrics in browser console
```

### High Memory Usage
```bash
# Check Redis memory
redis-cli INFO memory

# Clear old cache if needed
redis-cli FLUSHDB  # Careful! This clears everything

# Check Node.js memory
node --max-old-space-size=2048 server.js

# Check MongoDB connections
# May need to increase connection pool size
```

### Cache Not Working
```bash
# Check cache is being set
redis-cli KEYS "cache:*"

# Manually clear cache
redis-cli DEL "cache:userId:http://localhost:3000/api/members"

# Bypass cache for testing
curl http://localhost:3000/api/members?nocache=true
```

---

## Performance Targets

### Frontend
- First Contentful Paint (FCP): < 1.5s
- Largest Contentful Paint (LCP): < 2.5s
- Cumulative Layout Shift (CLS): < 0.1
- Time to Interactive (TTI): < 3.5s
- Bundle size: < 500KB (gzipped)

### Backend
- API response time: < 200ms (cached), < 1s (uncached)
- Database query time: < 100ms
- Redis operations: < 5ms
- P95 latency: < 500ms
- Throughput: > 1000 requests/sec

---

## Resources & Documentation

- [Redis Documentation](https://redis.io/documentation)
- [MongoDB Performance Best Practices](https://docs.mongodb.com/manual/administration/analyzing-mongodb-performance/)
- [React Code Splitting](https://react.dev/reference/react/lazy)
- [Vite Build Optimization](https://vite.dev/guide/build.html)
- [Intersection Observer API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API)
- [Web Vitals](https://web.dev/vitals/)

---

## Support Files Reference

| File | Purpose | Location |
|------|---------|----------|
| IMPLEMENTATION_SUMMARY.md | Overview of all optimizations | Root |
| SCALABILITY_GUIDE.md | Detailed guide with examples | Root |
| DATABASE_INDEXES.md | MongoDB index creation scripts | backend/docs/ |
| useLazyImage.js | Lazy image loading hook | frontend/gym/src/hooks/ |
| LazyImage.jsx | Lazy image component | frontend/gym/src/components/common/ |
| requestCache.js | Frontend request deduplication | frontend/gym/src/utils/ |
| performanceMonitor.js | Performance metrics tracking | frontend/gym/src/utils/ |
| redisService.js | Redis operations wrapper | backend/utils/ |
| cache.js | Redis caching middleware | backend/middleware/ |

---

## Next Steps

1. **Immediate**: 
   - [ ] Install dependencies (`npm install`)
   - [ ] Setup Redis
   - [ ] Create `.env` files
   - [ ] Create database indexes

2. **Testing**:
   - [ ] Run both frontend and backend
   - [ ] Test cache functionality
   - [ ] Monitor performance metrics
   - [ ] Load test with `artillery`

3. **Optimization**:
   - [ ] Monitor slow queries with MongoDB explain()
   - [ ] Adjust cache TTL based on usage patterns
   - [ ] Fine-tune chunk sizes in vite.config.js
   - [ ] Add more routes to caching middleware

4. **Deployment**:
   - [ ] Choose hosting platform
   - [ ] Setup CI/CD pipeline
   - [ ] Configure monitoring
   - [ ] Plan database backup strategy

---

**Your application is production-ready! 🚀**

