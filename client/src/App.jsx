
import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, X, RefreshCw } from "lucide-react";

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
    getApiErrorMessage,
} from "./services/urlService";

import {
    getGuestLinks,
    saveGuestLink,
    removeGuestLink,
} from "./utils/guestStorage";

import { copyToClipboard } from "./utils/clipboard";

import "./App.css";

function getInitialTheme() {
    try {
        return localStorage.getItem("linkly_theme") || "light";
    } catch {
        return "light";
    }
}

function App() {
    // URL form
    const [originalUrl, setOriginalUrl] = useState("");
    const [customAlias, setCustomAlias] = useState("");
    const [expirationOption, setExpirationOption] = useState("never");
    const [customExpiration, setCustomExpiration] = useState("");

    // Alias validation
    const [aliasStatus, setAliasStatus] = useState("idle");

    // Guest links
    const [links, setLinks] = useState(() => getGuestLinks());
    const [result, setResult] = useState(null);

    // Loading states
    const [loading, setLoading] = useState(false);
    const [deletingCode, setDeletingCode] = useState(null);

    // Analytics
    const [analyticsLoadingCode, setAnalyticsLoadingCode] = useState(null);
    const [analyticsTarget, setAnalyticsTarget] = useState(null);
    const [selectedAnalytics, setSelectedAnalytics] = useState(null);
    const [analyticsError, setAnalyticsError] = useState("");

    // Feedback
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Theme
    const [theme, setTheme] = useState(getInitialTheme);

    // Current time: refresh expiry status every 30 seconds
    const [now, setNow] = useState(() => Date.now());

    // Request controls
    const aliasRequestId = useRef(0);
    const analyticsRequestId = useRef(0);
    const analyticsController = useRef(null);
    const submissionInProgress = useRef(false);

    // Persist theme
    useEffect(() => {
        try {
            localStorage.setItem("linkly_theme", theme);
        } catch {
            // Theme remains available for the current session.
        }
    }, [theme]);

    const toggleTheme = () => {
        setTheme((current) =>
            current === "light" ? "dark" : "light"
        );
    };

    // Refresh expiry state periodically
    useEffect(() => {
        const timer = setInterval(() => {
            setNow(Date.now());
        }, 30000);

        return () => clearInterval(timer);
    }, []);

    // Check custom alias with debounce and cancellation
    useEffect(() => {
        const alias = customAlias.trim();
        const controller = new AbortController();
        const requestId = ++aliasRequestId.current;

        if (!alias) {
            setAliasStatus("idle");

            return () => controller.abort();
        }

        if (
            alias.length < 3 ||
            alias.length > 32 ||
            !/^[a-zA-Z0-9_-]+$/.test(alias)
        ) {
            setAliasStatus("invalid");

            return () => controller.abort();
        }

        setAliasStatus("checking");

        const timer = setTimeout(async () => {
            try {
                const data = await checkAliasAvailability(
                    alias,
                    controller.signal
                );

                if (requestId !== aliasRequestId.current) return;

                setAliasStatus(
                    data.available ? "available" : "taken"
                );
            } catch (err) {
                if (controller.signal.aborted) return;
                if (requestId !== aliasRequestId.current) return;

                setAliasStatus("error");
            }
        }, 400);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [customAlias]);

    // Create a short URL
    const handleShorten = async (event) => {
        event.preventDefault();

        if (submissionInProgress.current) return;

        const trimmedUrl = originalUrl.trim();
        const alias = customAlias.trim();

        setMessage("");
        setError("");

        if (!trimmedUrl) {
            setError("Please enter a URL.");
            return;
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(trimmedUrl);
        } catch {
            setError(
                "Please enter a valid URL, including https:// or http://."
            );
            return;
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            setError("Only HTTP and HTTPS URLs are allowed.");
            return;
        }

        if (alias && aliasStatus !== "available") {
            const aliasErrors = {
                taken: "This custom alias is already taken.",
                checking: "Please wait while we check your alias.",
                error: "Unable to check alias availability. Please try again.",
                invalid: "Please enter a valid custom alias.",
            };

            setError(
                aliasErrors[aliasStatus] ||
                "Please enter a valid and available custom alias."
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

            const duration = durations[expirationOption];

            if (!duration) {
                setError("Invalid expiration option.");
                return;
            }

            expiresAt = new Date(
                Date.now() + duration
            ).toISOString();
        }

        submissionInProgress.current = true;
        setLoading(true);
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

            setNow(Date.now());
        } catch (err) {
            setError(
                getApiErrorMessage(
                    err,
                    "Unable to create your short URL."
                ) || "Unable to create your short URL."
            );
        } finally {
            submissionInProgress.current = false;
            setLoading(false);
        }
    };

    // Copy a URL
    const handleCopy = async (shortUrl) => {
        try {
            await copyToClipboard(shortUrl);

            setMessage("Link copied to clipboard!");
            setError("");

            return true;
        } catch (err) {
            setMessage("");
            setError(
                err.message || "Unable to copy the link."
            );

            return false;
        }
    };

    // Open analytics
    const handleAnalytics = async (link) => {
        analyticsController.current?.abort();

        const controller = new AbortController();
        analyticsController.current = controller;

        const requestId = ++analyticsRequestId.current;

        setAnalyticsTarget(link);
        setAnalyticsLoadingCode(link.shortCode);
        setSelectedAnalytics(null);
        setAnalyticsError("");

        try {
            const data = await getUrlAnalytics(
                link.shortCode,
                link.managementToken,
                controller.signal
            );

            if (requestId !== analyticsRequestId.current) return;

            setSelectedAnalytics(data);
        } catch (err) {
            if (controller.signal.aborted) return;
            if (requestId !== analyticsRequestId.current) return;

            setAnalyticsError(
                getApiErrorMessage(
                    err,
                    "Unable to load analytics for this link."
                ) || "Unable to load analytics."
            );
        } finally {
            if (requestId === analyticsRequestId.current) {
                setAnalyticsLoadingCode(null);
            }
        }
    };

    // Close analytics
    const closeAnalytics = useCallback(() => {
        analyticsRequestId.current++;

        analyticsController.current?.abort();
        analyticsController.current = null;

        setAnalyticsTarget(null);
        setSelectedAnalytics(null);
        setAnalyticsError("");
        setAnalyticsLoadingCode(null);
    }, []);

    // Close analytics with Escape
    useEffect(() => {
        if (!analyticsTarget) return;

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                closeAnalytics();
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, [analyticsTarget, closeAnalytics]);

    // Abort analytics request on unmount
    useEffect(() => {
        return () => {
            analyticsController.current?.abort();
        };
    }, []);

    // Delete a link
    const handleDelete = async (link) => {
        if (!link?.shortCode || deletingCode) return;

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

            if (analyticsTarget?.shortCode === link.shortCode) {
                closeAnalytics();
            }

            setMessage("Short URL deleted successfully!");
        } catch (err) {
            setError(
                getApiErrorMessage(
                    err,
                    "Unable to delete this link."
                ) || "Unable to delete this link."
            );
        } finally {
            setDeletingCode(null);
        }
    };

    return (
        <div className="app" data-theme={theme}>
            <Navbar
                theme={theme}
                onToggleTheme={toggleTheme}
            />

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
                        <p className="success-message" role="status">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="error-message" role="alert">
                            {error}
                        </p>
                    )}
                </div>

                <div className="content-container">
                    <ResultCard
                        result={result}
                        onCopy={handleCopy}
                    />

                    <RecentLinks
                        links={links}
                        now={now}
                        onCopy={handleCopy}
                        onDelete={handleDelete}
                        onAnalytics={handleAnalytics}
                        deletingCode={deletingCode}
                        analyticsLoadingCode={analyticsLoadingCode}
                    />
                </div>
            </main>

            {/* Analytics modal */}
            {analyticsTarget && (
                <div
                    className="analytics-overlay"
                    onClick={closeAnalytics}
                    role="presentation"
                >
                    <div
                        className="analytics-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="analytics-modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="analytics-modal-topbar">
                            <div>
                                <span>LINKLY INSIGHTS</span>
                                <h2 id="analytics-modal-title">
                                    Link analytics
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={closeAnalytics}
                                aria-label="Close analytics"
                                className="analytics-modal-close"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        {analyticsLoadingCode === analyticsTarget.shortCode && (
                            <div className="analytics-loading-state">
                                <LoaderCircle
                                    size={34}
                                    className="spinner"
                                />

                                <h3>Loading your analytics</h3>

                                <p>
                                    Fetching click activity and link statistics...
                                </p>
                            </div>
                        )}

                        {analyticsError && (
                            <div className="analytics-modal-error">
                                <h3>Couldn't load analytics</h3>
                                <p>{analyticsError}</p>

                                <button
                                    type="button"
                                    onClick={() => handleAnalytics(analyticsTarget)}
                                >
                                    <RefreshCw size={16} />
                                    Try again
                                </button>
                            </div>
                        )}

                        {selectedAnalytics && (
                            <AnalyticsDashboard
                                analytics={selectedAnalytics}
                                onClose={closeAnalytics}
                            />
                        )}
                    </div>
                </div>
            )}

            <footer className="app-footer">
                <p>Made for sharing. No account required.</p>
                <p>© {new Date().getFullYear()} Linkly</p>
            </footer>
        </div>
    );
}

export default App;