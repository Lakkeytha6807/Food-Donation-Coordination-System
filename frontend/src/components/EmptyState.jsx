import { Link } from 'react-router-dom';
import {
  HarvestBasketIllustration,
  WarmMealIllustration
} from './FoodIllustrations';

export default function EmptyState({
  title,
  description,
  illustration = 'basket',
  actionLabel,
  actionTo,
  actionIcon: ActionIcon,
  onAction
}) {
  return (
    <div className="empty-state">
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.8rem' }}>
        {illustration === 'meal' ? (
          <WarmMealIllustration size={106} />
        ) : (
          <HarvestBasketIllustration size={106} />
        )}
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-primary">
          {ActionIcon && <ActionIcon size={17} />}
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button type="button" className="btn btn-primary" onClick={onAction}>
          {ActionIcon && <ActionIcon size={17} />}
          {actionLabel}
        </button>
      )}
    </div>
  );
}
