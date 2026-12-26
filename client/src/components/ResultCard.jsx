
import { useState } from "react";
import { Copy, Check, QrCode, ExternalLink, Clock } from "lucide-react";
import QRCodeModal from "./QRCodeModal";

function ResultCard({ result, onCopy }) {
    const [showQR, setShowQR] = useState(false);
    const [copied, setCopied] = useState(false);

    if (!result) return null;

    const handleCopy = async () => {
        try {
            await onCopy(result.shortUrl);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <>
            <section className="result-card">
                <div className="result-heading">
                    <div>
                        <span className="result-label">
                            Your short link is ready
                        </span>
                        <h2>Successfully shortened!</h2>
                    </div>
                    <Check size={24} />
                </div>

                <a
                    href={result.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="result-short-url"
                >
                    {result.shortUrl}
                    <ExternalLink size={16} />
                </a>

                <p className="result-original-url">
                    Original: {result.originalUrl}
                </p>

                <p className="result-expiration">
                    <Clock size={15} />
                    {result.expiresAt
                        ? `Expires: ${new Date(result.expiresAt).toLocaleString()}`
                        : "Never expires"}
                </p>

                <div className="result-actions">
                    <button type="button" onClick={handleCopy}>
                        {copied ? <Check size={17} /> : <Copy size={17} />}
                        {copied ? "Copied!" : "Copy link"}
                    </button>

                    <button
                        type="button"
                        onClick={() => setShowQR(true)}
                    >
                        <QrCode size={17} />
                        QR Code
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
