import { z } from "zod";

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
});