import express from "express";
import { createUrl } from "../controllers/url.controller.js";

const router = express.Router();

// Create a shortened URL
router.post("/", createUrl);

export default router;