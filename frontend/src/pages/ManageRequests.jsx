import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  MapPin,
  Building2,
  User,
  Package,
  CalendarClock,
  AlertCircle,
  Truck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDonorRequests, updateRequestStatus } from '../services/api';
import {
  getRequestFoodCategory,
  getRequestFoodName,
  getRequestUnit
} from '../services/requestStatusHelper';
import FoodImage from '../components/FoodImage';
import { formatDisplayDate } from '../components/FoodCard';
import StatusBadge from '../components/StatusBadge';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import LoadingAnimation from '../components/LoadingAnimation';

export default function ManageRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState('');

  const loadRequests = useCallback(async () => {
    if (!user?.id) return;
    setLoading(true);
    setError('');
    try {
      const res = await getDonorRequests(user.id);
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load received requests.');
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleRequestAction = async (requestId, status) => {
    setUpdatingId(requestId);
    setError('');
    setFeedback('');
    try {
      const res = await updateRequestStatus(requestId, status);
      setRequests((prev) =>
        prev.map((item) => (item._id === requestId ? { ...item, status } : item))
      );
      setFeedback(res.data?.message || `Request marked as ${status}.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update request status.');
    } finally {
      setUpdatingId('');
    }
  };

  const filteredRequests = requests.filter(
    (req) => statusFilter === 'All' || req.status === statusFilter
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <div className="page-header-bar">
        <div>
          <span className="eyebrow">Request Coordination</span>
          <h1 style={{ marginTop: '0.2rem' }}>Manage Food Requests</h1>
          <p>
            Review receiver details and approve or reject pending requests for your
            donations.
          </p>
        </div>

        <select
          className="form-select"
          style={{ width: 'auto', minWidth: 170 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Requests</option>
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

      {feedback && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <LoadingAnimation text="Loading incoming food requests..." />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          illustration="meal"
          title="No Food Requests Found"
          description="When community receivers request items from your available donations, their organization details and request quantities will appear here."
        />
      ) : (
        <div className="stack-list">
          {filteredRequests.map((req, idx) => (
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
                category={getRequestFoodCategory(req, 'Donation')}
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
                  {req.status === 'Approved' && (
                    <StatusBadge
                      status={req.trackingStatus || 'Not Started'}
                      prefix="Tracking"
                    />
                  )}
                  <span className="badge badge-neutral">
                    <Package size={13} />
                    Requested: {req.requestedQuantity} {getRequestUnit(req)}
                  </span>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '0.45rem 1rem',
                    fontSize: '0.88rem',
                    color: 'var(--color-text-muted)'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <User size={15} color="var(--color-primary)" />
                    <strong>{req.receiver?.name || 'Receiver'}</strong>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Building2 size={15} color="var(--color-accent)" />
                    {req.receiver?.organizationName || 'Individual / Unspecified Org'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Mail size={15} color="var(--color-secondary)" />
                    {req.receiver?.email || 'N/A'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Phone size={15} color="var(--color-primary)" />
                    {req.receiver?.phone || 'N/A'}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <CalendarClock size={15} color="var(--color-accent)" />
                    Requested on: {formatDisplayDate(req.createdAt)}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <MapPin size={15} color="var(--color-secondary)" />
                    {req.receiver?.address || 'N/A'}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                {req.status === 'Pending' ? (
                  <>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={updatingId === req._id}
                      onClick={() => handleRequestAction(req._id, 'Approved')}
                    >
                      <CheckCircle2 size={16} />
                      Approve
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={updatingId === req._id}
                      onClick={() => handleRequestAction(req._id, 'Rejected')}
                    >
                      <XCircle size={16} />
                      Reject
                    </Button>
                  </>
                ) : req.status === 'Approved' ? (
                  <Link to="/donor/tracking" className="btn btn-outline btn-sm">
                    <Truck size={15} />
                    Update Tracking
                  </Link>
                ) : null}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
