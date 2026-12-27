
import { Link2, Sun, Moon } from "lucide-react";

function Navbar({ theme, onToggleTheme }) {
    return (
        <nav className="navbar">
            <a href="/" className="navbar-logo">
                <Link2 size={26} />
                <span>Linkly</span>
            </a>

            <div className="navbar-links">
                <a href="#shortener">Shorten URL</a>
                <a href="#recent-links">My Links</a>

                <button
                    type="button"
                    className="theme-toggle"
                    onClick={onToggleTheme}
                    aria-label={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                    title={
                        theme === "dark"
                            ? "Switch to light mode"
                            : "Switch to dark mode"
                    }
                >
                    {theme === "dark" ? (
                        <Sun size={19} />
                    ) : (
                        <Moon size={19} />
                    )}
                </button>
            </div>
        </nav>
    );
}

export default Navbar;