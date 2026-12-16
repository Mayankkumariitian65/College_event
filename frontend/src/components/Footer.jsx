
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="simple-footer">
      <div className="simple-footer-inner">
        <Link to="/" className="simple-footer-logo">
          Campus<span>Events</span>
        </Link>

        <p>
          Making college events easier to discover and manage.
        </p>

        <div className="simple-footer-bottom">
          <span>
            © {new Date().getFullYear()} CampusEvents. All rights reserved.
          </span>
          <span>Made for Campus Communities ❤️</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
