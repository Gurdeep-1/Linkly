
import { timingSafeEqual } from "crypto";

export const verifyAdmin = (req, res, next) => {
    const receivedKey = req.get("x-admin-api-key");
    const expectedKey = process.env.ADMIN_API_KEY;

    if (!expectedKey) {
        console.error("ADMIN_API_KEY is not configured");

        return res.status(500).json({
            success: false,
            message: "Admin authentication is not configured",
        });
    }

    if (!receivedKey) {
        return res.status(401).json({
            success: false,
            message: "Admin API key is required",
        });
    }

    const receivedBuffer = Buffer.from(receivedKey);
    const expectedBuffer = Buffer.from(expectedKey);

    if (
        receivedBuffer.length !== expectedBuffer.length ||
        !timingSafeEqual(receivedBuffer, expectedBuffer)
    ) {
        return res.status(401).json({
            success: false,
            message: "Invalid admin API key",
        });
    }

    next();
};
