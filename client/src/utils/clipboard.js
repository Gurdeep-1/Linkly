
export const copyToClipboard = async (text) => {
    if (typeof text !== "string" || !text.trim()) {
        throw new Error("Nothing to copy.");
    }

    // Modern clipboard API
    if (
        typeof navigator !== "undefined" &&
        navigator.clipboard?.writeText
    ) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Try the fallback below.
        }
    }

    // Legacy fallback for supported browsers
    if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");

        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";

        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        let copied = false;

        try {
            copied = document.execCommand("copy");
        } catch {
            copied = false;
        } finally {
            textarea.remove();
        }

        if (copied) {
            return true;
        }
    }

    throw new Error(
        "Unable to copy automatically. Please copy the link manually."
    );
};