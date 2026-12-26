import healthRoutes from "./routes/health.routes.js";
import urlRoutes from "./routes/url.routes.js";
import redirectRoutes from "./routes/redirect.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

// Initialize Express
const app = express();

// Environment configuration
const PORT = process.env.PORT || 5000;
const CLIENT_URL =
    process.env.CLIENT_URL || "http://localhost:5173";

// ------------------------------------
// Middleware
// ------------------------------------

// Security headers
app.use(helmet());

// Configurable CORS
app.use(
    cors({
        origin: CLIENT_URL,
    })
);

// Parse incoming JSON requests
app.use(express.json({ limit: "10kb" }));

// ------------------------------------
// Health Check Route
// ------------------------------------

// Routes
app.use("/api", healthRoutes);
app.use("/api/urls", urlRoutes);
app.use("/", redirectRoutes);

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
    console.error("Server Error:", err);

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
});
