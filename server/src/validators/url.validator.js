
import { z } from "zod";

export const aliasSchema = z
    .string()
    .trim()
    .min(3, "Alias must contain at least 3 characters")
    .max(32, "Alias cannot exceed 32 characters")
    .regex(
        /^[a-zA-Z0-9_-]+$/,
        "Alias can contain only letters, numbers, hyphens and underscores"
    )
    .transform((value) => value.toLowerCase());

export const createUrlSchema = z.object({
    originalUrl: z
        .string()
        .trim()
        .url("Please enter a valid URL")
        .refine(
            (value) => {
                try {
                    const protocol = new URL(value).protocol;

                    return protocol === "http:" || protocol === "https:";
                } catch {
                    return false;
                }
            },
            {
                message: "Only HTTP and HTTPS URLs are allowed",
            }
        ),

    customAlias: z.union([aliasSchema, z.null()]).optional(),

    expiresAt: z
        .string()
        .datetime({ offset: true })
        .refine(
            (value) => new Date(value).getTime() > Date.now(),
            "Expiration date must be in the future"
        )
        .nullable()
        .optional(),
});
