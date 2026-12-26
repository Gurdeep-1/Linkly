
const STORAGE_KEY = "linkly_guest_links";
const MAX_RECENT_LINKS = 20;

// Get all recently created guest links
export const getGuestLinks = () => {
    try {
        const storedLinks = localStorage.getItem(STORAGE_KEY);

        if (!storedLinks) {
            return [];
        }

        const links = JSON.parse(storedLinks);

        return Array.isArray(links) ? links : [];
    } catch (error) {
        console.error("Unable to read guest links:", error);
        return [];
    }
};

// Save a newly created guest link
export const saveGuestLink = (link) => {
    try {
        const existingLinks = getGuestLinks();

        // Avoid duplicate entries for the same short code
        const updatedLinks = existingLinks.filter(
            (item) => item.shortCode !== link.shortCode
        );

        // Add the newest link at the beginning
        updatedLinks.unshift({
            shortCode: link.shortCode,
            shortUrl: link.shortUrl,
            originalUrl: link.originalUrl,
            managementToken: link.managementToken,
            createdAt: link.createdAt,
            expiresAt: link.expiresAt ?? null,
        });

        // Keep only the latest 20 links
        const recentLinks = updatedLinks.slice(
            0,
            MAX_RECENT_LINKS
        );

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(recentLinks)
        );

        return true;
    } catch (error) {
        console.error("Unable to save guest link:", error);
        return false;
    }
};

// Remove a guest link from browser history
export const removeGuestLink = (shortCode) => {
    try {
        const updatedLinks = getGuestLinks().filter(
            (link) => link.shortCode !== shortCode
        );

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updatedLinks)
        );

        return true;
    } catch (error) {
        console.error("Unable to remove guest link:", error);
        return false;
    }
};

// Clear all guest link history from this browser
export const clearGuestLinks = () => {
    try {
        localStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error("Unable to clear guest links:", error);
        return false;
    }
};
