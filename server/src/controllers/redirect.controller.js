
import { findUrlByShortCode } from "../services/redirect.service.js";

// Validate the referrer before storing it in analytics.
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

        // Store only the origin, not the full URL or query parameters.
        return parsedUrl.origin.slice(0, 255);

    } catch {
        return null;
    }
};

// Validate the destination before redirecting.
const getSafeDestination = (originalUrl) => {
    try {
        const parsedUrl = new URL(originalUrl);

        if (
            parsedUrl.protocol !== "http:" &&
            parsedUrl.protocol !== "https:"
        ) {
            return null;
        }

        if (!parsedUrl.hostname) {
            return null;
        }

        return parsedUrl.toString();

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

        // URL has been disabled by an administrator.
       if (url.is_disabled) {
         return res.status(410).json({
          success: false,
          message: "This short URL has been disabled due to an abuse report",
        });
     }

        // Short URL has expired.
        if (url.is_expired) {
            return res.status(410).json({
                success: false,
                message: "This short URL has expired",
            });
        }

        // Reject unsafe or malformed destinations.
        const safeDestination = getSafeDestination(url.original_url);

        if (!safeDestination) {
            return res.status(500).json({
                success: false,
                message: "This short URL has an invalid destination",
            });
        }

        // Redirect only to HTTP or HTTPS destinations.
        return res.redirect(302, safeDestination);

    } catch (error) {
        next(error);
    }
};
