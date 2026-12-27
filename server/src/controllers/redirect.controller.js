
import { findUrlByShortCode } from "../services/redirect.service.js";

const getSafeReferrer = (referer) => {
    if (!referer) {
        return null;
    }

    try {
        const parsedUrl = new URL(referer);

        if (
            parsedUrl.protocol !== "http:" &&
            parsedUrl.protocol !== "https:"
        ) {
            return null;
        }

        // Store only the origin, not the full URL or its query parameters.
        return parsedUrl.origin.slice(0, 255);

    } catch {
        return null;
    }
};

export const redirectToOriginalUrl = async (req, res, next) => {
    try {
        const { shortCode } = req.params;

        const referrer = getSafeReferrer(req.get("referer"));

        const url = await findUrlByShortCode(shortCode, referrer);

        // Short URL does not exist.
        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found",
            });
        }

        // Short URL has expired.
        if (url.is_expired) {
            return res.status(410).json({
                success: false,
                message: "This short URL has expired",
            });
        }

        // Redirect to the original URL.
        return res.redirect(302, url.original_url);

    } catch (error) {
        next(error);
    }
};