import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, MapPin, AlertCircle, ShoppingBasket, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { trackReceiverRequests } from '../services/api';
import {
  getRequestFoodName,
  getRequestPickupLocation,
  getRequestUnit
} from '../services/requestStatusHelper';
import TrackingTimeline from '../components/TrackingTimeline';
import StatusBadge from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';
import LoadingAnimation from '../components/LoadingAnimation';

export default function TrackRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTracking = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await trackReceiverRequests(user.id);
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load tracking updates.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTracking();
  }, [loadTracking]);

  const approvedRequests = requests.filter(
    (r) => r.status === 'Approved' || r.status === 'Completed'
  );
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <span className="eyebrow">Live Pickup Journey</span>
          <h1 style={{ marginTop: '0.2rem' }}>Track Approved Requests</h1>
          <p>
            Follow every approved food request from Not Started through Ready for
            Pickup, Picked Up, and Delivered.
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {!loading && pendingCount > 0 && approvedRequests.length > 0 && (
        <div className="alert alert-info">
          <Info size={18} />
          <span>
            You also have {pendingCount} pending request{pendingCount > 1 ? 's' : ''}{' '}
            awaiting donor approval. Tracking appears below once approved.
          </span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Loading live delivery timelines..." />
      ) : approvedRequests.length === 0 ? (
        <EmptyState
          illustration="basket"
          title="No Approved Pickups to Track Yet"
          description={
            pendingCount > 0
              ? `You have ${pendingCount} pending food request(s) awaiting donor approval. Once approved, your 4-stage tracking timeline will appear here.`
              : 'Submit a food request from Available Food and track its preparation and delivery progress step-by-step once approved.'
          }
          actionLabel="Browse Available Food"
          actionTo="/receiver/available-food"
          actionIcon={ShoppingBasket}
        />
      ) : (
        <div className="stack-list">
          {approvedRequests.map((req, idx) => (
            <motion.div
              key={req._id}
              className="card"
              style={{ padding: '1.5rem' }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(idx * 0.05, 0.25) }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.75rem',
                  marginBottom: '0.8rem'
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.6rem',
                      marginBottom: '0.3rem'
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
                      {getRequestFoodName(req)}
                    </h3>
                    <StatusBadge status={req.status} prefix="Request" />
                    <StatusBadge status={req.trackingStatus || 'Not Started'} />
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '1.2rem',
                      fontSize: '0.88rem',
                      color: 'var(--color-text-muted)'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Package size={15} color="var(--color-primary)" />
                      {req.requestedQuantity} {getRequestUnit(req)}
                    </span>
                    {getRequestPickupLocation(req) && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={15} color="var(--color-accent)" />
                        {getRequestPickupLocation(req)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <TrackingTimeline
                currentStatus={req.trackingStatus || 'Not Started'}
                interactive={false}
              />
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
