
import express from "express";
import { submitAbuseReport } from "../controllers/report.controller.js";
import { reportLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post("/", reportLimiter, submitAbuseReport);

export default router;
