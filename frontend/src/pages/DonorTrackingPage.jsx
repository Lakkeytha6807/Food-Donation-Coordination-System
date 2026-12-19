import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Building2,
  Package,
  MapPin,
  Inbox
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDonorRequests, updateTrackingStatus } from '../services/api';
import {
  getRequestFoodName,
  getRequestPickupLocation,
  getRequestUnit
} from '../services/requestStatusHelper';
import TrackingTimeline, { TRACKING_STEPS } from '../components/TrackingTimeline';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import LoadingAnimation from '../components/LoadingAnimation';

export default function DonorTrackingPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const loadTrackingItems = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await getDonorRequests(user.id);
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load tracking requests.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadTrackingItems();
  }, [loadTrackingItems]);

  const handleTrackingUpdate = async (requestId, newStatus) => {
    setUpdatingId(requestId);
    setError('');
    setFeedback('');
    try {
      const res = await updateTrackingStatus(requestId, newStatus);
      const updatedReq = res.data?.data || res.data?.request;
      setRequests((prev) =>
        prev.map((item) =>
          item._id === requestId
            ? {
                ...item,
                trackingStatus: updatedReq?.trackingStatus || newStatus,
                status:
                  updatedReq?.status ||
                  (newStatus === 'Delivered' ? 'Completed' : item.status)
              }
            : item
        )
      );
      setFeedback(
        res.data?.message || `Tracking status updated to "${newStatus}".`
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update tracking status.');
    } finally {
      setUpdatingId('');
    }
  };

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
          <span className="eyebrow">Delivery Coordination</span>
          <h1 style={{ marginTop: '0.2rem' }}>Food Pickup & Delivery Tracking</h1>
          <p>
            Update pickup and delivery stages for approved food requests in real time.
          </p>
        </div>

        {pendingCount > 0 && (
          <Link to="/donor/requests" className="btn btn-outline btn-sm">
            <Inbox size={16} />
            {pendingCount} Pending Request{pendingCount > 1 ? 's' : ''}
          </Link>
        )}
      </div>

      {error && (
        <div className="alert alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Loading food tracking timeline..." />
      ) : approvedRequests.length === 0 ? (
        <EmptyState
          illustration="basket"
          title="No Approved Requests to Track Yet"
          description={
            pendingCount > 0
              ? `You currently have ${pendingCount} pending request(s). Approve a request first to begin pickup tracking.`
              : 'Once you approve a receiver request, you can coordinate every step from Not Started to Delivered right here.'
          }
          actionLabel={pendingCount > 0 ? 'Review Pending Requests' : undefined}
          actionTo={pendingCount > 0 ? '/donor/requests' : undefined}
          actionIcon={Inbox}
        />
      ) : (
        <div className="stack-list">
          {approvedRequests.map((req) => (
            <div key={req._id} className="card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}
              >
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
                    <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
                      {getRequestFoodName(req)}
                    </h3>
                    <StatusBadge status={req.status} prefix="Request" />
                    <StatusBadge
                      status={req.trackingStatus || 'Not Started'}
                      prefix="Stage"
                    />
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
                      <Building2 size={15} color="var(--color-primary)" />
                      {req.receiver?.organizationName || req.receiver?.name || 'Receiver'}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Package size={15} color="var(--color-accent)" />
                      {req.requestedQuantity} {getRequestUnit(req)}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <MapPin size={15} color="var(--color-secondary)" />
                      {getRequestPickupLocation(req) || 'Pickup location'}
                    </span>
                  </div>
                </div>
              </div>

              <TrackingTimeline
                currentStatus={req.trackingStatus || 'Not Started'}
                interactive={true}
                updating={updatingId === req._id}
                onSelectStep={(stepKey) => handleTrackingUpdate(req._id, stepKey)}
              />

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  marginTop: '1.1rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid var(--color-border)'
                }}
              >
                {TRACKING_STEPS.map((step) => {
                  const isActive = (req.trackingStatus || 'Not Started') === step.key;
                  return (
                    <Button
                      key={step.key}
                      variant={isActive ? 'primary' : 'outline'}
                      size="sm"
                      disabled={updatingId === req._id || isActive}
                      onClick={() => handleTrackingUpdate(req._id, step.key)}
                    >
                      {step.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
