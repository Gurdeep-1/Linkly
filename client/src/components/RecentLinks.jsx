
import { useState } from "react";
import {
    Copy,
    Trash2,
    ExternalLink,
    Clock,
    Link2,
    ChartLine,
} from "lucide-react";

function RecentLinks({
    links,
    onCopy,
    onDelete,
    onAnalytics,
    deletingCode,
    analyticsLoadingCode,
}) {
    const [copiedCode, setCopiedCode] = useState(null);

    const handleCopy = async (link) => {
        try {
            await onCopy(link.shortUrl);
            setCopiedCode(link.shortCode);

            setTimeout(() => {
                setCopiedCode(null);
            }, 2000);
        } catch {
            setCopiedCode(null);
        }
    };

    return (
        <section id="recent-links" className="recent-links-section">
            <div className="recent-links-heading">
                <div>
                    <h2>Recent Links</h2>
                    <p>Your recently created links on this browser.</p>
                </div>

                <span className="links-count">
                    {links.length} links
                </span>
            </div>

            {links.length === 0 ? (
                <div className="empty-links">
                    <Link2 size={32} />
                    <h3>No links yet</h3>
                    <p>Your shortened links will appear here.</p>
                </div>
            ) : (
                <div className="recent-links-list">
                    {links.map((link) => (
                        <article
                            className="recent-link-card"
                            key={link.shortCode}
                        >
                            <div className="recent-link-info">
                                <a
                                    href={link.shortUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="recent-short-url"
                                >
                                    {link.shortUrl}
                                    <ExternalLink size={14} />
                                </a>

                                <p className="recent-original-url">
                                    {link.originalUrl}
                                </p>

                                <span className="recent-date">
                                    <Clock size={13} />
                                    Created:{" "}
                                    {new Date(
                                        link.createdAt
                                    ).toLocaleString()}
                                </span>

                                <span className="recent-date">
                                    <Clock size={13} />
                                    {link.expiresAt
                                        ? `Expires: ${new Date(
                                              link.expiresAt
                                          ).toLocaleString()}`
                                        : "Never expires"}
                                </span>
                            </div>

                            <div className="recent-link-actions">
                                <button
                                    type="button"
                                    onClick={() => onAnalytics(link)}
                                    disabled={
                                        analyticsLoadingCode ===
                                        link.shortCode
                                    }
                                    aria-label="View link analytics"
                                >
                                    <ChartLine size={16} />
                                    {analyticsLoadingCode === link.shortCode
                                        ? "Loading"
                                        : "Analytics"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleCopy(link)}
                                    aria-label="Copy short URL"
                                >
                                    <Copy size={16} />
                                    {copiedCode === link.shortCode
                                        ? "Copied"
                                        : "Copy"}
                                </button>

                                <button
                                    type="button"
                                    className="recent-delete-button"
                                    disabled={
                                        deletingCode === link.shortCode
                                    }
                                    onClick={() => onDelete(link)}
                                    aria-label="Delete short URL"
                                >
                                    <Trash2 size={16} />
                                    {deletingCode === link.shortCode
                                        ? "Deleting"
                                        : "Delete"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default RecentLinks;
