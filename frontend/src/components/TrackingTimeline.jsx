import { motion } from 'framer-motion';
import { Clock, PackageCheck, Truck, CheckCircle2 } from 'lucide-react';

export const TRACKING_STEPS = [
  { key: 'Not Started', label: 'Not Started', hint: 'Awaiting prep', Icon: Clock },
  {
    key: 'Ready for Pickup',
    label: 'Ready for Pickup',
    hint: 'Packed & waiting',
    Icon: PackageCheck
  },
  { key: 'Picked Up', label: 'Picked Up', hint: 'On the way', Icon: Truck },
  { key: 'Delivered', label: 'Delivered', hint: 'Shared safely', Icon: CheckCircle2 }
];

export default function TrackingTimeline({
  currentStatus = 'Not Started',
  interactive = false,
  updating = false,
  onSelectStep
}) {
  const currentIndex = Math.max(
    0,
    TRACKING_STEPS.findIndex((s) => s.key === currentStatus)
  );

  return (
    <div className="timeline-wrapper">
      <div className="timeline-track">
        {TRACKING_STEPS.map((step, idx) => {
          const Icon = step.Icon;
          const isCompleted =
            idx < currentIndex ||
            (idx === currentIndex && currentStatus === 'Delivered');
          const isCurrent = idx === currentIndex && currentStatus !== 'Delivered';
          const isPassedConnector = idx < currentIndex;

          return (
            <div className="timeline-step" key={step.key}>
              {idx < TRACKING_STEPS.length - 1 && (
                <div className="timeline-connector">
                  <motion.div
                    className="timeline-connector-fill"
                    initial={{ width: 0 }}
                    animate={{ width: isPassedConnector ? '100%' : '0%' }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                  />
                </div>
              )}

              <motion.button
                type="button"
                disabled={!interactive || updating}
                onClick={() => interactive && onSelectStep && onSelectStep(step.key)}
                whileHover={interactive && !updating ? { scale: 1.09 } : undefined}
                whileTap={interactive && !updating ? { scale: 0.95 } : undefined}
                animate={isCurrent ? { scale: [1, 1.06, 1] } : undefined}
                transition={
                  isCurrent
                    ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                    : undefined
                }
                className={`timeline-node ${
                  isCompleted ? 'completed' : isCurrent ? 'current' : ''
                }`}
                style={{
                  cursor: interactive && !updating ? 'pointer' : 'default'
                }}
                title={interactive ? `Set status to ${step.label}` : step.label}
              >
                <Icon size={19} />
              </motion.button>

              <div>
                <div
                  className={`timeline-step-label ${
                    idx <= currentIndex ? 'active' : ''
                  }`}
                >
                  {step.label}
                </div>
                <span
                  style={{
                    fontSize: '0.73rem',
                    color:
                      idx === currentIndex
                        ? 'var(--color-accent-dark)'
                        : 'var(--color-text-muted)',
                    fontWeight: idx === currentIndex ? 700 : 500
                  }}
                >
                  {idx === currentIndex ? 'Current Stage' : step.hint}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
