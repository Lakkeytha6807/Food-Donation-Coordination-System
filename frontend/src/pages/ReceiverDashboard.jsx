import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingBasket,
  ClipboardList,
  CheckCircle2,
  Clock,
  ArrowRight,
  Compass,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAvailableDonations, getReceiverRequests } from '../services/api';
import {
  getAvailableQuantity,
  getRequestFoodCategory,
  getRequestFoodName,
  getRequestUnit
} from '../services/requestStatusHelper';
import StatCard from '../components/StatCard';
import FoodCard from '../components/FoodCard';
import FoodImage from '../components/FoodImage';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import RequestFoodModal from '../components/RequestFoodModal';
import LoadingAnimation from '../components/LoadingAnimation';
import { WarmMealIllustration } from '../components/FoodIllustrations';
import { PAGE_VISUALS } from '../assets/foodImages';

export default function ReceiverDashboard() {
  const { user } = useAuth();
  const [availableFood, setAvailableFood] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  const loadDiscoveryHub = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const [availRes, reqRes] = await Promise.all([
        getAvailableDonations(),
        getReceiverRequests(user.id)
      ]);
      const rawAvail = Array.isArray(availRes.data) ? availRes.data : [];
      const nowMs = Date.now();
      setAvailableFood(
        rawAvail.filter(
          (d) =>
            d.status === 'Available' &&
            getAvailableQuantity(d) > 0 &&
            (!d.expiryDate || new Date(d.expiryDate).getTime() > nowMs)
        )
      );
      setMyRequests(Array.isArray(reqRes.data) ? reqRes.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not load food discovery highlights.'
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDiscoveryHub();
  }, [loadDiscoveryHub]);

  const totalRequests = myRequests.length;
  const approvedRequests = myRequests.filter((r) => r.status === 'Approved').length;
  const pendingRequests = myRequests.filter((r) => r.status === 'Pending').length;
  const highlightGridItems = availableFood.slice(0, 3);
  const recentRequests = [...myRequests]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Receiver Editorial Market Hero */}
      <div className="editorial-hero-banner receiver-theme">
        <div>
          <span className="badge badge-available" style={{ marginBottom: '0.85rem' }}>
            <Compass size={14} />
            Community Food Discovery
          </span>
          <h1
            style={{
              fontSize: 'clamp(1.75rem, 3.2vw, 2.55rem)',
              color: 'var(--color-primary)',
              marginBottom: '0.65rem'
            }}
          >
            Welcome, {user?.email?.split('@')[0] || 'Community Partner'}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', maxWidth: 520, marginBottom: '1.5rem' }}>
            Explore freshly posted surplus meals, bakery loaves, and farm produce ready
            for timely pickup near your community.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link to="/receiver/available-food" className="btn btn-primary">
              <ShoppingBasket size={18} />
              Discover Available Food ({availableFood.length})
            </Link>
            <Link to="/receiver/track-requests" className="btn btn-outline">
              Track My Pickups
            </Link>
          </div>
        </div>

        <div className="banner-arch-photo">
          <FoodImage
            src={PAGE_VISUALS.receiverBanner}
            foodName="Food Discovery"
            category="Community Pantry"
            alt="Fresh fruits and vegetables at a community food hub"
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {toastMsg && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{toastMsg}</span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Discovering fresh surplus food near you..." />
      ) : (
        <>
          {/* Hairline Editorial Metric Strip */}
          <div className="metric-ribbon">
            <StatCard
              icon={Sparkles}
              value={availableFood.length}
              label="Available Now"
              iconBg="#E4F3E8"
              iconColor="#1F5439"
            />
            <StatCard
              icon={ClipboardList}
              value={totalRequests}
              label="Total Requests"
              iconBg="#FDEBE8"
              iconColor="#CC3A28"
            />
            <StatCard
              icon={CheckCircle2}
              value={approvedRequests}
              label="Approved Requests"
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
          </div>

          {/* Featured Spotlight Rescue */}
          <div className="page-header-bar">
            <div>
              <span className="eyebrow">Fresh Highlights</span>
              <h2
                style={{
                  fontSize: '1.65rem',
                  color: 'var(--color-primary)',
                  margin: '0.2rem 0 0.2rem'
                }}
              >
                Today&apos;s Surplus Food Spotlight
              </h2>
              <p>Non-expired listings ready for immediate request</p>
            </div>
            <Link to="/receiver/available-food" className="btn btn-secondary btn-sm">
              Explore All Listings
              <ArrowRight size={15} />
            </Link>
          </div>

          {highlightGridItems.length === 0 ? (
            <EmptyState
              illustration="basket"
              title="No Surplus Food Available Right Now"
              description="All current listings have been claimed or expired. Check back shortly as local donors add fresh meals throughout the day."
            />
          ) : (
            <div className="food-grid">
              {highlightGridItems.map((donation, idx) => (
                <FoodCard
                  key={donation._id}
                  donation={donation}
                  mode="receiver"
                  receiverRequests={myRequests}
                  index={idx}
                  onRequest={setSelectedDonation}
                />
              ))}
            </div>
          )}

          {/* Recent Requests Snapshot */}
          {recentRequests.length > 0 && (
            <div style={{ marginTop: '2.4rem' }}>
              <div className="page-header-bar">
                <div>
                  <span className="eyebrow">Your Activity</span>
                  <h2
                    style={{
                      fontSize: '1.5rem',
                      color: 'var(--color-primary)',
                      margin: '0.2rem 0 0'
                    }}
                  >
                    Recent Food Requests
                  </h2>
                </div>
                <Link to="/receiver/my-requests" className="btn btn-outline btn-sm">
                  View All Requests
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="stack-list">
                {recentRequests.map((req) => (
                  <div key={req._id} className="card request-row-card">
                    <FoodImage
                      className="request-thumb"
                      foodName={getRequestFoodName(req)}
                      category={getRequestFoodCategory(req, 'Request')}
                    />
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '0.6rem',
                          marginBottom: '0.35rem'
                        }}
                      >
                        <h3 style={{ margin: 0, fontSize: '1.15rem' }}>
                          {getRequestFoodName(req)}
                        </h3>
                        <StatusBadge status={req.status} />
                        <StatusBadge status={req.trackingStatus || 'Not Started'} />
                      </div>
                      <span style={{ fontSize: '0.88rem', color: 'var(--color-text-muted)' }}>
                        Requested {req.requestedQuantity} {getRequestUnit(req)}
                      </span>
                    </div>
                    <Link to="/receiver/track-requests" className="btn btn-secondary btn-sm">
                      Track
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tracking Callout Banner */}
          <div
            className="card"
            style={{
              marginTop: '2.2rem',
              padding: '1.5rem 1.85rem',
              background: 'var(--color-peach)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.2rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
              <WarmMealIllustration size={74} />
              <div>
                <h3 style={{ marginBottom: '0.2rem', fontSize: '1.25rem' }}>
                  Follow Your Pickup in Real Time
                </h3>
                <p style={{ margin: 0, color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                  Watch every approved request progress from Ready for Pickup to Picked
                  Up and Delivered.
                </p>
              </div>
            </div>
            <Link to="/receiver/track-requests" className="btn btn-primary btn-sm">
              Track My Requests
              <ArrowRight size={15} />
            </Link>
          </div>
        </>
      )}

      <RequestFoodModal
        donation={selectedDonation}
        onClose={() => setSelectedDonation(null)}
        onSuccess={(msg, createdRequest) => {
          setToastMsg(msg);
          if (createdRequest) {
            setMyRequests((prev) => [createdRequest, ...prev]);
          }
          loadDiscoveryHub();
        }}
      />
    </motion.div>
  );
}
