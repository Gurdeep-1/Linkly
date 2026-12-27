
import express from "express";

import { verifyAdmin } from "../middleware/verifyAdmin.js";

import {
    getReports,
    dismissReport,
    takeDownUrl,
} from "../controllers/admin.controller.js";

const router = express.Router();

// All routes in this file require admin authentication.
router.use(verifyAdmin);

router.get("/reports", getReports);

router.patch("/reports/:id/dismiss", dismissReport);

router.patch("/reports/:id/takedown", takeDownUrl);

export default router;
