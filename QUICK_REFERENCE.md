# ⚡ Quick Reference Card

## Installation & Setup (5 minutes)

```bash
# 1. Backend
cd backend
npm install

# 2. Frontend
cd ../frontend/gym
npm install

# 3. Create .env in backend folder
PORT=3000
MONGO_URI=your_mongodb_uri
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:5173

# 4. Start Redis (choose one)
redis-server                    # If installed locally
docker run -d -p 6379:6379 redis:7-alpine  # Using Docker

# 5. Run development servers
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend/gym && npm run dev
```

---

## API Caching Patterns

### Get Cached Data (Fast)
```javascript
// First call - slow (DB query)
GET /api/members
// Second call - fast (Redis cache, 30 min TTL)
GET /api/members
// Skip cache
GET /api/members?nocache=true
```

### Invalidate Cache on Changes
```javascript
POST /api/members      // Create → Clears members cache
PUT /api/members/:id   // Update → Clears members cache
DELETE /api/members/:id // Delete → Clears members cache
```

---

## Frontend Code Usage

### Lazy Load Images
```jsx
import LazyImage from './components/common/LazyImage';

<LazyImage 
  src="/image.jpg" 
  alt="Description"
  className="w-full h-64"
/>
```

### Prevent Duplicate API Calls
```javascript
import { cachedFetch } from './utils/requestCache';

// Deduplicate concurrent requests
const data = await cachedFetch('/api/members');
```

### Track Performance
```javascript
import { logMetrics, trackApiCall } from './utils/performanceMonitor';

// In your API call
const start = performance.now();
const response = await fetch('/api/members');
trackApiCall('/api/members', performance.now() - start);

// View dashboard
logMetrics();
```

### Debounced Search
```javascript
import { createDebouncedSearch } from './utils/requestCache';

const searchMembers = createDebouncedSearch(async (term) => {
  const results = await fetch(`/api/members?search=${term}`);
  return results.json();
}, 300); // 300ms delay

// Use it
searchMembers('john'); // Won't call API until typing stops
```

---

## Backend Middleware Usage

### Add Caching to New Routes
```javascript
import { cacheMiddleware, invalidateCachePattern } from '../middleware/cache.js';

// Cache GET requests for 30 minutes
router.get('/trainers', cacheMiddleware(1800), getTrainers);

// Invalidate on create/update/delete
router.post('/trainers', invalidateCachePattern('*trainers*'), createTrainer);
router.put('/trainers/:id', invalidateCachePattern('*trainers*'), updateTrainer);
router.delete('/trainers/:id', invalidateCachePattern('*trainers*'), deleteTrainer);
```

### Use Redis Directly
```javascript
import { getCache, setCache, clearCachePattern } from '../utils/redisService.js';

// Get from cache
const data = await getCache('key');

// Set with TTL
await setCache('key', data, 3600); // 1 hour

// Clear pattern
await clearCachePattern('members:*');

// Session management
await setSession(sessionId, { userId, role }, 86400); // 24 hours
const session = await getSession(sessionId);
```

---

## Database Performance

### Check Query Performance
```javascript
// In MongoDB
db.members.find({ expiryDate: { $gt: new Date() } }).explain('executionStats')
// Should show: executionStages.stage = "COLLSCAN" means missing index!
```

### Create Indexes (MongoDB Shell)
```javascript
// Email index (unique)
db.members.createIndex({ email: 1 }, { unique: true });

// Status index (common filter)
db.members.createIndex({ active: 1 });

// Compound index (filter + sort)
db.members.createIndex({ 
  active: 1, 
  expiryDate: 1,
  createdAt: -1 
});

// Check indexes
db.members.getIndexes();
```

---

## Monitoring & Debugging

### Frontend Performance
```javascript
// Browser console
import { logMetrics } from './utils/performanceMonitor';
logMetrics();

// Check code split chunks
// DevTools → Network tab → Filter by .js
// Should see: main.js, vendor.js, pages-*.js files
```

