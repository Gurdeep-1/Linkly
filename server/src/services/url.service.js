import pool from "../db/pool.js";
import { generateShortCode } from "../utils/generateShortCode.js";

export const createShortUrl = async (originalUrl) => {
    const maxRetries = 5;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const shortCode = generateShortCode();

        const query = `
            INSERT INTO urls (original_url, short_code)
            VALUES ($1, $2)
            RETURNING id, original_url, short_code, created_at;
        `;

        try {
            const result = await pool.query(query, [
                originalUrl,
                shortCode,
            ]);

            return result.rows[0];
        } catch (error) {
            // Retry only if the short code already exists
            if (error.code === "23505" && attempt < maxRetries) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to generate a unique short code");
};