
import { Link } from "lucide-react";
import ShortenButton from "./ShortenButton";

function URLInput({ value, onChange, onSubmit, loading }) {
    return (
        <form
            id="shortener"
            className="url-form"
            onSubmit={onSubmit}
            noValidate
        >
            <div className="url-input-wrapper">
                <Link size={20} />

                <input
                    type="text"
                    placeholder="Paste your long URL here..."
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required
                />
            </div>

            <ShortenButton
                loading={loading}
                disabled={!value.trim()}
            />
        </form>
    );
}

export default URLInput;
