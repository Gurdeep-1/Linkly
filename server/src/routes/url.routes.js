
import express from "express";

import { createUrl } from "../controllers/url.controller.js";
import { checkAlias } from "../controllers/checkAlias.controller.js";
import { deleteUrl } from "../controllers/deleteUrl.controller.js";
import { getAnalytics } from "../controllers/analytics.controller.js";
import { verifyManagementToken } from "../middleware/verifyManagementToken.js";

const router = express.Router();

// Check whether a custom alias is available
router.get("/check/:alias", checkAlias);

// Create a shortened URL
router.post("/", createUrl);

// Get URL analytics (requires management token)
router.get("/:code/analytics", verifyManagementToken, getAnalytics);

// Delete a shortened URL (requires management token)
router.delete("/:code", verifyManagementToken, deleteUrl);

export default router;
