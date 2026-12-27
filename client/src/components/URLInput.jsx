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
    invalid: "Please enter a valid alias.",
    error: "Unable to check alias availability.",
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(event);
  };

  return (
    <form className="url-form" onSubmit={handleSubmit}>
      {/* Original URL */}
      <div className="url-field">
        <label className="url-field-label" htmlFor="original-url">
          <Link size={19} />
          Your long URL
        </label>

        <div className="url-input-wrapper">
          <input
            id="original-url"
            type="url"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="https://example.com/your/very/long/url"
            required
            autoComplete="url"
          />
        </div>
      </div>

      {/* Optional settings */}
      <div className="optional-url-settings">
        {/* Custom alias */}
        <div className="optional-field">
          <label className="url-field-label" htmlFor="custom-alias">
            <AtSign size={19} />
            Custom alias (optional)
          </label>

          <div className="url-input-wrapper">
            <input
              id="custom-alias"
              type="text"
              value={customAlias}
              onChange={(event) =>
                onCustomAliasChange(event.target.value)
              }
              placeholder="my-custom-link"
              autoComplete="off"
              maxLength={32}
            />
          </div>

          {aliasStatus !== "idle" && (
            <p
              className={`alias-status alias-status-${aliasStatus}`}
              aria-live="polite"
            >
              {aliasMessages[aliasStatus]}
            </p>
          )}
        </div>

        {/* Expiration */}
        <div className="optional-field">
          <label className="url-field-label" htmlFor="expiration-option">
            <Clock size={19} />
            Link expiration
          </label>

          <div className="url-input-wrapper">
            <select
              id="expiration-option"
              value={expirationOption}
              onChange={(event) =>
                onExpirationOptionChange(event.target.value)
              }
            >
              <option value="never">Never expires</option>
              <option value="1hour">After 1 hour</option>
              <option value="1day">After 1 day</option>
              <option value="7days">After 7 days</option>
              <option value="30days">After 30 days</option>
              <option value="custom">Custom date and time</option>
            </select>
          </div>

          {expirationOption === "custom" && (
            <div className="custom-expiration">
              <input
                type="datetime-local"
                value={customExpiration}
                onChange={(event) =>
                  onCustomExpirationChange(event.target.value)
                }
                aria-label="Choose custom expiration date and time"
              />
            </div>
          )}
        </div>
      </div>

      {/* Submit */}
      <div className="url-submit-wrapper">
        <ShortenButton
          loading={loading}
          disabled={!value.trim()}
        />
      </div>
    </form>
  );
}

export default URLInput;