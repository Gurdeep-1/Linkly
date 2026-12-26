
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
        if (error.code === "ALIAS_TAKEN") {
            return res.status(409).json({
                success: false,
                message: error.message,
            });
        }

        next(error);
    }
};
