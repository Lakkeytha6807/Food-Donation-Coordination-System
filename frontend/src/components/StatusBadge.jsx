export function getStatusBadgeClass(status = '') {
  const s = String(status).toLowerCase();
  if (s === 'available' || s === 'approved' || s === 'delivered' || s === 'completed') {
    return 'badge-available';
  }
  if (s === 'pending' || s === 'requested' || s === 'ready for pickup') {
    return 'badge-pending';
  }
  if (s === 'picked up') {
    return 'badge-picked';
  }
  if (s === 'rejected') {
    return 'badge-rejected';
  }
  return 'badge-neutral';
}

export default function StatusBadge({ status = 'Available', prefix = '', icon: Icon }) {
  return (
    <span className={`badge ${getStatusBadgeClass(status)}`}>
      {Icon && <Icon size={13} />}
      {prefix ? `${prefix}: ` : ''}
      {status}
    </span>
  );
}
