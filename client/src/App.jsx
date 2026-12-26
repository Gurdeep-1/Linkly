
import { useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ResultCard from "./components/ResultCard";
import RecentLinks from "./components/RecentLinks";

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
    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(false);
    const [deletingCode, setDeletingCode] = useState(null);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Create a shortened URL
    const handleShorten = async (e) => {
    e.preventDefault();

    const trimmedUrl = originalUrl.trim();

    if (!trimmedUrl) {
        setError("Please enter a URL.");
        setMessage("");
        return;
    }

    let parsedUrl;

    try {
        parsedUrl = new URL(trimmedUrl);
    } catch {
        setError("Please enter a valid URL, including https:// or http://.");
        setMessage("");
        return;
    }

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setError("Only HTTP and HTTPS URLs are allowed.");
        setMessage("");
        return;
    }

    setLoading(true);
    setMessage("");
    setError("");
    setResult(null);

    try {
        const data = await createShortUrl(trimmedUrl);
        setResult(data);

        const saved = saveGuestLink(data);

        if (saved) {
            setLinks(getGuestLinks());
            setMessage("Your short URL is ready!");
        } else {
            setError("URL created, but browser history could not be saved.");
        }

        setOriginalUrl("");
    } catch (err) {
        setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to create your short URL."
        );
    } finally {
        setLoading(false);
    }
};


    // Copy a shortened URL
    const handleCopy = async (shortUrl) => {
        await copyToClipboard(shortUrl);

        setMessage("Link copied to clipboard!");
        setError("");
    };

    // Delete a shortened URL securely
    const handleDelete = async (link) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this link?"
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

            if (result?.shortCode === link.shortCode) {
                setResult(null);
            }

            setMessage("Short URL deleted successfully!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to delete this link."
            );
        } finally {
            setDeletingCode(null);
        }
    };

    return (
        <div className="app">
            <Navbar />

            <main>
                <Hero
                    value={originalUrl}
                    onChange={setOriginalUrl}
                    onSubmit={handleShorten}
                    loading={loading}
                />

                <div className="feedback-container" aria-live="polite">
                    {message && (
                        <p className="success-message">{message}</p>
                    )}

                    {error && (
                        <p className="error-message">{error}</p>
                    )}
                </div>

                <div className="content-container">
                    <ResultCard
                        result={result}
                        onCopy={handleCopy}
                    />

                    <RecentLinks
                        links={links}
                        onCopy={handleCopy}
                        onDelete={handleDelete}
                        deletingCode={deletingCode}
                    />
                </div>
            </main>

            <footer className="app-footer">
                <p>
                    Made for sharing. No account required.
                </p>
                <p>© {new Date().getFullYear()} Linkly</p>
            </footer>
        </div>
    );
}

export default App;