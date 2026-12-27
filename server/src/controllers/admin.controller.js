
import {
    getPendingAbuseReports,
    dismissAbuseReport,
    takeDownReportedUrl,
} from "../services/report.service.js";

const getReportId = (req) => {
    const reportId = Number(req.params.id);

    if (!Number.isSafeInteger(reportId) || reportId <= 0) {
        return null;
    }

    return reportId;
};

// GET /api/admin/reports
export const getReports = async (req, res, next) => {
    try {
        const reports = await getPendingAbuseReports();

        return res.status(200).json({
            success: true,
            data: reports,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/admin/reports/:id/dismiss
export const dismissReport = async (req, res, next) => {
    try {
        const reportId = getReportId(req);

        if (!reportId) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID",
            });
        }

        const report = await dismissAbuseReport(reportId);

        if (!report) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Abuse report dismissed",
            data: report,
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/admin/reports/:id/takedown
export const takeDownUrl = async (req, res, next) => {
    try {
        const reportId = getReportId(req);

        if (!reportId) {
            return res.status(400).json({
                success: false,
                message: "Invalid report ID",
            });
        }

        const result = await takeDownReportedUrl(reportId);

        if (!result) {
            return res.status(404).json({
                success: false,
                message: "Report not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: result.urlDisabled
                ? "URL successfully taken down"
                : "Report reviewed; the URL no longer exists",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};
