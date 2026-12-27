
import pool from "../db/pool.js";
import { generateShortCode } from "../utils/generateShortCode.js";

import {
    generateManagementToken,
    hashManagementToken,
} from "../utils/generateManagementToken.js";

import { checkUrlWithWebRisk } from "./webRisk.service.js";

const RESERVED_ALIASES = [
    "api",
    "login",
    "signup",
    "admin",
];

export const isReservedAlias = (alias) => {
    return RESERVED_ALIASES.includes(alias.toLowerCase());
};

export const checkAliasAvailability = async (alias) => {
    if (isReservedAlias(alias)) {
        return false;
    }

    const query = `
        SELECT 1
        FROM urls
        WHERE short_code = $1
        LIMIT 1;
    `;

    const result = await pool.query(query, [alias]);

    return result.rowCount === 0;
};

export const createShortUrl = async ({
    originalUrl,
    customAlias = null,
    expiresAt = null,
}) => {
    const maxRetries = 5;

    // Normalize custom alias.
    customAlias = customAlias?.trim().toLowerCase() || null;

    // Check destination URL against Google Web Risk.
    const securityCheck = await checkUrlWithWebRisk(originalUrl);

    if (securityCheck.isThreat) {
        const error = new Error(
            "This URL has been identified as potentially unsafe."
        );

        error.code = "UNSAFE_URL";
        error.threatTypes = securityCheck.threatTypes;

        throw error;
    }

    // Check custom alias before generating a management token.
    if (customAlias) {
        const available = await checkAliasAvailability(customAlias);

        if (!available) {
            const error = new Error(
                "This custom alias is already taken"
            );

            error.code = "ALIAS_TAKEN";
            throw error;
        }
    }

    // Generate management token after validation.
    const managementToken = generateManagementToken();

    const managementTokenHash =
        hashManagementToken(managementToken);

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        const shortCode = customAlias || generateShortCode();

        const query = `
            INSERT INTO urls (
                original_url,
                short_code,
                management_token_hash,
                expires_at
            )
            VALUES ($1, $2, $3, $4)
            RETURNING
                id,
                original_url,
                short_code,
                created_at,
                expires_at;
        `;

        try {
            const result = await pool.query(query, [
                originalUrl,
                shortCode,
                managementTokenHash,
                expiresAt,
            ]);

            return {
                ...result.rows[0],
                managementToken,
            };

        } catch (error) {
            // Custom alias collision: return an error without retrying.
            if (error.code === "23505" && customAlias) {
                const conflict = new Error(
                    "This custom alias is already taken"
                );

                conflict.code = "ALIAS_TAKEN";
                throw conflict;
            }

            // Retry only when a randomly generated short code collides.
            if (error.code === "23505" && attempt < maxRetries) {
                continue;
            }

            throw error;
        }
    }

    throw new Error("Unable to generate a unique short code");
};
