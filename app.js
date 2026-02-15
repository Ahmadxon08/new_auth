import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import authRoutes from "./auth/auth.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

// --------------------
// GLOBAL MIDDLEWARES
// --------------------

// Security headers
app.use(helmet());

// JSON body parser
app.use(express.json({ limit: "10kb" }));

// URL encoded parser
app.use(express.urlencoded({ extended: true }));

// Cookie parser
app.use(cookieParser());

// CORS — production va local uchun
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);

// Rate limiting — brute force himoyasi
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100, // IP ga 100 so'rov
  message: "Too many requests from this IP, please try again later",
});
app.use(limiter);

// --------------------
// ROUTES
// --------------------
app.use("/api/auth", authRoutes);

// --------------------
// HEALTH CHECK
// --------------------
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// --------------------
// ERROR HANDLER
// --------------------
app.use(errorHandler);

export default app;
