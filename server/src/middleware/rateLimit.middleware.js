import { rateLimit } from "express-rate-limit";

// Rate limiter for URL creation
export const createUrlLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many URL creation requests. Please try again after 15 minutes.",
    },
});

// Rate limiter for custom alias availability checks
export const aliasCheckLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many alias checks. Please try again after 15 minutes.",
    },
});


// Rate limiter for abuse report submissions
export const reportLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many abuse reports. Please try again after 15 minutes.",
    },
});