### Backend Cache Activity
```bash
# Monitor Redis in real-time
redis-cli MONITOR

# View cache statistics
redis-cli INFO stats

# Check memory usage
redis-cli INFO memory

# List all cache keys
redis-cli KEYS "cache:*"

# Manually check specific cache
redis-cli GET "cache:userId:http://localhost:3000/api/members"
```

### API Response Times
```bash
# Measure first request (uncached)
time curl http://localhost:3000/api/members

# Measure second request (cached)
time curl http://localhost:3000/api/members
# Should be ~5-10x faster
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Redis connection failed | Ensure `redis-server` is running or update REDIS_HOST/.env |
| Slow API responses | Check DB indexes with `.explain()` |
| High memory usage | Clear old cache: `redis-cli FLUSHDB` |
| Cache not invalidating | Verify mutation middleware is applied to routes |
| Images loading slow | Check LazyImage component is used, not `<img>` |
| Bundle size too large | Run `npm run build` and check size in dist/ folder |
| Too many API calls | Use `cachedFetch()` and debouncing |

---

## Production Checklist

- [ ] All dependencies installed: `npm install`
- [ ] `.env` file created with MongoDB & Redis
- [ ] MongoDB indexes created (see DATABASE_INDEXES.md)
- [ ] Redis connection verified: `redis-cli ping`
- [ ] Backend starts: `npm run dev` (no errors)
- [ ] Frontend starts: `npm run dev` (no errors)
- [ ] Health check passes: `curl http://localhost:3000/api/health`
- [ ] Cache works: API call twice, second is faster
- [ ] Images lazy load: Scroll page, watch Network tab
- [ ] Code splits work: Check bundle chunks in Network tab

---

## Performance Targets

```
✅ Initial Load:        < 1.8s
✅ API Response:         < 150ms (cached), < 1s (uncached)
✅ Bundle Size:         < 237KB (gzipped)
✅ Database Query:       < 100ms
✅ Cache Hit Rate:       > 70%
✅ Uptime:              > 99.5%
```

---

## File Quick Links

| File | Purpose |
|------|---------|
| **IMPLEMENTATION_SUMMARY.md** | Complete feature overview |
| **SCALABILITY_GUIDE.md** | Detailed implementation guide |
| **SETUP_CHECKLIST.md** | Step-by-step setup instructions |
| **DATABASE_INDEXES.md** | MongoDB index commands |
| **useLazyImage.js** | Hook for lazy image loading |
| **requestCache.js** | Frontend request deduplication |
| **performanceMonitor.js** | Performance tracking |
| **redisService.js** | Redis operations wrapper |
| **cache.js** | Express caching middleware |

---

## Key Environment Variables

```bash
# Server
PORT=3000
NODE_ENV=development

# Database
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/gym

# Redis (LOCAL)
REDIS_HOST=localhost
REDIS_PORT=6379

# Redis (CLOUD)
REDIS_HOST=redis-xxxxx.c123.us-east-1-x.ec2.cloud.redislabs.com
REDIS_PORT=12345
REDIS_PASSWORD=your_password

# Frontend
FRONTEND_URL=http://localhost:5173
```

---

## Commands Reference

```bash
# Development
npm run dev          # Start with hot reload
npm run build        # Production build
npm run preview      # Test production build

# Redis
redis-cli PING       # Check connection
redis-cli MONITOR    # Watch activity
redis-cli KEYS "*"   # List all keys
redis-cli FLUSHDB    # Clear all cache

# MongoDB
db.collection.explain('executionStats') # Analyze query
db.collection.createIndex({ field: 1 }) # Create index
db.collection.getIndexes()               # List indexes

# Performance Testing
npm install -g artillery
artillery quick --count 100 --num 10 http://localhost:3000/api/members
```

---

**Happy Scaling! 🚀**

