
import { useState } from "react";

import {
    createShortUrl,
    deleteShortUrl,
} from "./services/urlService";

import {
    getGuestLinks,
    saveGuestLink,
    removeGuestLink,
} from "./utils/guestStorage";

import { copyToClipboard } from "./utils/clipboard";

import "./App.css";

function App() {
    const [originalUrl, setOriginalUrl] = useState("");
    const [links, setLinks] = useState(() => getGuestLinks());
    const [loading, setLoading] = useState(false);
    const [deletingCode, setDeletingCode] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Create a shortened URL
    const handleShorten = async (e) => {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const result = await createShortUrl(originalUrl);

            const saved = saveGuestLink(result);

            if (!saved) {
                setError(
                    "URL created, but browser history could not be saved."
                );
            } else {
                setLinks(getGuestLinks());
                setMessage("Your shortened URL was created successfully!");
            }

            setOriginalUrl("");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to create shortened URL."
            );
        } finally {
            setLoading(false);
        }
    };

    // Copy shortened URL
    const handleCopy = async (shortUrl) => {
        try {
            await copyToClipboard(shortUrl);
            setMessage("Short URL copied to clipboard!");
            setError("");
        } catch (err) {
            setError(err.message || "Unable to copy URL.");
        }
    };

    // Delete a URL using its management token
    const handleDelete = async (link) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this short URL?"
        );

        if (!confirmed) return;

        setDeletingCode(link.shortCode);
        setMessage("");
        setError("");

        try {
            await deleteShortUrl(
                link.shortCode,
                link.managementToken
            );

            removeGuestLink(link.shortCode);
            setLinks(getGuestLinks());

            setMessage("Short URL deleted successfully.");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to delete this URL."
            );
        } finally {
            setDeletingCode(null);
        }
    };

    return (
        <main className="linkly-container">
            <header className="linkly-header">
                <h1>Linkly</h1>
                <p>Shorten links. Share anywhere.</p>
            </header>

            <section className="shortener-card">
                <h2>Create a short URL</h2>

                <form onSubmit={handleShorten}>
                    <input
                        type="url"
                        placeholder="Paste your long URL here..."
                        value={originalUrl}
                        onChange={(e) =>
                            setOriginalUrl(e.target.value)
                        }
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Creating..." : "Shorten URL"}
                    </button>
                </form>

                {message && (
                    <p className="success-message">{message}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}
            </section>

            <section className="history-section">
                <h2>Your recent links</h2>

                {links.length === 0 ? (
                    <p className="empty-message">
                        No links yet. Create your first short URL!
                    </p>
                ) : (
                    <div className="link-list">
                        {links.map((link) => (
                            <article
                                className="link-card"
                                key={link.shortCode}
                            >
                                <div className="link-details">
                                    <a
                                        href={link.shortUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {link.shortUrl}
                                    </a>

                                    <p>{link.originalUrl}</p>
                                </div>

                                <div className="link-actions">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleCopy(link.shortUrl)
                                        }
                                    >
                                        Copy
                                    </button>

                                    <button
                                        type="button"
                                        className="delete-button"
                                        disabled={
                                            deletingCode === link.shortCode
                                        }
                                        onClick={() =>
                                            handleDelete(link)
                                        }
                                    >
                                        {deletingCode === link.shortCode
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <footer className="linkly-footer">
                <p>No account required. Shorten and share freely.</p>
            </footer>
        </main>
    );
}

export default App;
