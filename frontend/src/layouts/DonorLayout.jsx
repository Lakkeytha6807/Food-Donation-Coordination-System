import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  UtensilsCrossed,
  Inbox,
  Truck,
  Menu
} from 'lucide-react';
import DashboardSidebar from '../components/DashboardSidebar';
import { useAuth } from '../context/AuthContext';

const DONOR_LINKS = [
  { to: '/donor/dashboard', label: 'Donor Overview', icon: LayoutDashboard },
  { to: '/donor/add-food', label: 'Add Food Donation', icon: PlusCircle },
  { to: '/donor/my-donations', label: 'My Donations', icon: UtensilsCrossed },
  { to: '/donor/requests', label: 'Manage Requests', icon: Inbox },
  { to: '/donor/tracking', label: 'Food Tracking', icon: Truck }
];

export default function DonorLayout() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="donor-shell">
      <DashboardSidebar
        title="HarvestBridge"
        subtitle="Donor Studio"
        links={DONOR_LINKS}
        userEmail={user?.email}
        userRole="Donor"
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="donor-main">
        <div className="donor-mobile-header">
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: '1.15rem',
              color: 'var(--color-text)'
            }}
          >
            HarvestBridge Donor Studio
          </span>
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen(true)}
            aria-label="Open donor menu"
          >
            <Menu size={22} />
          </button>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
