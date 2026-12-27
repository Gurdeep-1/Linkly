
import pool from "../db/pool.js";

export const findUrlByShortCode = async (shortCode, referrer = null) => {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        // Find and lock the URL row while processing this click.
        const result = await client.query(
            `
            SELECT
                id,
                original_url,
                expires_at,
                (
                    expires_at IS NOT NULL
                    AND expires_at <= NOW()
                ) AS is_expired
            FROM urls
            WHERE short_code = $1
            FOR UPDATE;
            `,
            [shortCode]
        );

        const url = result.rows[0];

        if (!url) {
            await client.query("COMMIT");
            return null;
        }

        // Do not record clicks for expired URLs.
        if (url.is_expired) {
            await client.query("COMMIT");
            return url;
        }

        // Record the individual click.
        await client.query(
            `
            INSERT INTO url_clicks (url_id, referrer)
            VALUES ($1, $2);
            `,
            [url.id, referrer]
        );

        // Update aggregate click statistics.
        await client.query(
            `
            UPDATE urls
            SET
                click_count = click_count + 1,
                last_clicked_at = NOW()
            WHERE id = $1;
            `,
            [url.id]
        );

        await client.query("COMMIT");

        return url;

    } catch (error) {
        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};