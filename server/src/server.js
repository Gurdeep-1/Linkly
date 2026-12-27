
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import healthRoutes from "./routes/health.routes.js";
import urlRoutes from "./routes/url.routes.js";
import redirectRoutes from "./routes/redirect.routes.js";
import reportRoutes from "./routes/report.routes.js";
import adminRoutes from "./routes/admin.routes.js";

dotenv.config();

// Initialize Express
const app = express();

// ------------------------------------
// Environment Configuration
// ------------------------------------

const PORT = process.env.PORT || 5001;

const allowedOrigins = (
    process.env.CLIENT_URL || "http://localhost:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

// ------------------------------------
// Security Middleware
// ------------------------------------

// Security headers
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            // Reject unapproved origins without creating a server error.
            return callback(null, false);
        },
        methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
         allowedHeaders: [
              "Content-Type",
              "x-management-token",
              "x-admin-api-key",
             ],
    })
);

// Parse incoming JSON requests
app.use(express.json({ limit: "10kb" }));

// ------------------------------------
// Routes
// ------------------------------------

app.use("/api", healthRoutes);
app.use("/api/urls", urlRoutes);
app.use("/", redirectRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);

// ------------------------------------
// 404 - Route Not Found
// ------------------------------------

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

// ------------------------------------
// Centralized Error Handler
// ------------------------------------

app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    const statusCode =
        Number.isInteger(err.status) &&
        err.status >= 400 &&
        err.status <= 599
            ? err.status
            : 500;

    res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500
                ? "Internal server error"
                : err.message,
    });
});

// ------------------------------------
// Start Server
// ------------------------------------

app.listen(PORT, () => {
    console.log(`Linkly server running on port ${PORT}`);
    console.log("Allowed frontend origins:", allowedOrigins);
});
