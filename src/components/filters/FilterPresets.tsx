import React from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';
import { PRESETS } from '../../data/dataLoader';
import { FilterState } from '../../types/patient';

interface FilterPresetsProps {
  currentPreset: string | null;
  onSelectPreset: (filters: FilterState) => void;
}

export const FilterPresets: React.FC<FilterPresetsProps> = ({
  currentPreset,
  onSelectPreset,
}) => {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-1.5 mb-2.5">
        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Smart Cohort Presets
        </span>
      </div>

      <div className="grid grid-cols-1 gap-1.5">
        {PRESETS.map((preset) => {
          const isSelected = currentPreset === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => onSelectPreset(preset.filters as FilterState)}
              className={`w-full text-left p-2.5 rounded-lg border transition-all duration-150 flex items-center justify-between group ${
                isSelected
                  ? 'bg-cyan-500/10 border-cyan-500/50 shadow-sm'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-cyan-500/30 hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {preset.name}
                  </span>
                  <span
                    className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold shrink-0"
                    style={{
                      backgroundColor: `${preset.color}18`,
                      color: preset.color,
                      border: `1px solid ${preset.color}40`,
                    }}
                  >
                    {preset.badge}
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">
                  {preset.description}
                </p>
              </div>
              <ChevronRight
                className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                  isSelected
                    ? 'text-cyan-400 translate-x-0.5'
                    : 'text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
