import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { X, Download, QrCode, LoaderCircle } from "lucide-react";

function QRCodeModal({ shortUrl, onClose }) {
    const [qrCode, setQrCode] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        const generateQRCode = async () => {
            setLoading(true);
            setError("");
            setQrCode("");

            try {
                const dataUrl = await QRCode.toDataURL(shortUrl, {
                    width: 320,
                    margin: 3,
                    errorCorrectionLevel: "H",
                    color: {
                        dark: "#171426",
                        light: "#FFFFFF",
                    },
                });

                if (active) {
                    setQrCode(dataUrl);
                }
            } catch {
                if (active) {
                    setError("Unable to generate QR code. Please try again.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        generateQRCode();

        return () => {
            active = false;
        };
    }, [shortUrl]);

    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [onClose]);

    if (!shortUrl) return null;

    return (
        <div
            className="modal-overlay"
            onClick={onClose}
            role="presentation"
        >
            <div
                className="qr-modal"
                onClick={(event) => event.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-labelledby="qr-modal-title"
            >
                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close QR code"
                >
                    <X size={20} />
                </button>

                <div className="qr-modal-icon">
                    <QrCode size={23} />
                </div>

                <h2 id="qr-modal-title">Your QR Code</h2>

                <p className="qr-modal-description">
                    Scan this code to open your shortened link.
                </p>

                {loading && (
                    <div className="qr-loading">
                        <LoaderCircle size={25} className="spinner" />
                        <span>Generating your QR code...</span>
                    </div>
                )}

                {error && (
                    <p className="error-message qr-error">
                        {error}
                    </p>
                )}

                {qrCode && (
                    <>
                        <div className="qr-image-container">
                            <img
                                src={qrCode}
                                alt="QR code for shortened URL"
                                className="qr-image"
                            />
                        </div>

                        <p className="qr-short-url" title={shortUrl}>
                            {shortUrl}
                        </p>

                        <a
                            href={qrCode}
                            download="linkly-qr-code.png"
                            className="qr-download"
                        >
                            <Download size={17} />
                            Download QR Code
                        </a>
                    </>
                )}
            </div>
        </div>
    );
}

export default QRCodeModal;