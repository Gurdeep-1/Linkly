import express from "express";

import { createUrl } from "../controllers/url.controller.js";
import { deleteUrl } from "../controllers/deleteUrl.controller.js";
import { verifyManagementToken } from "../middleware/verifyManagementToken.js";

const router = express.Router();

// Create a shortened URL
router.post("/", createUrl);

// Delete a shortened URL (requires management token)
router.delete("/:code", verifyManagementToken, deleteUrl);

export default router;