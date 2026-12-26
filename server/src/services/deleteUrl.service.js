import pool from "../db/pool.js";

export const deleteShortUrl = async (urlId) => {
    const query = `
        DELETE FROM urls
        WHERE id = $1
        RETURNING id;
    `;

    const result = await pool.query(query, [urlId]);

    return result.rowCount > 0;
};