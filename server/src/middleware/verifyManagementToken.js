import { createHash, timingSafeEqual } from "crypto";
import pool from "../db/pool.js";

export const verifyManagementToken = async (req, res, next) => {
    try {
        const token = req.get("x-management-token");
        const { code } = req.params;

        // Check whether token was provided
        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Management token is required",
            });
        }

        // Find the URL
        const result = await pool.query(
            `SELECT id, management_token_hash
             FROM urls
             WHERE short_code = $1`,
            [code]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found",
            });
        }

        const url = result.rows[0];

        if (!url.management_token_hash) {
            return res.status(401).json({
                success: false,
                message: "Invalid management token",
            });
        }

        // Hash the received token
        const receivedHash = createHash("sha256")
            .update(token)
            .digest();

        // Convert stored hexadecimal hash into a Buffer
        const storedHash = Buffer.from(
            url.management_token_hash,
            "hex"
        );

        // Compare hashes safely
        if (
            receivedHash.length !== storedHash.length ||
            !timingSafeEqual(receivedHash, storedHash)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid management token",
            });
        }

        // Pass verified URL information to the controller
        req.urlRecord = url;

        next();

    } catch (error) {
        next(error);
    }
};