
import express from "express";

import { createUrl } from "../controllers/url.controller.js";
import { checkAlias } from "../controllers/checkAlias.controller.js";
import { deleteUrl } from "../controllers/deleteUrl.controller.js";
import { getAnalytics } from "../controllers/analytics.controller.js";

import { verifyManagementToken } from "../middleware/verifyManagementToken.js";

import {
    createUrlLimiter,
    aliasCheckLimiter,
    managementLimiter,
} from "../middleware/rateLimit.middleware.js";

const router = express.Router();

// Check custom alias availability.
router.get("/check/:alias", aliasCheckLimiter, checkAlias);

// Create a shortened URL.
router.post("/", createUrlLimiter, createUrl);

// Guest analytics (rate limit before token verification).
router.get(
    "/:code/analytics",
    managementLimiter,
    verifyManagementToken,
    getAnalytics
);

// Delete a shortened URL (rate limit before token verification).
router.delete(
    "/:code",
    managementLimiter,
    verifyManagementToken,
    deleteUrl
);

export default router;