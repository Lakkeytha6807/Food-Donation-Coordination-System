import { NavLink, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, LogOut, Home, X } from 'lucide-react';

export default function DashboardSidebar({
  title,
  subtitle,
  links = [],
  userEmail,
  userRole,
  onLogout,
  mobileOpen,
  onCloseMobile
}) {
  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseMobile}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <aside className={`donor-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div>
          <div className="sidebar-brand" style={{ justifyContent: 'space-between' }}>
            <Link
              to="/"
              style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
              onClick={onCloseMobile}
            >
              <span
                className="brand-badge"
                style={{
                  background: 'var(--color-accent)',
                  color: '#ffffff',
                  width: 40,
                  height: 40
                }}
              >
                <Leaf size={20} />
              </span>
              <div>
                <span className="sidebar-brand-title">{title}</span>
                <span className="sidebar-brand-sub">{subtitle}</span>
              </div>
            </Link>
            {mobileOpen && (
              <button
                type="button"
                onClick={onCloseMobile}
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: 10,
                  color: 'var(--color-text)',
                  padding: 6,
                  cursor: 'pointer'
                }}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <nav className="sidebar-nav">
            {links.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="donorActivePill"
                          className="sidebar-active-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="sidebar-link-content">
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div className="sidebar-user-box">
            <span
              style={{
                fontSize: '0.72rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: 'var(--color-accent-dark)',
                fontWeight: 800
              }}
            >
              {userRole} Studio
            </span>
            <p
              style={{
                margin: '0.2rem 0 0',
                fontSize: '0.86rem',
                color: 'var(--color-text)',
                fontWeight: 600,
                wordBreak: 'break-word'
              }}
            >
              {userEmail || 'Signed in'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Link
              to="/"
              className="btn btn-outline btn-sm"
              style={{ flex: 1 }}
            >
              <Home size={15} />
              Home
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="btn btn-danger btn-sm"
              style={{ flex: 1 }}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
