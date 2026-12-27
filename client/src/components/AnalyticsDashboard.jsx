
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
    if (!value) return "No activity yet";

    return new Date(value).toLocaleString();
};

function AnalyticsDashboard({ analytics, onClose }) {
    const { url, dailyClicks, referrers } = analytics;

    const totalClicks = Number(url.click_count) || 0;

    const maxClicks = Math.max(
        1,
        ...dailyClicks.map((item) => Number(item.clicks) || 0)
    );

    return (
        <section className="analytics-dashboard">
            <div className="analytics-heading">
                <div>
                    <span className="analytics-eyebrow">
                        LINK ANALYTICS
                    </span>

                    <h2>Analytics Overview</h2>

                    <a
                        href={url.original_url}
                        target="_blank"
                        rel="noreferrer"
                        className="analytics-original-url"
                    >
                        {url.short_code}
                        <ExternalLink size={14} />
                    </a>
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
                            {dailyClicks.map((item) => {
                                const clicks = Number(item.clicks) || 0;
                                const height = Math.max(
                                    4,
                                    (clicks / maxClicks) * 100
                                );

                                return (
                                    <div
                                        className="analytics-bar-column"
                                        key={item.date}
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
                            {referrers.map((item, index) => (
                                <div
                                    className="analytics-referrer-item"
                                    key={`${item.referrer}-${index}`}
                                >
                                    <span title={item.referrer}>
                                        {item.referrer}
                                    </span>

                                    <strong>
                                        {Number(item.clicks) || 0}
                                    </strong>
                                </div>
                            ))}
                        </div>
                    )}
                </article>
            </div>
        </section>
    );
}

export default AnalyticsDashboard;
