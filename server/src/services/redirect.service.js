import pool from "../db/pool.js";

export const findUrlByShortCode = async (shortCode) => {
    const query = `
        SELECT
            original_url,
            expires_at,
            (
                expires_at IS NOT NULL
                AND expires_at <= NOW()
            ) AS is_expired
        FROM urls
        WHERE short_code = $1;
    `;

    const result = await pool.query(query, [shortCode]);

    return result.rows[0] || null;
};