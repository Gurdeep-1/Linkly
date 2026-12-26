
import { Link, Clock, AtSign } from "lucide-react";
import ShortenButton from "./ShortenButton";

function URLInput({
    value,
    onChange,
    onSubmit,
    loading,
    customAlias,
    onCustomAliasChange,
    expirationOption,
    onExpirationOptionChange,
    customExpiration,
    onCustomExpirationChange,
    aliasStatus,
}) {
    const aliasMessages = {
        idle: "",
        checking: "Checking availability...",
        available: "This alias is available!",
        taken: "This alias is already taken.",
        invalid: "Use 3–32 letters, numbers, hyphens or underscores.",
        error: "Unable to check alias availability.",
    };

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

            <div className="optional-url-settings">
                <div className="optional-field">
                    <label htmlFor="custom-alias">
                        <AtSign size={16} />
                        Custom alias (optional)
                    </label>

                    <input
                        id="custom-alias"
                        type="text"
                        placeholder="my-custom-link"
                        value={customAlias}
                        onChange={(e) =>
                            onCustomAliasChange(e.target.value)
                        }
                        minLength={3}
                        maxLength={32}
                        autoComplete="off"
                    />

                    {aliasMessages[aliasStatus] && (
                        <p
                            className={`alias-status ${aliasStatus}`}
                            aria-live="polite"
                        >
                            {aliasMessages[aliasStatus]}
                        </p>
                    )}
                </div>

                <div className="optional-field">
                    <label htmlFor="expiration-option">
                        <Clock size={16} />
                        Link expiration
                    </label>

                    <select
                        id="expiration-option"
                        value={expirationOption}
                        onChange={(e) =>
                            onExpirationOptionChange(e.target.value)
                        }
                    >
                        <option value="never">Never expire</option>
                        <option value="1hour">After 1 hour</option>
                        <option value="1day">After 1 day</option>
                        <option value="7days">After 7 days</option>
                        <option value="30days">After 30 days</option>
                        <option value="custom">Custom date and time</option>
                    </select>
                </div>

                {expirationOption === "custom" && (
                    <div className="optional-field">
                        <label htmlFor="custom-expiration">
                            Select expiration date and time
                        </label>

                        <input
                            id="custom-expiration"
                            type="datetime-local"
                            value={customExpiration}
                            onChange={(e) =>
                                onCustomExpirationChange(e.target.value)
                            }
                            min={new Date(Date.now() + 60000)
                                .toISOString()
                                .slice(0, 16)}
                        />
                    </div>
                )}
            </div>

            <ShortenButton
                loading={loading}
                disabled={!value.trim()}
            />
        </form>
    );
}

export default URLInput;