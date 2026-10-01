import express from "express";
import { closeDB, connectDB } from "./config/db.js";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import compression from "compression";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import { cacheMiddleware, invalidateCachePattern } from "./middleware/cache.js";
import authRoutes from "./routes/authRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import trainerRoutes from "./routes/trainerRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import gymRoutes from "./routes/gymRoutes.js";

// --- Configuration Setup ---
// Fix for path resolution in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

// --- CORS FIX: Handles Dynamic Frontend Ports (Vite) ---
// Reads the allowed origin from the backend's .env file.
const FRONTEND_URL = process.env.FRONTEND_URL;

const allowedOrigins = FRONTEND_URL 
    ? [FRONTEND_URL] // 1. Use the explicit URL for production/staging
    : [
        // 2. Fallback list for specific dev ports
        "http://localhost:5173", 
        "http://localhost:5174", 
        "http://localhost:3000"
    ];

// Dynamic CORS rule for development environment (handles changing Vite ports)
if (!FRONTEND_URL && process.env.NODE_ENV !== 'production') {
    console.log("⚠️ Frontend URL not set. Falling back to dynamic localhost wildcards to handle Vite ports.");
    // Regex to match http://localhost:PORT or http://127.0.0.1:PORT (e.g., 5173, 5174, etc.)
    const localhostRegex = /^http:\/\/(localhost|127\.0\.0\.1):\d{4,5}$/;

    app.use(cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (like Postman or cURL)
            if (!origin) return callback(null, true); 
            
            // Check against explicit list OR the dynamic localhost regex
            if (allowedOrigins.includes(origin) || localhostRegex.test(origin)) {
                callback(null, true);
            } else {
                callback(new Error(`Not allowed by CORS. Origin: ${origin}`));
            }
        },
        credentials: true,
    }));
} else {
    // Stricter rule for production or if FRONTEND_URL is explicitly set
    app.use(cors({
        origin: allowedOrigins,
        credentials: true,
    }));
}


// --- Middleware ---
// Security headers
app.use(helmet());

// Response compression
app.use(compression());

app.use(express.json()); // Parses incoming JSON requests
app.use(cookieParser()); // Parses cookies

// --- Routes ---
// Auth routes
app.use("/api/auth", authRoutes);

// Resource routes
app.use("/api/members", memberRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/trainers", trainerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/gyms", gymRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ 
    message: "Server is running", 
    timestamp: new Date().toISOString(),
    redis: "removed"
  });
});

// --- Database Connection & Server Start ---
const PORT = process.env.PORT || 3000;

// Start server with async initialization
async function startServer() {
  try {
    await connectDB();
    console.log("PostgreSQL connected and schema initialized");

    // Redis support intentionally removed from project
    console.log('ℹ️ Redis support removed from the project; caching is disabled.');

    // Start server
    const server = app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

    // --- Graceful Shutdown ---
    const gracefulShutdown = async () => {
      console.log('\n⏹️  Shutting down gracefully...');
      
        server.close(async () => {
        console.log('Server closed');
        await closeDB();
        process.exit(0);
      });
      
      // Force shutdown after 10 seconds
      setTimeout(() => {
        console.error('❌ Forced shutdown');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();