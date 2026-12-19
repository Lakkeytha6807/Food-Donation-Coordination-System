import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MapPin,
  CalendarClock,
  Package,
  User,
  Edit3,
  Trash2,
  HandHeart,
  Phone,
  Truck,
  CheckCircle2
} from 'lucide-react';
import FoodImage from './FoodImage';
import StatusBadge, { getStatusBadgeClass } from './StatusBadge';
import Button from './Button';
import { getAvailableQuantity, getReceiverDonationActionState } from '../services/requestStatusHelper';

export function formatDisplayDate(dateStr) {
  if (!dateStr) return 'N/A';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return 'N/A';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export default function FoodCard({
  donation,
  mode = 'donor',
  receiverRequests = [],
  onEdit,
  onDelete,
  onRequest,
  index = 0
}) {
  const availableQty = getAvailableQuantity(donation);
  const originalQty = Number(donation?.originalQuantity ?? donation?.quantity ?? 0);
  const receiverState =
    mode === 'receiver'
      ? getReceiverDonationActionState(donation, receiverRequests)
      : null;

  return (
    <motion.article
      className="card card-hover food-card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
    >
      <div className="food-card-media">
        <FoodImage
          category={donation?.category}
          foodName={donation?.foodName}
          alt={donation?.foodName || 'Food donation'}
        />
        <div className="food-card-badges">
          <span className="category-chip">{donation?.category || 'Food'}</span>
          <StatusBadge status={donation?.status || 'Available'} />
        </div>
      </div>

      <div className="food-card-body">
        <div>
          <h3 className="food-card-title">{donation?.foodName}</h3>
        </div>

        <div className="food-meta-list">
          <div className="food-meta-item">
            <Package size={16} color="var(--color-primary)" />
            <span>
              <strong>
                {availableQty} {donation?.unit}
              </strong>{' '}
              {availableQty > 0 ? 'available' : 'remaining'}
              {originalQty > availableQty ? ` (of ${originalQty})` : ''}
            </span>
          </div>

          <div className="food-meta-item">
            <CalendarClock size={16} color="var(--color-accent)" />
            <span>Best before: {formatDisplayDate(donation?.expiryDate)}</span>
          </div>

          <div className="food-meta-item">
            <MapPin size={16} color="var(--color-secondary)" />
            <span>{donation?.pickupLocation}</span>
          </div>

          {mode === 'receiver' && donation?.donor && (
            <>
              <div className="food-meta-item">
                <User size={16} color="var(--color-primary)" />
                <span>
                  Donor:{' '}
                  <strong>
                    {donation.donor.organizationName || donation.donor.name}
                  </strong>
                </span>
              </div>
              {donation.donor.phone && (
                <div className="food-meta-item">
                  <Phone size={15} color="var(--color-text-muted)" />
                  <span>{donation.donor.phone}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="food-card-actions" style={{ flexWrap: 'wrap', alignItems: 'center' }}>
          {mode === 'donor' ? (
            <>
              <Button
                variant="secondary"
                size="sm"
                style={{ flex: 1 }}
                onClick={() => onEdit && onEdit(donation)}
              >
                <Edit3 size={15} />
                Edit
              </Button>
              <Button
                variant="danger"
                size="sm"
                style={{ flex: 1 }}
                onClick={() => onDelete && onDelete(donation)}
              >
                <Trash2 size={15} />
                Delete
              </Button>
            </>
          ) : receiverState?.canRequest ? (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {receiverState.wasRejected && (
                <span style={{ fontSize: '0.78rem', color: 'var(--color-danger)', fontWeight: 600 }}>
                  Previous request was rejected
                </span>
              )}
              <Button
                variant="accent"
                size="sm"
                style={{ width: '100%' }}
                onClick={() => onRequest && onRequest(donation)}
              >
                <HandHeart size={16} />
                Request Food
              </Button>
            </div>
          ) : (
            <div
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.6rem',
                flexWrap: 'wrap'
              }}
            >
              <span className={`badge ${getStatusBadgeClass(receiverState?.badgeStatus)}`}>
                <CheckCircle2 size={13} />
                {receiverState?.label}
              </span>
              {receiverState?.showTrackLink && (
                <Link to="/receiver/track-requests" className="btn btn-secondary btn-sm">
                  <Truck size={14} />
                  Track Pickup
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
