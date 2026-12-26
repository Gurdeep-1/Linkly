
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { X, Download } from "lucide-react";

function QRCodeModal({ shortUrl, onClose }) {
    const [qrCode, setQrCode] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const generateQRCode = async () => {
            try {
                const dataUrl = await QRCode.toDataURL(shortUrl, {
                    width: 300,
                    margin: 2,
                    errorCorrectionLevel: "H",
                });

                if (active) {
                    setQrCode(dataUrl);
                    setError("");
                }
            } catch {
                if (active) {
                    setError("Unable to generate QR code.");
                }
            }
        };

        generateQRCode();

        return () => {
            active = false;
        };
    }, [shortUrl]);

    if (!shortUrl) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="qr-modal"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    className="modal-close"
                    onClick={onClose}
                    aria-label="Close QR code"
                >
                    <X size={20} />
                </button>

                <h2>Your QR Code</h2>
                <p>Scan this code to open your short link.</p>

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {qrCode && (
                    <>
                        <img
                            src={qrCode}
                            alt="QR code for shortened URL"
                            className="qr-image"
                        />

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
