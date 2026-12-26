
import { ArrowRight, LoaderCircle } from "lucide-react";

function ShortenButton({ loading, disabled }) {
    return (
        <button
            type="submit"
            className="shorten-button"
            disabled={loading || disabled}
        >
            {loading ? (
                <>
                    <LoaderCircle className="spinner" size={18} />
                    Creating...
                </>
            ) : (
                <>
                    Shorten URL
                    <ArrowRight size={18} />
                </>
            )}
        </button>
    );
}

export default ShortenButton;
