
import { aliasSchema } from "../validators/url.validator.js";
import { checkAliasAvailability } from "../services/url.service.js";

export const checkAlias = async (req, res, next) => {
    const result = aliasSchema.safeParse(req.params.alias);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            message: result.error.issues[0].message,
        });
    }

    try {
        const alias = result.data;
        const available = await checkAliasAvailability(alias);

        return res.status(200).json({
            success: true,
            data: {
                alias,
                available,
            },
        });
    } catch (error) {
        next(error);
    }
};
