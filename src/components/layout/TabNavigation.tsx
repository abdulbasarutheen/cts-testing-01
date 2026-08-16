import React from 'react';
import {
  TrendingDown,
  AlertTriangle,
  GitMerge,
  Sliders,
  Users,
  Lightbulb,
} from 'lucide-react';

export type TabKey = 'survival' | 'rootcause' | 'funnel' | 'simulator' | 'patients' | 'insights';

interface TabNavigationProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

export const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onSelectTab }) => {
  const tabs = [
    { key: 'survival' as TabKey, label: 'Survival Curves', icon: TrendingDown },
    { key: 'rootcause' as TabKey, label: 'Root Causes', icon: AlertTriangle },
    { key: 'funnel' as TabKey, label: 'Patient Journey', icon: GitMerge },
    { key: 'simulator' as TabKey, label: 'What-If Simulator', icon: Sliders },
    { key: 'patients' as TabKey, label: 'Patient Explorer', icon: Users },
    { key: 'insights' as TabKey, label: 'Key Findings', icon: Lightbulb },
  ];

  return (
    <div style={{ padding: '12px 20px', background: 'var(--bg-page)', borderBottom: '1px solid var(--border-light)' }}>
      <div className="tab-bar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => onSelectTab(tab.key)}
              className={`tab-item ${activeTab === tab.key ? 'active' : ''}`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
