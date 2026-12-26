import { createUrlSchema } from "../validators/url.validator.js";

export const createUrl = (req, res) => {
    // Validate incoming request data
    const result = createUrlSchema.safeParse(req.body);

    // If validation fails
    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: result.error.issues[0].message,
        });
    }

    // Temporary response until URL creation is implemented
    return res.status(200).json({
        success: true,
        message: "URL validation successful",
        data: result.data,
    });
};