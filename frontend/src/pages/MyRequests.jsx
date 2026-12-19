import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Package,
  MapPin,
  CalendarClock,
  Clock,
  Truck,
  AlertCircle,
  ShoppingBasket,
  User,
  Phone
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getReceiverRequests } from '../services/api';
import {
  getRequestFoodCategory,
  getRequestFoodName,
  getRequestPickupLocation,
  getRequestUnit
} from '../services/requestStatusHelper';
import FoodImage from '../components/FoodImage';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import { formatDisplayDate } from '../components/FoodCard';
import LoadingAnimation from '../components/LoadingAnimation';

const EMPTY_STATE_BY_FILTER = {
  All: {
    title: 'No Food Requests Yet',
    description:
      "You haven't requested any food donations yet. Browse available food to place your first request."
  },
  Pending: {
    title: 'No Pending Requests',
    description: 'You have no pending food requests awaiting donor approval right now.'
  },
  Approved: {
    title: 'No Approved Requests',
    description: 'You have no approved food requests currently awaiting pickup or delivery.'
  },
  Rejected: {
    title: 'No Rejected Requests',
    description: 'None of your food requests have been rejected.'
  },
  Completed: {
    title: 'No Completed Requests',
    description: 'Completed food deliveries will appear here once your approved requests are delivered.'
  }
};

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchMyRequests = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await getReceiverRequests(user.id);
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your requests.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    fetchMyRequests();
  }, [fetchMyRequests]);

  const filtered = requests.filter(
    (req) => statusFilter === 'All' || req.status === statusFilter
  );

  const emptyStateConfig = EMPTY_STATE_BY_FILTER[statusFilter] || EMPTY_STATE_BY_FILTER.All;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <span className="eyebrow">Request History</span>
          <h1 style={{ marginTop: '0.2rem' }}>My Food Requests</h1>
          <p>Review all food requests you have submitted and their current statuses.</p>
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 170 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Loading your food requests..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          illustration="meal"
          title={emptyStateConfig.title}
          description={emptyStateConfig.description}
          actionLabel="Browse Available Food"
          actionTo="/receiver/available-food"
          actionIcon={ShoppingBasket}
        />
      ) : (
        <div className="stack-list">
          {filtered.map((req, idx) => (
            <motion.div
              key={req._id}
              className="card request-row-card"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.25) }}
            >
              <FoodImage
                className="request-thumb"
                foodName={getRequestFoodName(req)}
                category={getRequestFoodCategory(req, 'Request')}
              />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '0.6rem'
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.22rem' }}>
                    {getRequestFoodName(req)}
                  </h3>
                  <StatusBadge status={req.status} />
                  <StatusBadge
                    status={req.trackingStatus || 'Not Started'}
                    icon={Truck}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.6rem 1.4rem',
                    fontSize: '0.88rem',
                    color: 'var(--color-text-muted)'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Package size={15} color="var(--color-primary)" />
                    Requested:{' '}
                    <strong>
                      {req.requestedQuantity} {getRequestUnit(req)}
                    </strong>
                  </span>
                  {req.createdAt && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Clock size={15} color="var(--color-accent)" />
                      Requested on: {formatDisplayDate(req.createdAt)}
                    </span>
                  )}
                  {(req.donation?.category || req.foodCategory) && (
                    <span>Category: {req.donation?.category || req.foodCategory}</span>
                  )}
                  {getRequestPickupLocation(req) && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={15} color="var(--color-secondary)" />
                      {getRequestPickupLocation(req)}
                    </span>
                  )}
                  {req.donation?.expiryDate && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <CalendarClock size={15} color="var(--color-secondary)" />
                      Expires: {formatDisplayDate(req.donation.expiryDate)}
                    </span>
                  )}
                  {req.donation?.donor && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <User size={15} color="var(--color-primary)" />
                      Donor:{' '}
                      <strong>
                        {req.donation.donor.organizationName || req.donation.donor.name}
                      </strong>
                    </span>
                  )}
                  {req.donation?.donor?.phone && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Phone size={14} color="var(--color-text-muted)" />
                      {req.donation.donor.phone}
                    </span>
                  )}
                </div>
              </div>

              {req.status === 'Approved' || req.status === 'Completed' ? (
                <Link to="/receiver/track-requests" className="btn btn-secondary btn-sm">
                  View Timeline
                </Link>
              ) : (
                <Link to="/receiver/available-food" className="btn btn-outline btn-sm">
                  Browse Food
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
