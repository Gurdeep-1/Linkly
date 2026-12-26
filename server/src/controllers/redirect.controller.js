import { findUrlByShortCode } from "../services/redirect.service.js";

export const redirectToOriginalUrl = async (req, res, next) => {
    try {
        const { shortCode } = req.params;

        const url = await findUrlByShortCode(shortCode);

        // Short URL does not exist
        if (!url) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found",
            });
        }

        // Short URL has expired
        if (url.is_expired) {
            return res.status(410).json({
                success: false,
                message: "This short URL has expired",
            });
        }

        // Redirect to the original URL
        return res.redirect(302, url.original_url);

    } catch (error) {
        next(error);
    }
};