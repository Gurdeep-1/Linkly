
import pool from "../db/pool.js";

export const getUrlAnalytics = async (urlId) => {
    // Fetch basic URL information and aggregate statistics.
    const urlResult = await pool.query(
        `
        SELECT
            short_code,
            original_url,
            created_at,
            expires_at,
            click_count,
            last_clicked_at
        FROM urls
        WHERE id = $1;
        `,
        [urlId]
    );

    const url = urlResult.rows[0];

    if (!url) {
        return null;
    }

    // Group clicks by day for the last 30 days.
    const dailyResult = await pool.query(
        `
        SELECT
            TO_CHAR(clicked_at::date, 'YYYY-MM-DD') AS date,
            COUNT(*)::int AS clicks
        FROM url_clicks
        WHERE
            url_id = $1
            AND clicked_at >= NOW() - INTERVAL '30 days'
        GROUP BY clicked_at::date
        ORDER BY clicked_at::date ASC;
        `,
        [urlId]
    );

    // Group clicks by referrer.
    const referrerResult = await pool.query(
        `
        SELECT
            COALESCE(referrer, 'Direct / Unknown') AS referrer,
            COUNT(*)::int AS clicks
        FROM url_clicks
        WHERE url_id = $1
        GROUP BY referrer
        ORDER BY clicks DESC
        LIMIT 10;
        `,
        [urlId]
    );

    return {
        url,
        dailyClicks: dailyResult.rows,
        referrers: referrerResult.rows,
    };
};
