
import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

// Create a shortened URL
export const createShortUrl = async ({
    originalUrl,
    customAlias = null,
    expiresAt = null,
    signal,
}) => {
    const response = await api.post(
        "/urls",
        {
            originalUrl,
            customAlias: customAlias || null,
            expiresAt,
        },
        { signal }
    );

    return response.data.data;
};

// Check custom alias availability
export const checkAliasAvailability = async (alias, signal) => {
    const response = await api.get(
        `/urls/check/${encodeURIComponent(alias)}`,
        { signal }
    );

    return response.data.data;
};

// Delete a shortened URL
export const deleteShortUrl = async (
    shortCode,
    managementToken,
    signal
) => {
    const response = await api.delete(
        `/urls/${encodeURIComponent(shortCode)}`,
        {
            signal,
            headers: {
                "x-management-token": managementToken,
            },
        }
    );

    return response.status === 204;
};

// Get analytics for a guest URL
export const getUrlAnalytics = async (
    shortCode,
    managementToken,
    signal
) => {
    const response = await api.get(
        `/urls/${encodeURIComponent(shortCode)}/analytics`,
        {
            signal,
            headers: {
                "x-management-token": managementToken,
            },
        }
    );

    return response.data.data;
};

// Consistent user-facing API error messages
export const getApiErrorMessage = (
    error,
    fallback = "Something went wrong. Please try again."
) => {
    if (axios.isCancel(error) || error.code === "ERR_CANCELED") {
        return null;
    }

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
        return "The request took too long. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Check your connection and try again.";
    }

    return (
        error.response.data?.message ||
        error.response.data?.error ||
        fallback
    );
};