import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accentColor?: string;
  iconBg?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title, value, subtitle, icon: Icon, accentColor = 'var(--brand-blue)', iconBg = 'var(--brand-blue-light)',
}) => {
  return (
    <div className="metric-card" style={{ '--accent-color': accentColor } as any}>
      <div className="metric-label">{title}</div>
      <div className="metric-value">{value}</div>
      {subtitle && <div className="metric-sub">{subtitle}</div>}
      <div className="metric-icon" style={{ background: iconBg }}>
        <Icon size={16} color={accentColor} />
      </div>
    </div>
  );
};
