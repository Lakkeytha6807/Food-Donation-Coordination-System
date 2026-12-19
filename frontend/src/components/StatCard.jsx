import AnimatedCounter from './AnimatedCounter';

export default function StatCard({
  icon: Icon,
  value = 0,
  label,
  iconBg = 'var(--color-pastel-green)',
  iconColor = 'var(--color-primary)',
  suffix = ''
}) {
  return (
    <div className="metric-ribbon-cell">
      <div className="stat-icon" style={{ background: iconBg, color: iconColor }}>
        {Icon && <Icon size={22} />}
      </div>
      <div>
        <div className="stat-value">
          <AnimatedCounter value={value} suffix={suffix} />
        </div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
