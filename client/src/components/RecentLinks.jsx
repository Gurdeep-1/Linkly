
import { useEffect, useRef, useState } from "react";
import {
    Copy,
    Check,
    Trash2,
    ExternalLink,
    Clock,
    Link2,
    ChartLine,
    AlertCircle,
} from "lucide-react";

function RecentLinks({
    links = [],
    now = Date.now(),
    onCopy,
    onDelete,
    onAnalytics,
    deletingCode,
    analyticsLoadingCode,
}) {
    const [copiedCode, setCopiedCode] = useState(null);
    const [copyError, setCopyError] = useState("");

    const timers = useRef(new Map());

    useEffect(() => {
        return () => {
            timers.current.forEach((timer) => clearTimeout(timer));
            timers.current.clear();
        };
    }, []);

    const handleCopy = async (link) => {
        if (!link?.shortUrl || !link?.shortCode) {
            setCopyError("This link is missing required information.");
            return;
        }

        const expired =
            link.expiresAt &&
            new Date(link.expiresAt).getTime() <= now;

        if (expired) {
            setCopyError("This link has expired and cannot be shared as an active link.");
            return;
        }

        try {
            setCopyError("");

            const copied = await onCopy(link.shortUrl);

            if (copied === false) return;

            const existingTimer = timers.current.get(link.shortCode);

            if (existingTimer) {
                clearTimeout(existingTimer);
            }

            setCopiedCode(link.shortCode);

            const timer = setTimeout(() => {
                setCopiedCode((current) =>
                    current === link.shortCode ? null : current
                );

                timers.current.delete(link.shortCode);
            }, 2000);

            timers.current.set(link.shortCode, timer);
        } catch (error) {
            setCopyError(
                error.message || "Unable to copy this link."
            );
        }
    };

    const safeLinks = Array.isArray(links) ? links : [];

    return (
        <section id="recent-links" className="recent-links-section">
            <div className="recent-links-heading">
                <div>
                    <h2>Recent Links</h2>
                    <p>Your recently created links on this browser.</p>
                </div>

                <span className="links-count">
                    {safeLinks.length} links
                </span>
            </div>

            {copyError && (
                <p className="error-message" role="alert">
                    {copyError}
                </p>
            )}

            {safeLinks.length === 0 ? (
                <div className="empty-links">
                    <Link2 size={32} />
                    <h3>No links yet</h3>
                    <p>Your shortened links will appear here.</p>
                </div>
            ) : (
                <div className="recent-links-list">
                    {safeLinks.map((link) => {
                        if (!link?.shortCode) return null;

                        const expirationTime = link.expiresAt
                            ? new Date(link.expiresAt).getTime()
                            : null;

                        const hasExpiration =
                            expirationTime !== null &&
                            Number.isFinite(expirationTime);

                        const expired =
                            hasExpiration && expirationTime <= now;

                        const createdDate = link.createdAt
                            ? new Date(link.createdAt)
                            : null;

                        const validCreatedDate =
                            createdDate &&
                            !Number.isNaN(createdDate.getTime());

                        const expirationDate = hasExpiration
                            ? new Date(expirationTime)
                            : null;

                        return (
                            <article
                                className={`recent-link-card ${
                                    expired ? "recent-link-expired" : ""
                                }`}
                                key={link.shortCode}
                            >
                                <div className="recent-link-info">
                                    <div className="recent-link-title-row">
                                        {expired ? (
                                            <span className="recent-short-url expired-short-url">
                                                {link.shortUrl || link.shortCode}
                                            </span>
                                        ) : (
                                            <a
                                                href={link.shortUrl || "#"}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="recent-short-url"
                                                onClick={(event) => {
                                                    if (!link.shortUrl) {
                                                        event.preventDefault();
                                                    }
                                                }}
                                            >
                                                {link.shortUrl || link.shortCode}
                                                <ExternalLink size={14} />
                                            </a>
                                        )}

                                        {expired && (
                                            <span className="link-status-expired">
                                                <AlertCircle size={13} />
                                                Expired
                                            </span>
                                        )}

                                        {!expired && (
                                            <span className="link-status-active">
                                                Active
                                            </span>
                                        )}
                                    </div>

                                    <p className="recent-original-url">
                                        {link.originalUrl || "Original URL unavailable"}
                                    </p>

                                    <div className="recent-link-dates">
                                        <span className="recent-date">
                                            <Clock size={13} />
                                            Created:{" "}
                                            {validCreatedDate
                                                ? createdDate.toLocaleString()
                                                : "Unknown"}
                                        </span>

                                        <span className={`recent-date ${
                                            expired ? "expired-date" : ""
                                        }`}>
                                            <Clock size={13} />

                                            {!hasExpiration
                                                ? "Never expires"
                                                : expired
                                                    ? `Expired on: ${expirationDate.toLocaleString()}`
                                                    : `Expires: ${expirationDate.toLocaleString()}`}
                                        </span>
                                    </div>
                                </div>

                                <div className="recent-link-actions">
                                    <button
                                        type="button"
                                        onClick={() => onAnalytics?.(link)}
                                        disabled={
                                            analyticsLoadingCode === link.shortCode
                                        }
                                        aria-label={`View analytics for ${link.shortCode}`}
                                    >
                                        <ChartLine size={16} />
                                        {analyticsLoadingCode === link.shortCode
                                            ? "Loading"
                                            : "Analytics"}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleCopy(link)}
                                        disabled={expired}
                                        aria-label={`Copy ${link.shortCode}`}
                                        title={
                                            expired
                                                ? "This link has expired"
                                                : "Copy short URL"
                                        }
                                    >
                                        {copiedCode === link.shortCode ? (
                                            <Check size={16} />
                                        ) : (
                                            <Copy size={16} />
                                        )}

                                        {copiedCode === link.shortCode
                                            ? "Copied"
                                            : "Copy"}
                                    </button>

                                    <button
                                        type="button"
                                        className="recent-delete-button"
                                        disabled={deletingCode === link.shortCode}
                                        onClick={() => onDelete?.(link)}
                                        aria-label={`Delete ${link.shortCode}`}
                                    >
                                        <Trash2 size={16} />

                                        {deletingCode === link.shortCode
                                            ? "Deleting"
                                            : "Delete"}
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default RecentLinks;