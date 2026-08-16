import React from 'react';
import { Layers } from 'lucide-react';
import { PatientRecord } from '../../types/patient';

export type StratumKey =
  | 'none'
  | 'drug'
  | 'disease'
  | 'copay_cohort'
  | 'pa_stat'
  | 'assist_enrolled'
  | 'insurance'
  | 'pharmacy_type'
  | 'severity'
  | 'region';

interface StratificationControlProps {
  currentStratum: StratumKey;
  onSelectStratum: (stratum: StratumKey) => void;
}

export const StratificationControl: React.FC<StratificationControlProps> = ({
  currentStratum,
  onSelectStratum,
}) => {
  const options: { key: StratumKey; label: string }[] = [
    { key: 'none', label: 'Overall Cohort (Single Curve)' },
    { key: 'copay_cohort', label: 'Copay Tier (Low, Mod, High, Very High)' },
    { key: 'pa_stat', label: 'Prior Auth Status (Approved, Delayed, Denied)' },
    { key: 'assist_enrolled', label: 'Assistance Program (Enrolled vs Not)' },
    { key: 'insurance', label: 'Insurance (Private, Govt, Uninsured)' },
    { key: 'disease', label: 'Therapeutic Indication (5 Diseases)' },
    { key: 'drug', label: 'Prescribed Drug (Drugs A–I)' },
    { key: 'pharmacy_type', label: 'Pharmacy Channel (Retail, Specialty, Hospital)' },
    { key: 'severity', label: 'Disease Severity (Mild, Mod, Severe)' },
    { key: 'region', label: 'Geographic Region' },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-medium">
        <Layers className="w-3.5 h-3.5 text-cyan-400" />
        <span>Stratify Survival Curves By:</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const isSelected = currentStratum === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => onSelectStratum(opt.key)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/25 border border-cyan-400'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)]'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
