
import { z } from "zod";

export const createReportSchema = z.object({
    shortCode: z
        .string()
        .trim()
        .min(3, "Short code is required")
        .max(32, "Invalid short code")
        .regex(
            /^[a-zA-Z0-9_-]+$/,
            "Invalid short code format"
        ),

    reason: z.enum([
        "phishing",
        "malware",
        "spam",
        "scam",
        "other",
    ]),

    description: z
        .string()
        .trim()
        .max(1000, "Description cannot exceed 1000 characters")
        .optional()
        .default(""),
});
