import URLInput from "./URLInput";

function Hero(props) {
  return (
    <section className="hero" id="shortener">
      <div className="hero-content">
        <div className="hero-badge">
          <span className="hero-badge-dot" />
          Simple, fast and free URL shortening
        </div>

        <h1 className="hero-title">
          Short links.
          <br />
          <span>Big possibilities.</span>
        </h1>

        <p className="hero-description">
          Turn long, messy URLs into clean, memorable links.
          Share them anywhere and track how they perform.
        </p>

        <div className="hero-form-container">
          <URLInput {...props} />
        </div>

        <div className="hero-features">
          <div className="hero-feature">
            <span className="hero-feature-icon">✓</span>
            No registration required
          </div>

          <div className="hero-feature">
            <span className="hero-feature-icon">↗</span>
            Fast redirects
          </div>

          <div className="hero-feature">
            <span className="hero-feature-icon">⌁</span>
            Link analytics
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;