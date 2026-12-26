import { deleteShortUrl } from "../services/deleteUrl.service.js";

export const deleteUrl = async (req, res, next) => {
    try {
        const deleted = await deleteShortUrl(req.urlRecord.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found",
            });
        }

        return res.status(204).send();

    } catch (error) {
        next(error);
    }
};