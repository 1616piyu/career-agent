import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  /*
   * Career Agent uses "career_agent_token" as the main
   * authentication key.
   *
   * "token" is kept as a fallback so older sessions
   * do not suddenly appear logged out.
   */
  const token =
    localStorage.getItem("career_agent_token") ||
    localStorage.getItem("token");

  const isAuthenticated = Boolean(token);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("career_agent_token");
    localStorage.removeItem("token");

    closeMenu();

    navigate("/login", {
      replace: true,
    });
  };

  return (
    <header className="ca-navbar">
      <div className="ca-navbar-inner">

        {/* Brand */}
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="ca-brand"
          onClick={closeMenu}
        >
          <span className="ca-brand-icon">
            ✦
          </span>

          <span className="ca-brand-text">
            <strong>Career Agent</strong>
            <small>AI Career Intelligence</small>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="ca-desktop-nav">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={
                  isActive("/dashboard")
                    ? "active"
                    : ""
                }
              >
                Dashboard
              </Link>

              <Link
                to="/jobs/analyze"
                className={
                  isActive("/jobs/analyze")
                    ? "active"
                    : ""
                }
              >
                Analyze Job
              </Link>

              <Link
                to="/resume"
                className={
                  isActive("/resume")
                    ? "active"
                    : ""
                }
              >
                Resume
              </Link>

              <Link
                to="/profile"
                className={
                  isActive("/profile")
                    ? "active"
                    : ""
                }
              >
                Profile
              </Link>

              <button
                type="button"
                className="ca-logout-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={
                  isActive("/login")
                    ? "active"
                    : ""
                }
              >
                Sign in
              </Link>

              <Link
                to="/register"
                className="ca-get-started"
              >
                Get Started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="ca-mobile-menu-button"
          onClick={() =>
            setMenuOpen((current) => !current)
          }
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "×" : "☰"}
        </button>
      </div>

      {/* Mobile Navigation */}
      {menuOpen && (
        <div className="ca-mobile-menu">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className={
                  isActive("/dashboard")
                    ? "active"
                    : ""
                }
                onClick={closeMenu}
              >
                <span>⌂</span>
                Dashboard
              </Link>

              <Link
                to="/jobs/analyze"
                className={
                  isActive("/jobs/analyze")
                    ? "active"
                    : ""
                }
                onClick={closeMenu}
              >
                <span>✦</span>
                Analyze Job
              </Link>

              <Link
                to="/resume"
                className={
                  isActive("/resume")
                    ? "active"
                    : ""
                }
                onClick={closeMenu}
              >
                <span>▣</span>
                Resume
              </Link>

              <Link
                to="/profile"
                className={
                  isActive("/profile")
                    ? "active"
                    : ""
                }
                onClick={closeMenu}
              >
                <span>◉</span>
                Profile
              </Link>

              <button
                type="button"
                className="ca-mobile-logout"
                onClick={handleLogout}
              >
                <span>↪</span>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
              >
                Sign in
              </Link>

              <Link
                to="/register"
                className="ca-mobile-get-started"
                onClick={closeMenu}
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}