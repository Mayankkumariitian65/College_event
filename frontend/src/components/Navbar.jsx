
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="main-navbar">
      <div className="navbar-inner">

        {/* Logo */}
        <Link to="/" className="brand">
          <span className="brand-icon">C</span>
          <span>Campus<span className="brand-highlight">Events</span></span>
        </Link>

        {/* Navigation */}
        <nav className="nav-menu">
          <NavLink to="/" end className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }>
            Home
          </NavLink>

          {user?.role === "student" && (
            <>
              <NavLink to="/events" className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }>
                Explore Events
              </NavLink>

              <NavLink to="/my-registrations" className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }>
                My Registrations
              </NavLink>
            </>
          )}

          {(user?.role === "organizer" || user?.role === "admin") && (
            <>
              <NavLink to="/dashboard" className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }>
                Dashboard
              </NavLink>

              <NavLink to="/create-event" className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }>
                Create Event
              </NavLink>
            </>
          )}
        </nav>

        {/* User Section */}
        <div className="navbar-actions">
          {user ? (
            <>
              <div className="user-profile">
                <div className="user-avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                <div className="user-info">
                  <span className="user-greeting">Welcome back</span>
                  <span className="user-name">{user.name}</span>
                </div>
              </div>

              <button className="navbar-logout" onClick={handleLogout}>
                Logout <span>↗</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">Login</Link>
              <Link to="/register" className="nav-signup">Get Started</Link>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

export default Navbar;
