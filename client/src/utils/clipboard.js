
export const copyToClipboard = async (text) => {
    if (!text) {
        throw new Error("Nothing to copy");
    }

    if (!navigator.clipboard) {
        throw new Error("Clipboard is not supported by this browser");
    }

    await navigator.clipboard.writeText(text);
};
