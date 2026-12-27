
import pool from "../db/pool.js";

// Public: create an abuse report.
export const createAbuseReport = async ({
    shortCode,
    reason,
    description,
}) => {
    const urlResult = await pool.query(
        `SELECT id FROM urls WHERE short_code = $1 LIMIT 1`,
        [shortCode]
    );

    if (urlResult.rowCount === 0) {
        return null;
    }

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

// Admin: get pending reports.
export const getPendingAbuseReports = async () => {
    const result = await pool.query(
        `
        SELECT
            id,
            short_code,
            reason,
            description,
            status,
            created_at
        FROM abuse_reports
        WHERE status = 'pending'
        ORDER BY created_at ASC;
        `
    );

    return result.rows;
};

// Admin: dismiss a report.
export const dismissAbuseReport = async (reportId) => {
    const result = await pool.query(
        `
        UPDATE abuse_reports
        SET
            status = 'dismissed',
            reviewed_at = NOW()
        WHERE id = $1
        RETURNING id, short_code, status, reviewed_at;
        `,
        [reportId]
    );

    return result.rows[0] || null;
};

// Admin: disable the reported URL and mark its report as action taken.
export const takeDownReportedUrl = async (reportId) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        const reportResult = await client.query(
            `
            SELECT id, short_code
            FROM abuse_reports
            WHERE id = $1
            FOR UPDATE;
            `,
            [reportId]
        );

        const report = reportResult.rows[0];

        if (!report) {
            await client.query("ROLLBACK");
            return null;
        }

        const urlResult = await client.query(
            `
            UPDATE urls
            SET is_disabled = TRUE
            WHERE short_code = $1
            RETURNING id, short_code;
            `,
            [report.short_code]
        );

        const updatedReport = await client.query(
            `
            UPDATE abuse_reports
            SET
                status = 'action_taken',
                reviewed_at = NOW()
            WHERE id = $1
            RETURNING id, short_code, status, reviewed_at;
            `,
            [reportId]
        );

        await client.query("COMMIT");

        return {
            ...updatedReport.rows[0],
            urlDisabled: urlResult.rowCount > 0,
        };

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};
