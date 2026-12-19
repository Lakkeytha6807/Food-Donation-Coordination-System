import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Package, MapPin, Sparkles, X } from 'lucide-react';
import Button from './Button';
import {
  getDeliverySuccessTitle,
  getRequestFoodName,
  getRequestPickupLocation,
  getRequestUnit
} from '../services/requestStatusHelper';

export default function DeliverySuccessModal({ request, onClose }) {
  const isOpen = Boolean(request);
  const title = request ? getDeliverySuccessTitle(request) : '';
  const foodName = request ? getRequestFoodName(request) : '';
  const unit = request ? getRequestUnit(request) : 'units';
  const pickupLocation = request ? getRequestPickupLocation(request) : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-card"
            style={{ maxWidth: 460 }}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delivery-success-title"
          >
            <div className="modal-header" style={{ alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    background: 'var(--color-pastel-green)',
                    color: 'var(--color-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <CheckCircle2 size={24} />
                </span>
                <div>
                  <span
                    className="badge badge-completed"
                    style={{ marginBottom: '0.35rem' }}
                  >
                    <Sparkles size={12} />
                    Delivery Completed
                  </span>
                  <h3
                    id="delivery-success-title"
                    style={{
                      margin: 0,
                      fontSize: '1.28rem',
                      lineHeight: 1.25,
                      color: 'var(--color-text)'
                    }}
                  >
                    {title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={onClose}
                aria-label="Close delivery notification"
              >
                <X size={18} />
              </button>
            </div>

            <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.05rem' }}>
              Your food request for <strong>{foodName}</strong> has been marked as{' '}
              <strong>Delivered</strong>. Thank you for coordinating zero-waste food
              sharing with HarvestBridge.
            </p>

            <div
              style={{
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                padding: '0.9rem 1.05rem',
                marginBottom: '1.35rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                fontSize: '0.9rem',
                color: 'var(--color-text)'
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Package size={16} color="var(--color-primary)" />
                Delivered Quantity:{' '}
                <strong>
                  {request.requestedQuantity} {unit}
                </strong>
              </span>
              {pickupLocation && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                  <MapPin size={16} color="var(--color-accent)" />
                  Pickup Point: {pickupLocation}
                </span>
              )}
            </div>

            <div
              style={{
                display: 'flex',
                gap: '0.75rem',
                justifyContent: 'flex-end',
                flexWrap: 'wrap'
              }}
            >
              <Link
                to="/receiver/my-requests"
                className="btn btn-outline btn-sm"
                onClick={onClose}
              >
                View My Requests
              </Link>
              <Button variant="primary" size="sm" onClick={onClose}>
                <CheckCircle2 size={16} />
                Got It
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
