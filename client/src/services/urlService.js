
import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

// Create a shortened URL
export const createShortUrl = async ({
    originalUrl,
    customAlias = null,
    expiresAt = null,
}) => {
    const response = await api.post("/urls", {
        originalUrl,
        customAlias: customAlias || null,
        expiresAt,
    });

    return response.data.data;
};

// Check custom alias availability
export const checkAliasAvailability = async (alias) => {
    const response = await api.get(
        `/urls/check/${encodeURIComponent(alias)}`
    );

    return response.data.data;
};

// Delete a shortened URL
export const deleteShortUrl = async (shortCode, managementToken) => {
    const response = await api.delete(`/urls/${shortCode}`, {
        headers: {
            "x-management-token": managementToken,
        },
    });

    return response.status === 204;
};

// Get analytics for a guest URL
export const getUrlAnalytics = async (shortCode, managementToken) => {
    const response = await api.get(
        `/urls/${encodeURIComponent(shortCode)}/analytics`,
        {
            headers: {
                "x-management-token": managementToken,
            },
        }
    );

    return response.data.data;
};
