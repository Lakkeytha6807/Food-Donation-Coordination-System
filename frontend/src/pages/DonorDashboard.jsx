import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  PlusCircle,
  Utensils,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  AlertCircle,
  BellRing,
  Building2,
  Package,
  CalendarClock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDonorDonations, getDonorRequests } from '../services/api';
import {
  getRequestFoodCategory,
  getRequestFoodName,
  getRequestUnit
} from '../services/requestStatusHelper';
import StatCard from '../components/StatCard';
import FoodCard, { formatDisplayDate } from '../components/FoodCard';
import FoodImage from '../components/FoodImage';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import LoadingAnimation from '../components/LoadingAnimation';
import { HarvestBasketIllustration } from '../components/FoodIllustrations';
import { PAGE_VISUALS } from '../assets/foodImages';

export default function DonorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [donRes, reqRes] = await Promise.all([
        getDonorDonations(user.id),
        getDonorRequests(user.id)
      ]);
      setDonations(Array.isArray(donRes.data) ? donRes.data : []);
      setRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your donor overview right now.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const totalDonations = donations.length;
  const availableDonations = donations.filter((d) => d.status === 'Available').length;
  const pendingRequests = requests.filter((r) => r.status === 'Pending').length;
  const approvedRequests = requests.filter((r) => r.status === 'Approved').length;

  const recentDonations = [...donations]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const recentRequests = [...requests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 3);

  const statusBreakdown = [
    {
      label: 'Available',
      count: availableDonations,
      color: '#4E9463'
    },
    {
      label: 'Requested',
      count: donations.filter((d) => d.status === 'Requested').length,
      color: '#E84E3B'
    },
    {
      label: 'Approved',
      count: donations.filter((d) => d.status === 'Approved').length,
      color: '#F4A340'
    },
    {
      label: 'Completed',
      count: donations.filter((d) => d.status === 'Completed').length,
      color: '#1F5439'
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Editorial Donor Hero */}
      <div className="editorial-hero-banner donor-theme">
        <div>
          <span
            className="badge"
            style={{
              background: '#FFFFFF',
              color: 'var(--color-accent-dark)',
              marginBottom: '0.85rem'
            }}
          >
            <Sparkles size={14} />
            Donor Kitchen Studio
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', marginBottom: '0.65rem' }}>
            Welcome back, {user?.email?.split('@')[0] || 'Food Hero'}!
          </h1>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 520, marginBottom: '1.5rem' }}>
            Every surplus dish or fresh crate you publish gives nearby shelters timely,
            nutritious meals while reducing food waste.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link to="/donor/add-food" className="btn btn-primary">
              <PlusCircle size={18} />
              Add Food Donation
            </Link>
            <Link to="/donor/requests" className="btn btn-outline">
              Review Requests ({pendingRequests})
            </Link>
          </div>
        </div>

        <div className="banner-arch-photo">
          <FoodImage
            src={PAGE_VISUALS.donorBanner}
            foodName="Donor Studio"
            category="Share Surplus"
            alt="Kitchen team preparing fresh meals"
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Loading your donation statistics..." />
      ) : (
        <>
          {/* Pending Request Notification Strip */}
          {pendingRequests > 0 && (
            <motion.div
              className="card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: 'var(--color-peach-soft)',
                borderColor: 'rgba(232, 78, 59, 0.28)',
                padding: '1.05rem 1.4rem',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    background: 'var(--color-accent)',
                    color: '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <BellRing size={19} />
                </span>
                <div>
                  <strong style={{ color: 'var(--color-text)', display: 'block' }}>
                    {pendingRequests} Pending Food{' '}
                    {pendingRequests === 1 ? 'Request' : 'Requests'} Waiting
                  </strong>
                  <span style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                    Review receiver organization details and approve or reject requests.
                  </span>
                </div>
              </div>
              <Link to="/donor/requests" className="btn btn-primary btn-sm">
                Manage Requests
                <ArrowRight size={15} />
              </Link>
            </motion.div>
          )}

          {/* Hairline Editorial Metric Ribbon */}
          <div className="metric-ribbon">
            <StatCard
              icon={Utensils}
              value={totalDonations}
              label="Total Donations"
              iconBg="#E4F3E8"
              iconColor="#1F5439"
            />
            <StatCard
              icon={CheckCircle2}
              value={availableDonations}
              label="Available Now"
              iconBg="#E4F3E8"
              iconColor="#1F6F46"
            />
            <StatCard
              icon={Clock}
              value={pendingRequests}
              label="Pending Requests"
              iconBg="#FFF4CC"
              iconColor="#B86A11"
            />
            <StatCard
              icon={Sparkles}
              value={approvedRequests}
              label="Approved Requests"
              iconBg="#FFE4CE"
              iconColor="#CC3A28"
            />
          </div>

          {/* Donation Lifecycle Bar */}
          {totalDonations > 0 && (
            <div className="card" style={{ padding: '1.45rem 1.65rem', marginBottom: '2rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.9rem'
                }}
              >
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>
                    Donation Status Overview
                  </h3>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    Live distribution across your {totalDonations} posted donations
                  </span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                  {statusBreakdown.map((item) => (
                    <span
                      key={item.label}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.83rem',
                        fontWeight: 700
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: item.color
                        }}
                      />
                      {item.label}: {item.count}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  height: 12,
                  borderRadius: 999,
                  background: 'var(--color-bg-alt)',
                  overflow: 'hidden',
                  display: 'flex'
                }}
              >
                {statusBreakdown.map((item) => {
                  const pct = (item.count / totalDonations) * 100;
                  if (pct === 0) return null;
                  return (
                    <motion.div
                      key={item.label}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      style={{ background: item.color, height: '100%' }}
                      title={`${item.label}: ${item.count}`}
                    />
                  );
                })}
              </div>
            </div>
          )}

          {/* Recent Donations */}
          <div className="page-header-bar" style={{ marginTop: '0.5rem' }}>
            <div>
              <span className="eyebrow">Freshly Listed</span>
              <h2 style={{ fontSize: '1.65rem', margin: '0.2rem 0 0.2rem' }}>
                Recent Food Donations
              </h2>
              <p>Your latest surplus listings shared with the community</p>
            </div>
            <Link to="/donor/my-donations" className="btn btn-outline btn-sm">
              Manage All Donations
              <ArrowRight size={15} />
            </Link>
          </div>

          {recentDonations.length === 0 ? (
            <EmptyState
              illustration="meal"
              title="No Donations Posted Yet"
              description="Start sharing your surplus meals, produce, or pantry items. It takes less than a minute to list your first donation."
              actionLabel="Post Your First Donation"
              actionTo="/donor/add-food"
              actionIcon={PlusCircle}
            />
          ) : (
            <div className="food-grid">
              {recentDonations.map((donation, idx) => (
                <FoodCard
                  key={donation._id}
                  donation={donation}
                  mode="donor"
                  index={idx}
                  onEdit={() =>
                    navigate('/donor/my-donations', { state: { editId: donation._id } })
                  }
                  onDelete={() =>
                    navigate('/donor/my-donations', { state: { deleteId: donation._id } })
                  }
                />
              ))}
            </div>
          )}

          {/* Recent Food Requests */}
          <div style={{ marginTop: '2.4rem' }}>
            <div className="page-header-bar">
              <div>
                <span className="eyebrow">Incoming Activity</span>
                <h2 style={{ fontSize: '1.55rem', margin: '0.2rem 0 0.2rem' }}>
                  Recent Food Requests
                </h2>
                <p>Latest requests submitted by community receivers for your donations</p>
              </div>
              <Link to="/donor/requests" className="btn btn-outline btn-sm">
                View All Requests
                <ArrowRight size={15} />
              </Link>
            </div>

            {recentRequests.length === 0 ? (
              <div className="card" style={{ padding: '1.6rem', textAlign: 'center' }}>
                <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                  No food requests received yet. Requests from receivers will appear here.
                </p>
              </div>
            ) : (
              <div className="stack-list">
                {recentRequests.map((req) => (
                  <div key={req._id} className="card request-row-card">
                    <FoodImage
                      className="request-thumb"
                      foodName={getRequestFoodName(req)}
                      category={getRequestFoodCategory(req, 'Donation')}
                    />
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.55rem',
                          marginBottom: '0.35rem'
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
                          {getRequestFoodName(req)}
                        </h3>
                        <StatusBadge status={req.status} />
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '0.45rem 1.2rem',
                          fontSize: '0.86rem',
                          color: 'var(--color-text-muted)'
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Building2 size={14} color="var(--color-primary)" />
                          {req.receiver?.organizationName || req.receiver?.name || 'Receiver'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          <Package size={14} color="var(--color-accent)" />
                          {req.requestedQuantity} {getRequestUnit(req)}
                        </span>
                        {req.createdAt && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <CalendarClock size={14} color="var(--color-secondary)" />
                            {formatDisplayDate(req.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>
                    <Link to="/donor/requests" className="btn btn-secondary btn-sm">
                      Review
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div
            className="card"
            style={{
              marginTop: '2.2rem',
              padding: '1.5rem 1.85rem',
              background: 'var(--color-pastel-green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.2rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
              <HarvestBasketIllustration size={76} />
              <div>
                <h3 style={{ marginBottom: '0.2rem', fontSize: '1.22rem' }}>
                  Update Approved Pickup Progress
                </h3>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                  Move approved donations from Ready for Pickup to Picked Up and
                  Delivered on your tracking timeline.
                </p>
              </div>
            </div>
            <Link to="/donor/tracking" className="btn btn-primary btn-sm">
              Open Food Tracking
              <ArrowRight size={15} />
            </Link>
          </div>
        </>
      )}
    </motion.div>
  );
}
