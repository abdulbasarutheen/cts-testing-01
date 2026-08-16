import React from 'react';
import { Activity, HeartPulse, Download, Menu, X } from 'lucide-react';

interface NavbarProps {
  totalCount: number;
  filteredCount: number;
  onOpenExport: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  totalCount,
  filteredCount,
  onOpenExport,
  isSidebarOpen,
  onToggleSidebar,
}) => {
  return (
    <header className="topbar">
      {/* Brand */}
      <div className="topbar-brand">
        <button
          onClick={onToggleSidebar}
          style={{
            display: 'none',
            padding: '6px',
            borderRadius: '8px',
            border: '1px solid var(--border-light)',
            background: 'var(--bg-surface)',
            cursor: 'pointer',
            marginRight: '4px',
          }}
          className="sidebar-toggle"
          title="Toggle Filters"
        >
          {isSidebarOpen ? <X size={16} /> : <Menu size={16} />}
        </button>

        <div className="topbar-logo">
          <HeartPulse size={17} />
        </div>
        <div>
          <div className="topbar-title">TherapyGuard</div>
          <div className="topbar-subtitle">Patient Survival & Journey Analytics</div>
        </div>
      </div>

      {/* Center pill */}
      <div className="cohort-badge" style={{ display: 'flex' }}>
        <Activity size={14} color="var(--brand-green)" />
        <span style={{ color: 'var(--text-secondary)' }}>Active Cohort:</span>
        <strong style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
          {filteredCount.toLocaleString()}
        </strong>
        <span style={{ color: 'var(--text-muted)' }}>of {totalCount.toLocaleString()} patients</span>
      </div>

      {/* Actions */}
      <div className="topbar-right">
        <button onClick={onOpenExport} className="btn btn-ghost btn-sm">
          <Download size={13} />
          Export Data
        </button>
      </div>
    </header>
  );
};
