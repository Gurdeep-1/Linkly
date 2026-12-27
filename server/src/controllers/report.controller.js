
import { createReportSchema } from "../validators/report.validator.js";
import { createAbuseReport } from "../services/report.service.js";

export const submitAbuseReport = async (req, res, next) => {
    const validation = createReportSchema.safeParse(req.body);

    if (!validation.success) {
        return res.status(400).json({
            success: false,
            message: validation.error.issues[0].message,
        });
    }

    try {
        const report = await createAbuseReport(validation.data);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Short URL not found",
            });
        }

        return res.status(201).json({
            success: true,
            message: "Abuse report submitted successfully",
            data: report,
        });

    } catch (error) {
        next(error);
    }
};
