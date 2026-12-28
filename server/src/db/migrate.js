import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pool from "./pool.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const migrationsDirectory = path.join(
    currentDirectory,
    "migrations"
);

const LOCK_ID = 748291;

async function runMigrations() {
    const client = await pool.connect();

    try {
        await client.query(
            "SELECT pg_advisory_lock($1)",
            [LOCK_ID]
        );

        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                filename TEXT PRIMARY KEY,
                applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `);

        const files = (await fs.readdir(migrationsDirectory))
            .filter((file) => file.endsWith(".sql"))
            .sort();

        for (const filename of files) {
            const result = await client.query(
                "SELECT filename FROM schema_migrations WHERE filename = $1",
                [filename]
            );

            if (result.rowCount > 0) {
                console.log(`Already applied: ${filename}`);
                continue;
            }

            const filePath = path.join(
                migrationsDirectory,
                filename
            );

            const sql = await fs.readFile(filePath, "utf8");

            console.log(`Applying: ${filename}`);

            await client.query("BEGIN");

            try {
                await client.query(sql);

                await client.query(
                    `INSERT INTO schema_migrations (filename)
                     VALUES ($1)`,
                    [filename]
                );

                await client.query("COMMIT");

                console.log(`Successfully applied: ${filename}`);
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            }
        }

        console.log("All migrations completed successfully.");
    } finally {
        try {
            await client.query(
                "SELECT pg_advisory_unlock($1)",
                [LOCK_ID]
            );
        } finally {
            client.release();
        }
    }
}

try {
    await runMigrations();
} catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
} finally {
    await pool.end();
}
