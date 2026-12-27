
import { createUrlSchema } from "../validators/url.validator.js";
import { createShortUrl } from "../services/url.service.js";

export const createUrl = async (req, res, next) => {
    const result = createUrlSchema.safeParse(req.body);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: result.error.issues[0].message,
        });
    }

    try {
        const url = await createShortUrl(result.data);

        const baseUrl =
            process.env.BASE_URL || "http://localhost:5001";

        return res.status(201).json({
            success: true,
            message: "URL created successfully",
            data: {
                originalUrl: url.original_url,
                shortCode: url.short_code,
                shortUrl: `${baseUrl}/${url.short_code}`,
                managementToken: url.managementToken,
                createdAt: url.created_at,
                expiresAt: url.expires_at,
            },
        });

    } catch (error) {

        // Custom alias already taken.
        if (error.code === "ALIAS_TAKEN") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        // Google Web Risk identified a dangerous URL.
        if (error.code === "UNSAFE_URL") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }

        // Google Web Risk unavailable or not configured.
        if (error.statusCode === 503) {
            return res.status(503).json({
                success: false,
                message: "URL safety verification is temporarily unavailable. Please try again later.",
            });
        }

        next(error);
    }
};