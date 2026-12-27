
import pool from "../db/pool.js";

export const createAbuseReport = async ({
    shortCode,
    reason,
    description,
}) => {
    // Confirm that the reported short URL exists.
    const urlResult = await pool.query(
        `SELECT id FROM urls WHERE short_code = $1 LIMIT 1`,
        [shortCode]
    );

    if (urlResult.rowCount === 0) {
        return null;
    }

    // Save the report for manual review.
    const result = await pool.query(
        `
        INSERT INTO abuse_reports (
            short_code,
            reason,
            description
        )
        VALUES ($1, $2, $3)
        RETURNING id, short_code, reason, status, created_at;
        `,
        [shortCode, reason, description || null]
    );

    return result.rows[0];
};
