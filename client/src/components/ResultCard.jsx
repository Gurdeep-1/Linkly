import { useState } from "react";
import {
    Copy,
    Check,
    QrCode,
    ExternalLink,
    Clock,
    Sparkles,
    ArrowUpRight,
} from "lucide-react";
import QRCodeModal from "./QRCodeModal";

function ResultCard({ result, onCopy }) {
    const [showQR, setShowQR] = useState(false);
    const [copied, setCopied] = useState(false);

    if (!result) return null;

    const handleCopy = async () => {
        try {
            await onCopy(result.shortUrl);
            setCopied(true);

            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <>
            <section className="result-card">
                <div className="result-heading">
                    <div className="result-success-icon">
                        <Check size={20} />
                    </div>

                    <div className="result-heading-text">
                        <span className="result-label">
                            <Sparkles size={14} />
                            Your link is ready
                        </span>
                        <h2>Successfully shortened!</h2>
                    </div>
                </div>

                <div className="result-link-container">
                    <div className="result-link-content">
                        <span className="result-link-caption">
                            YOUR SHORT LINK
                        </span>

                        <a
                            href={result.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="result-short-url"
                        >
                            {result.shortUrl}
                            <ExternalLink size={16} />
                        </a>
                    </div>

                    <button
                        type="button"
                        className={`result-copy-button ${copied ? "copied" : ""}`}
                        onClick={handleCopy}
                    >
                        {copied ? (
                            <Check size={17} />
                        ) : (
                            <Copy size={17} />
                        )}
                        {copied ? "Copied!" : "Copy"}
                    </button>
                </div>

                <div className="result-details">
                    <div className="result-detail-item">
                        <span className="result-detail-label">
                            Original URL
                        </span>
                        <p className="result-original-url" title={result.originalUrl}>
                            {result.originalUrl}
                        </p>
                    </div>

                    <div className="result-detail-item">
                        <span className="result-detail-label">
                            <Clock size={14} />
                            Expiration
                        </span>
                        <p className="result-expiration">
                            {result.expiresAt
                                ? new Date(result.expiresAt).toLocaleString()
                                : "Never expires"}
                        </p>
                    </div>
                </div>

                <div className="result-footer">
                    <span className="result-footer-message">
                        Your link is ready to share.
                    </span>

                    <button
                        type="button"
                        className="result-qr-button"
                        onClick={() => setShowQR(true)}
                    >
                        <QrCode size={17} />
                        Generate QR
                        <ArrowUpRight size={14} />
                    </button>
                </div>
            </section>

            {showQR && (
                <QRCodeModal
                    shortUrl={result.shortUrl}
                    onClose={() => setShowQR(false)}
                />
            )}
        </>
    );
}

export default ResultCard;