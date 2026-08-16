import React, { useState } from 'react';
import { Filter, RotateCcw, ChevronDown, ChevronRight } from 'lucide-react';
import { DatasetMeta, FilterState } from '../../types/patient';
import { INITIAL_FILTERS } from '../../data/dataLoader';

const PRESETS = [
  {
    id: 'financial_toxicity',
    name: 'High Cost Patients',
    desc: 'High/Very High copay, unassisted',
    color: '#f45a5a',
    filters: { ...INITIAL_FILTERS, copayCohorts: ['High', 'Very High'], assistanceEnrolled: ['not_enrolled'], preset: 'financial_toxicity' },
  },
  {
    id: 'pa_bottleneck',
    name: 'PA Friction Cases',
    desc: 'Denied or delayed prior auth',
    color: '#f6a623',
    filters: { ...INITIAL_FILTERS, paStatuses: ['Denied', 'Delayed'], preset: 'pa_bottleneck' },
  },
  {
    id: 'uninsured',
    name: 'Uninsured Patients',
    desc: 'Patients with no insurance coverage',
    color: '#9b6ff5',
    filters: { ...INITIAL_FILTERS, insuranceTypes: ['Uninsured'], preset: 'uninsured' },
  },
  {
    id: 'high_persistence',
    name: 'Best Performers',
    desc: 'Assisted + Specialty pharmacy',
    color: '#38c775',
    filters: { ...INITIAL_FILTERS, assistanceEnrolled: ['enrolled'], pharmacyTypes: ['Specialty'], preset: 'high_persistence' },
  },
];

interface FilterSidebarProps {
  meta: DatasetMeta;
  filters: FilterState;
  onFilterChange: (f: FilterState) => void;
  filteredCount: number;
  isOpen: boolean;
  onClose: () => void;
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const Section: React.FC<SectionProps> = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button
        onClick={() => setOpen(!open)}
        className="filter-section-title"
        style={{ width: '100%', cursor: 'pointer', background: 'none', border: 'none', padding: '0 4px' }}
      >
        <span>{title}</span>
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      {open && <div style={{ marginTop: 4 }}>{children}</div>}
    </div>
  );
};

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  meta, filters, onFilterChange, filteredCount, isOpen, onClose,
}) => {
  const toggle = (key: keyof FilterState, val: string) => {
    const list = (filters[key] as string[]) ?? [];
    const updated = list.includes(val) ? list.filter(x => x !== val) : [...list, val];
    onFilterChange({ ...filters, [key]: updated, preset: null });
  };

  return (
    <aside className="sidebar" style={{ display: 'block' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Filter size={14} color="var(--brand-blue)" />
          <span style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>Filters</span>
          {filteredCount < (meta.total || 50000) && (
            <span className="pill pill-blue" style={{ fontSize: 10 }}>
              {filteredCount.toLocaleString()}
            </span>
          )}
        </div>
        <button
          onClick={() => onFilterChange(INITIAL_FILTERS)}
          style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', padding: '3px 6px', borderRadius: 6 }}
        >
          <RotateCcw size={11} />
          Reset
        </button>
      </div>

      {/* Cohort Presets */}
      <Section title="Quick Cohorts">
        {PRESETS.map(p => (
          <button
            key={p.id}
            className={`preset-btn ${filters.preset === p.id ? 'active' : ''}`}
            onClick={() => onFilterChange(p.filters as FilterState)}
          >
            <span className="preset-dot" style={{ background: p.color }} />
            <div>
              <div>{p.name}</div>
              <div className="preset-desc">{p.desc}</div>
            </div>
          </button>
        ))}
      </Section>

      <div className="divider" />

      {/* Disease */}
      <Section title="Disease">
        {meta.diseases.map(d => (
          <label key={d} className="filter-option">
            <input
              type="checkbox"
              checked={filters.diseases.includes(d)}
              onChange={() => toggle('diseases', d)}
            />
            {d}
          </label>
        ))}
      </Section>

      {/* Drug */}
      <Section title="Drug" defaultOpen={false}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {meta.drugs.map(dr => (
            <label key={dr} className="filter-option" style={{ padding: '4px 6px', fontSize: 12 }}>
              <input
                type="checkbox"
                checked={filters.drugs.includes(dr)}
                onChange={() => toggle('drugs', dr)}
              />
              {dr}
            </label>
          ))}
        </div>
      </Section>

      {/* Copay */}
      <Section title="Copay Tier">
        {meta.copay_cohorts.map(c => (
          <label key={c} className="filter-option">
            <input
              type="checkbox"
              checked={filters.copayCohorts.includes(c)}
              onChange={() => toggle('copayCohorts', c)}
            />
            {c} Copay
          </label>
        ))}
        <div style={{ marginTop: 6 }}>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={filters.assistanceEnrolled.includes('enrolled')}
              onChange={() => toggle('assistanceEnrolled', 'enrolled')}
            />
            Assistance Enrolled
          </label>
          <label className="filter-option">
            <input
              type="checkbox"
              checked={filters.assistanceEnrolled.includes('not_enrolled')}
              onChange={() => toggle('assistanceEnrolled', 'not_enrolled')}
            />
            Not Enrolled
          </label>
        </div>
      </Section>

      {/* Prior Auth */}
      <Section title="Prior Authorization">
        {meta.pa_statuses.map(s => (
          <label key={s} className="filter-option">
            <input
              type="checkbox"
              checked={filters.paStatuses.includes(s)}
              onChange={() => toggle('paStatuses', s)}
            />
            {s}
          </label>
        ))}
      </Section>

      {/* Insurance */}
      <Section title="Insurance">
        {meta.insurance_types.map(ins => (
          <label key={ins} className="filter-option">
            <input
              type="checkbox"
              checked={filters.insuranceTypes.includes(ins)}
              onChange={() => toggle('insuranceTypes', ins)}
            />
            {ins}
          </label>
        ))}
      </Section>

      {/* Pharmacy */}
      <Section title="Pharmacy Type" defaultOpen={false}>
        {meta.pharmacy_types.map(pt => (
          <label key={pt} className="filter-option">
            <input
              type="checkbox"
              checked={filters.pharmacyTypes.includes(pt)}
              onChange={() => toggle('pharmacyTypes', pt)}
            />
            {pt}
          </label>
        ))}
      </Section>

      {/* Region */}
      <Section title="Region" defaultOpen={false}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
          {meta.regions.map(r => (
            <label key={r} className="filter-option" style={{ padding: '4px 6px', fontSize: 12 }}>
              <input
                type="checkbox"
                checked={filters.regions.includes(r)}
                onChange={() => toggle('regions', r)}
              />
              {r}
            </label>
          ))}
        </div>
      </Section>

      {/* Severity */}
      <Section title="Severity" defaultOpen={false}>
        {meta.severities.map(s => (
          <label key={s} className="filter-option">
            <input
              type="checkbox"
              checked={filters.severities.includes(s)}
              onChange={() => toggle('severities', s)}
            />
            {s}
          </label>
        ))}
      </Section>
    </aside>
  );
};
