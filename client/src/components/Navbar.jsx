
import { Link2 } from "lucide-react";

function Navbar() {
    return (
        <nav className="navbar">
            <a href="/" className="navbar-logo">
                <Link2 size={26} />
                <span>Linkly</span>
            </a>

            <div className="navbar-links">
                <a href="#shortener">Shorten URL</a>
                <a href="#recent-links">My Links</a>
            </div>
        </nav>
    );
}

export default Navbar;
