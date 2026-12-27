
import { getUrlAnalytics } from "../services/analytics.service.js";

export const getAnalytics = async (req, res, next) => {
    try {
        const analytics = await getUrlAnalytics(req.urlRecord.id);

        if (!analytics) {
            return res.status(404).json({
                success: false,
                message: "Analytics not found",
            });
        }

        return res.status(200).json({
            success: true,
            data: analytics,
        });

    } catch (error) {
        next(error);
    }
};
