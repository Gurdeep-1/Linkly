
import {
    Activity,
    CalendarDays,
    Clock,
    MousePointerClick,
    Globe,
    X,
    ExternalLink,
} from "lucide-react";

const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleString();
};

const safeNumber = (value) => {
    const number = Number(value);

    return Number.isFinite(number) && number >= 0
        ? number
        : 0;
};

function AnalyticsDashboard({ analytics, onClose }) {
    const url =
        analytics?.url && typeof analytics.url === "object"
            ? analytics.url
            : {};

    const dailyClicks = Array.isArray(analytics?.dailyClicks)
        ? analytics.dailyClicks.filter(
              (item) =>
                  item &&
                  typeof item === "object" &&
                  typeof item.date === "string"
          )
        : [];

    const referrers = Array.isArray(analytics?.referrers)
        ? analytics.referrers.filter(
              (item) => item && typeof item === "object"
          )
        : [];

    const totalClicks = safeNumber(url.click_count);

    const maxClicks = Math.max(
        1,
        ...dailyClicks.map((item) => safeNumber(item.clicks))
    );

    const originalUrl =
        typeof url.original_url === "string" ? url.original_url : "";

    const shortCode =
        typeof url.short_code === "string" ? url.short_code : "Unknown link";

    return (
        <section className="analytics-dashboard">
            <div className="analytics-heading">
                <div>
                    <span className="analytics-eyebrow">
                        LINK ANALYTICS
                    </span>

                    <h2>Analytics Overview</h2>

                    {originalUrl ? (
                        <a
                            href={originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="analytics-original-url"
                        >
                            {shortCode}
                            <ExternalLink size={14} />
                        </a>
                    ) : (
                        <span className="analytics-original-url">
                            {shortCode}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    className="analytics-close"
                    onClick={onClose}
                    aria-label="Close analytics"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="analytics-stats-grid">
                <article className="analytics-stat-card">
                    <MousePointerClick size={22} />
                    <span>Total clicks</span>
                    <strong>{totalClicks.toLocaleString()}</strong>
                </article>

                <article className="analytics-stat-card">
                    <Activity size={22} />
                    <span>Last clicked</span>
                    <strong className="analytics-stat-date">
                        {url.last_clicked_at
                            ? formatDate(url.last_clicked_at)
                            : "No clicks yet"}
                    </strong>
                </article>

                <article className="analytics-stat-card">
                    <CalendarDays size={22} />
                    <span>Created</span>
                    <strong className="analytics-stat-date">
                        {formatDate(url.created_at)}
                    </strong>
                </article>

                <article className="analytics-stat-card">
                    <Clock size={22} />
                    <span>Expiration</span>
                    <strong className="analytics-stat-date">
                        {url.expires_at
                            ? formatDate(url.expires_at)
                            : "Never expires"}
                    </strong>
                </article>
            </div>

            <div className="analytics-detail-grid">
                <article className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <h3>Daily click activity</h3>
                        <span>Last 30 days</span>
                    </div>

                    {dailyClicks.length === 0 ? (
                        <p className="analytics-empty">
                            No click activity recorded yet.
                        </p>
                    ) : (
                        <div className="analytics-chart">
                            {dailyClicks.map((item, index) => {
                                const clicks = safeNumber(item.clicks);

                                const height = Math.max(
                                    4,
                                    (clicks / maxClicks) * 100
                                );

                                return (
                                    <div
                                        className="analytics-bar-column"
                                        key={`${item.date}-${index}`}
                                        title={`${item.date}: ${clicks} clicks`}
                                    >
                                        <span className="analytics-bar-value">
                                            {clicks}
                                        </span>

                                        <div className="analytics-bar-track">
                                            <div
                                                className="analytics-bar"
                                                style={{
                                                    height: `${height}%`,
                                                }}
                                            />
                                        </div>

                                        <span className="analytics-bar-date">
                                            {item.date.slice(5)}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </article>

                <article className="analytics-panel">
                    <div className="analytics-panel-heading">
                        <h3>Top referrers</h3>
                        <Globe size={18} />
                    </div>

                    {referrers.length === 0 ? (
                        <p className="analytics-empty">
                            No referrer information available yet.
                        </p>
                    ) : (
                        <div className="analytics-referrer-list">
                            {referrers.map((item, index) => {
                                const referrer =
                                    typeof item.referrer === "string"
                                        ? item.referrer
                                        : "Unknown";

                                return (
                                    <div
                                        className="analytics-referrer-item"
                                        key={`${referrer}-${index}`}
                                    >
                                        <span title={referrer}>
                                            {referrer}
                                        </span>

                                        <strong>
                                            {safeNumber(item.clicks)}
                                        </strong>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </article>
            </div>
        </section>
    );
}

export default AnalyticsDashboard;