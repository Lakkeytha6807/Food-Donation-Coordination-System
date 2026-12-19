import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Leaf,
  Compass,
  ShoppingBasket,
  ClipboardList,
  Route,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getReceiverRequests } from '../services/api';
import {
  findUnseenDeliveredRequests,
  markDeliveredRequestSeen
} from '../services/requestStatusHelper';
import DeliverySuccessModal from '../components/DeliverySuccessModal';

const RECEIVER_LINKS = [
  { to: '/receiver/dashboard', label: 'Discovery Hub', icon: Compass },
  { to: '/receiver/available-food', label: 'Available Food', icon: ShoppingBasket },
  { to: '/receiver/my-requests', label: 'My Requests', icon: ClipboardList },
  { to: '/receiver/track-requests', label: 'Track Pickup', icon: Route }
];

export default function ReceiverLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [deliveryQueue, setDeliveryQueue] = useState([]);
  const activeDeliveryIdRef = useRef('');
  const navigate = useNavigate();
  const location = useLocation();

  const activeDeliveryPopup = deliveryQueue[0] || null;

  const checkDeliveredNotifications = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await getReceiverRequests(user.id);
      const list = Array.isArray(res.data) ? res.data : [];
      const unseen = findUnseenDeliveredRequests(list, user.id);
      if (unseen.length > 0) {
        // Mark the currently displayed popup request as seen only when nothing is open yet
        if (!activeDeliveryIdRef.current) {
          markDeliveredRequestSeen(user.id, unseen[0]._id);
          activeDeliveryIdRef.current = String(unseen[0]._id);
        }
        setDeliveryQueue((prev) => {
          const existingIds = new Set(prev.map((item) => String(item._id)));
          const additions = unseen.filter((item) => !existingIds.has(String(item._id)));
          return additions.length > 0 ? [...prev, ...additions] : prev;
        });
      }
    } catch {
      // Keep UI quiet if background check fails transiently
    }
  }, [user?.id]);

  useEffect(() => {
    checkDeliveredNotifications();
  }, [checkDeliveredNotifications, location.pathname]);

  useEffect(() => {
    if (!user?.id) return undefined;
    const handleFocus = () => {
      if (document.visibilityState !== 'hidden') {
        checkDeliveredNotifications();
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);
    const intervalId = setInterval(() => {
      if (document.visibilityState !== 'hidden') {
        checkDeliveredNotifications();
      }
    }, 10000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
      clearInterval(intervalId);
    };
  }, [user?.id, checkDeliveredNotifications]);

  const handleCloseDeliveryPopup = () => {
    setDeliveryQueue((prev) => {
      const remaining = prev.slice(1);
      if (remaining[0] && user?.id) {
        markDeliveredRequestSeen(user.id, remaining[0]._id);
        activeDeliveryIdRef.current = String(remaining[0]._id);
      } else {
        activeDeliveryIdRef.current = '';
      }
      return remaining;
    });
  };

  const handleLogout = () => {
    setDeliveryQueue([]);
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="receiver-shell">
      <header className="receiver-topbar">
        <div className="container receiver-topbar-inner">
          <Link to="/receiver/dashboard" className="brand-logo">
            <span
              className="brand-badge"
              style={{
                background: 'var(--color-primary)',
                color: '#FFF9F2'
              }}
            >
              <Leaf size={20} />
            </span>
            <div>
              <span style={{ display: 'block', lineHeight: 1.1 }}>HarvestBridge</span>
              <span
                style={{
                  fontSize: '0.73rem',
                  fontFamily: 'var(--font-body)',
                  color: 'var(--color-accent-dark)',
                  fontWeight: 700
                }}
              >
                Receiver Discovery Hub
              </span>
            </div>
          </Link>

          <nav className={`receiver-pill-nav ${mobileOpen ? 'mobile-open' : ''}`}>
            {RECEIVER_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `receiver-nav-link ${isActive ? 'active' : ''}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="receiverActivePill"
                          className="receiver-active-pill"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span
                        style={{
                          position: 'relative',
                          zIndex: 1,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem'
                        }}
                      >
                        <Icon size={16} />
                        <span>{item.label}</span>
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
            <span
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: 'var(--color-text-muted)'
              }}
              className="hide-on-small"
            >
              {user?.email}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-sm"
            >
              <LogOut size={15} />
              Logout
            </button>
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation"
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>

      <main className="container receiver-main">
        <Outlet />
      </main>

      <DeliverySuccessModal
        request={activeDeliveryPopup}
        onClose={handleCloseDeliveryPopup}
      />
    </div>
  );
}
