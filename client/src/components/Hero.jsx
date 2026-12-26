
import { ShieldCheck, Zap, Globe } from "lucide-react";
import URLInput from "./URLInput";

function Hero({ value, onChange, onSubmit, loading }) {
    return (
        <section className="hero-section">
            <div className="hero-badge">
                <Zap size={15} />
                Simple. Fast. Free.
            </div>

            <h1>
                Short links.
                <br />
                <span>Big possibilities.</span>
            </h1>

            <p className="hero-description">
                Transform long URLs into short, shareable links.
                No account required.
            </p>

            <URLInput
                value={value}
                onChange={onChange}
                onSubmit={onSubmit}
                loading={loading}
            />

            <div className="hero-features">
                <span>
                    <ShieldCheck size={16} />
                    No registration
                </span>

                <span>
                    <Zap size={16} />
                    Fast redirects
                </span>

                <span>
                    <Globe size={16} />
                    Share anywhere
                </span>
            </div>
        </section>
    );
}

export default Hero;
