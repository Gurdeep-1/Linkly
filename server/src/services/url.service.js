import pool from "../db/pool.js";
import { generateShortCode } from "../utils/generateShortCode.js";

import {
    generateManagementToken,
    hashManagementToken,
} from "../utils/generateManagementToken.js";

export const createShortUrl = async (originalUrl) => {
    const maxRetries = 5;

    // Generate management token
    const managementToken = generateManagementToken();

    // Store only its hash
    const managementTokenHash =
        hashManagementToken(managementToken);

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const shortCode = generateShortCode();

        const query = `
            INSERT INTO urls (
                original_url,
                short_code,
                management_token_hash
            )
            VALUES ($1, $2, $3)
            RETURNING id, original_url, short_code, created_at;
        `;

        try {
            const result = await pool.query(query, [
                originalUrl,
                shortCode,
                managementTokenHash,
            ]);

            return {
                ...result.rows[0],
                managementToken,
            };

        } catch (error) {
            if (error.code === "23505" && attempt < maxRetries) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to generate a unique short code");
};