
import {
    rateLimit,
    ipKeyGenerator,
} from "express-rate-limit";

// Use Express's resolved client IP.
// Do not read forwarded headers directly here.
const getClientIpKey = (req) => {
    return ipKeyGenerator(req.ip || "127.0.0.1");
};

const commonOptions = {
    windowMs: 15 * 60 * 1000,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: getClientIpKey,
    message: {
        success: false,
        message: "Too many requests. Please try again later.",
    },
};

// URL creation: 10 requests per 15 minutes.
export const createUrlLimiter = rateLimit({
    ...commonOptions,
    limit: 10,
    message: {
        success: false,
        message: "Too many URL creation requests. Please try again after 15 minutes.",
    },
});

// Alias availability: 30 requests per 15 minutes.
export const aliasCheckLimiter = rateLimit({
    ...commonOptions,
    limit: 30,
    message: {
        success: false,
        message: "Too many alias checks. Please try again after 15 minutes.",
    },
});

// Abuse reports: 5 requests per 15 minutes.
export const reportLimiter = rateLimit({
    ...commonOptions,
    limit: 5,
    message: {
        success: false,
        message: "Too many abuse reports. Please try again after 15 minutes.",
    },
});

// Guest management: 30 requests per 15 minutes.
export const managementLimiter = rateLimit({
    ...commonOptions,
    limit: 30,
    message: {
        success: false,
        message: "Too many management requests. Please try again after 15 minutes.",
    },
});

// Admin endpoints: 30 requests per 15 minutes.
export const adminLimiter = rateLimit({
    ...commonOptions,
    limit: 30,
    message: {
        success: false,
        message: "Too many admin requests. Please try again after 15 minutes.",
    },
});