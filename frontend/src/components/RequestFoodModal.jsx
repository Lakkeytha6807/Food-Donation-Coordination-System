import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, HandHeart, AlertCircle, CheckCircle2, MapPin, Package } from 'lucide-react';
import { createFoodRequest } from '../services/api';
import { getAvailableQuantity } from '../services/requestStatusHelper';
import Button from './Button';
import InputField from './InputField';

export default function RequestFoodModal({ donation, onClose, onSuccess }) {
  const [quantity, setQuantity] = useState('1');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (donation) {
      setQuantity('1');
      setError('');
      setSuccess('');
      setSubmitting(false);
    }
  }, [donation]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!donation || submitting || success) return;
    setError('');
    setSuccess('');

    const availableQty = getAvailableQuantity(donation);
    const qtyNum = Number(quantity);
    if (!quantity || Number.isNaN(qtyNum) || qtyNum < 1) {
      setError('Please enter a valid quantity of at least 1.');
      return;
    }
    if (qtyNum > availableQty) {
      setError(`Only ${availableQty} ${donation.unit} available.`);
      return;
    }

    setSubmitting(true);
    try {
      // Backend automatically reads receiver ID from JWT token
      const res = await createFoodRequest({
        donation: donation._id,
        requestedQuantity: qtyNum
      });
      const msg = res.data?.message || 'Food requested successfully!';
      setSuccess(msg);
      if (onSuccess) onSuccess(msg, res.data?.data || null);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to submit request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {donation && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: '1.45rem', color: 'var(--color-primary)' }}>
                  Request Food Donation
                </h2>
                <span style={{ fontSize: '0.86rem', color: 'var(--color-text-muted)' }}>
                  {donation.foodName}
                </span>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <div
              style={{
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                padding: '0.95rem 1.1rem',
                marginBottom: '1.2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.4rem',
                fontSize: '0.9rem'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Package size={16} color="var(--color-primary)" />
                Available Now:{' '}
                <strong>
                  {getAvailableQuantity(donation)} {donation.unit}
                </strong>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <MapPin size={16} color="var(--color-accent)" />
                Pickup: {donation.pickupLocation}
              </span>
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <InputField
                id="req-qty"
                name="requestedQuantity"
                label={`Requested Quantity (${donation.unit})`}
                type="number"
                min="1"
                max={getAvailableQuantity(donation)}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={Boolean(success) || submitting}
              />

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <Button variant="outline" size="sm" onClick={onClose} disabled={submitting}>
                  {success ? 'Close' : 'Cancel'}
                </Button>
                {!success && (
                  <Button
                    type="submit"
                    variant="accent"
                    size="sm"
                    loading={submitting}
                  >
                    <HandHeart size={16} />
                    {submitting ? 'Submitting...' : 'Submit Food Request'}
                  </Button>
                )}
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
