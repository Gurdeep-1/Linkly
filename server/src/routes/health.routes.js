
import express from "express";
import { getHealth } from "../controllers/health.controller.js";

const router = express.Router();

// Health Check Route
router.get("/health", getHealth);

export default router;
