import React from 'react';
import { X } from 'lucide-react';
import { FilterState } from '../../types/patient';
import { INITIAL_FILTERS } from '../../data/dataLoader';

interface ActiveFilterBarProps {
  filters: FilterState;
  onFilterChange: (f: FilterState) => void;
  filteredCount: number;
  totalCount: number;
}

export const ActiveFilterBar: React.FC<ActiveFilterBarProps> = ({
  filters, onFilterChange, filteredCount, totalCount,
}) => {
  const chips: { key: keyof FilterState; value: string; label: string }[] = [];
  filters.diseases.forEach(d => chips.push({ key: 'diseases', value: d, label: `Disease: ${d}` }));
  filters.drugs.forEach(d => chips.push({ key: 'drugs', value: d, label: d }));
  filters.copayCohorts.forEach(c => chips.push({ key: 'copayCohorts', value: c, label: `${c} Copay` }));
  filters.paStatuses.forEach(p => chips.push({ key: 'paStatuses', value: p, label: `PA: ${p}` }));
  filters.insuranceTypes.forEach(i => chips.push({ key: 'insuranceTypes', value: i, label: i }));
  filters.regions.forEach(r => chips.push({ key: 'regions', value: r, label: r }));
  filters.severities.forEach(s => chips.push({ key: 'severities', value: s, label: s }));
  filters.assistanceEnrolled.forEach(a => chips.push({ key: 'assistanceEnrolled', value: a, label: a === 'enrolled' ? 'Assisted' : 'Not Assisted' }));
  if (filters.searchQuery) chips.push({ key: 'searchQuery', value: filters.searchQuery, label: `"${filters.searchQuery}"` });

  const remove = (key: keyof FilterState, val: string) => {
    if (key === 'searchQuery') {
      onFilterChange({ ...filters, searchQuery: '', preset: null });
    } else {
      const updated = ((filters[key] as string[]) ?? []).filter(x => x !== val);
      onFilterChange({ ...filters, [key]: updated, preset: null });
    }
  };

  if (chips.length === 0) {
    return (
      <div className="filter-chip-bar">
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          All <strong style={{ color: 'var(--text-primary)' }}>{totalCount.toLocaleString()}</strong> patients shown. Use filters to narrow the cohort.
        </span>
      </div>
    );
  }

  return (
    <div className="filter-chip-bar">
      <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', marginRight: 4, whiteSpace: 'nowrap' }}>
        {filteredCount.toLocaleString()} patients:
      </span>
      {chips.map((c, i) => (
        <span key={i} className="filter-chip">
          {c.label}
          <button className="filter-chip-remove" onClick={() => remove(c.key, c.value)}>
            <X size={9} />
          </button>
        </span>
      ))}
      <button
        onClick={() => onFilterChange(INITIAL_FILTERS)}
        style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 600, color: 'var(--brand-red)', background: 'none', border: 'none', cursor: 'pointer', whiteSpace: 'nowrap' }}
      >
        Clear all
      </button>
    </div>
  );
};
