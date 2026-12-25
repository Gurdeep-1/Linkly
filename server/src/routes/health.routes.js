
import express from "express";

const router = express.Router();

// Health Check Route
router.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Linkly API is running",
    });
});

export default router;
