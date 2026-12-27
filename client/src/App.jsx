
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ResultCard from "./components/ResultCard";
import RecentLinks from "./components/RecentLinks";
import AnalyticsDashboard from "./components/AnalyticsDashboard";

import {
    createShortUrl,
    deleteShortUrl,
    checkAliasAvailability,
    getUrlAnalytics,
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
    const [customAlias, setCustomAlias] = useState("");
    const [expirationOption, setExpirationOption] = useState("never");
    const [customExpiration, setCustomExpiration] = useState("");

    const [aliasStatus, setAliasStatus] = useState("idle");

    const [links, setLinks] = useState(() => getGuestLinks());
    const [result, setResult] = useState(null);

    const [loading, setLoading] = useState(false);
    const [deletingCode, setDeletingCode] = useState(null);

    const [analyticsLoadingCode, setAnalyticsLoadingCode] = useState(null);
    const [selectedAnalytics, setSelectedAnalytics] = useState(null);
    const [analyticsError, setAnalyticsError] = useState("");

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Check custom alias availability with a short delay
    useEffect(() => {
        const alias = customAlias.trim();

        if (!alias) {
            setAliasStatus("idle");
            return;
        }

        if (
            alias.length < 3 ||
            alias.length > 32 ||
            !/^[a-zA-Z0-9_-]+$/.test(alias)
        ) {
            setAliasStatus("invalid");
            return;
        }

        setAliasStatus("checking");

        const timer = setTimeout(async () => {
            try {
                const data = await checkAliasAvailability(alias);
                setAliasStatus(
                    data.available ? "available" : "taken"
                );
            } catch {
                setAliasStatus("error");
            }
        }, 400);

        return () => clearTimeout(timer);
    }, [customAlias]);

    // Create a shortened URL
    const handleShorten = async (e) => {
        e.preventDefault();

        const trimmedUrl = originalUrl.trim();
        const alias = customAlias.trim();

        if (!trimmedUrl) {
            setError("Please enter a URL.");
            setMessage("");
            return;
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(trimmedUrl);
        } catch {
            setError(
                "Please enter a valid URL, including https:// or http://."
            );
            setMessage("");
            return;
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            setError("Only HTTP and HTTPS URLs are allowed.");
            setMessage("");
            return;
        }

        if (alias && aliasStatus !== "available") {
            setError(
                aliasStatus === "taken"
                    ? "This custom alias is already taken."
                    : "Please enter a valid and available custom alias."
            );
            return;
        }

        let expiresAt = null;

        if (expirationOption === "custom") {
            if (!customExpiration) {
                setError("Please select a custom expiration date and time.");
                return;
            }

            const expirationDate = new Date(customExpiration);

            if (
                Number.isNaN(expirationDate.getTime()) ||
                expirationDate.getTime() <= Date.now()
            ) {
                setError("Expiration date must be in the future.");
                return;
            }

            expiresAt = expirationDate.toISOString();
        } else if (expirationOption !== "never") {
            const durations = {
                "1hour": 60 * 60 * 1000,
                "1day": 24 * 60 * 60 * 1000,
                "7days": 7 * 24 * 60 * 60 * 1000,
                "30days": 30 * 24 * 60 * 60 * 1000,
            };

            expiresAt = new Date(
                Date.now() + durations[expirationOption]
            ).toISOString();
        }

        setLoading(true);
        setMessage("");
        setError("");
        setResult(null);

        try {
            const data = await createShortUrl({
                originalUrl: trimmedUrl,
                customAlias: alias || null,
                expiresAt,
            });

            setResult(data);

            const saved = saveGuestLink(data);

            if (saved) {
                setLinks(getGuestLinks());
                setMessage("Your short URL is ready!");
            } else {
                setError(
                    "URL created, but browser history could not be saved."
                );
            }

            setOriginalUrl("");
            setCustomAlias("");
            setExpirationOption("never");
            setCustomExpiration("");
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

    // Load protected analytics for a guest link
    const handleAnalytics = async (link) => {
        setAnalyticsLoadingCode(link.shortCode);
        setAnalyticsError("");
        setSelectedAnalytics(null);

        try {
            const data = await getUrlAnalytics(
                link.shortCode,
                link.managementToken
            );

            setSelectedAnalytics(data);
        } catch (err) {
            setAnalyticsError(
                err.response?.data?.message ||
                "Unable to load analytics for this link."
            );
        } finally {
            setAnalyticsLoadingCode(null);
        }
    };

    // Close analytics dashboard
    const closeAnalytics = () => {
        setSelectedAnalytics(null);
        setAnalyticsError("");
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

            if (selectedAnalytics?.url.short_code === link.shortCode) {
                closeAnalytics();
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
                    customAlias={customAlias}
                    onCustomAliasChange={setCustomAlias}
                    expirationOption={expirationOption}
                    onExpirationOptionChange={setExpirationOption}
                    customExpiration={customExpiration}
                    onCustomExpirationChange={setCustomExpiration}
                    aliasStatus={aliasStatus}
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
                        onAnalytics={handleAnalytics}
                        deletingCode={deletingCode}
                        analyticsLoadingCode={analyticsLoadingCode}
                    />

                    {analyticsError && (
                        <p className="error-message analytics-error">
                            {analyticsError}
                        </p>
                    )}

                    {selectedAnalytics && (
                        <AnalyticsDashboard
                            analytics={selectedAnalytics}
                            onClose={closeAnalytics}
                        />
                    )}
                </div>
            </main>

            <footer className="app-footer">
                <p>Made for sharing. No account required.</p>
                <p>© {new Date().getFullYear()} Linkly</p>
            </footer>
        </div>
    );
}

export default App;
