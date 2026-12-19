import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Menu, X, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const dashboardPath =
    user?.role === 'donor' ? '/donor/dashboard' : '/receiver/dashboard';

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <header className="site-navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-badge">
            <Leaf size={22} />
          </span>
          <span>HarvestBridge</span>
        </Link>

        <nav className={`nav-links ${mobileOpen ? 'mobile-open' : ''}`}>
          <a href="/#how-it-works" className="nav-link" onClick={() => setMobileOpen(false)}>
            How It Works
          </a>
          <a href="/#roles" className="nav-link" onClick={() => setMobileOpen(false)}>
            Donors & Receivers
          </a>
          <a href="/#impact" className="nav-link" onClick={() => setMobileOpen(false)}>
            Impact
          </a>
          <a href="/#gallery" className="nav-link" onClick={() => setMobileOpen(false)}>
            Food Gallery
          </a>
        </nav>

        <div className={`nav-actions ${mobileOpen ? 'mobile-open' : ''}`}>
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="btn btn-primary btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard size={16} />
                My Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-accent btn-sm"
                onClick={() => setMobileOpen(false)}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
