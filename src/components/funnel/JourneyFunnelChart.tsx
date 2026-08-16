import React from 'react';
import { StageFunnelItem } from '../../types/patient';
import {
  GitMerge,
  ArrowRight,
  Clock,
  UserX,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface JourneyFunnelChartProps {
  stages: StageFunnelItem[];
}

export const JourneyFunnelChart: React.FC<JourneyFunnelChartProps> = ({ stages }) => {
  if (stages.length === 0) return null;

  const totalCohort = stages[0]?.patientsEntered || 1;

  const stageColors = [
    { bg: 'from-cyan-500/20 to-blue-500/20', border: 'border-cyan-500/40', text: 'text-cyan-400', bar: '#06b6d4' },
    { bg: 'from-indigo-500/20 to-purple-500/20', border: 'border-indigo-500/40', text: 'text-indigo-400', bar: '#6366f1' },
    { bg: 'from-purple-500/20 to-pink-500/20', border: 'border-purple-500/40', text: 'text-purple-400', bar: '#8b5cf6' },
    { bg: 'from-emerald-500/20 to-teal-500/20', border: 'border-emerald-500/40', text: 'text-emerald-400', bar: '#10b981' },
  ];

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-5">
        <div>
          <div className="flex items-center gap-2">
            <GitMerge className="w-5 h-5 text-purple-400" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Multi-Stage Patient Conversion Pipeline
            </h3>
            <span className="badge badge-purple font-mono text-[10px]">End-to-End Journey</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Stage-by-stage patient survival flow from initial enrollment to sustained continued therapy
          </p>
        </div>
      </div>

      {/* Pipeline Stages Flow */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative">
        {stages.map((st, idx) => {
          const style = stageColors[idx % stageColors.length];
          const pctOfCohort = ((st.patientsCompleted / totalCohort) * 100).toFixed(1);
          const dropPct =
            st.patientsDropped > 0
              ? ((st.patientsDropped / Math.max(1, st.patientsEntered)) * 100).toFixed(1)
              : null;

          return (
            <div
              key={st.stage}
              className={`p-4 rounded-xl bg-gradient-to-b ${style.bg} border ${style.border} flex flex-col justify-between relative shadow-lg group hover:scale-[1.01] transition-transform`}
            >
              {/* Header */}
              <div>
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[10px] font-mono font-bold uppercase text-[var(--text-muted)]">
                    Stage 0{idx + 1}
                  </span>
                  {idx > 0 && (
                    <span className="text-[10px] font-mono text-[var(--text-secondary)] flex items-center gap-1 bg-[var(--bg-surface)] px-2 py-0.5 rounded">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      ~{st.medianDays}d
                    </span>
                  )}
                </div>

                <h4 className="text-xs font-bold text-[var(--text-primary)] leading-tight mb-2">
                  {st.stageName}
                </h4>

                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-xl font-extrabold text-[var(--text-primary)] metric-mono">
                    {st.patientsCompleted.toLocaleString()}
                  </span>
                  <span className={`text-xs font-bold ${style.text} metric-mono`}>
                    {pctOfCohort}%
                  </span>
                </div>

                {/* Progress bar representing survival pct */}
                <div className="w-full h-1.5 bg-[var(--bg-main)]/60 rounded-full overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pctOfCohort}%`,
                      backgroundColor: style.bar,
                    }}
                  />
                </div>
              </div>

              {/* Dropoff & Transition Stats */}
              <div className="pt-2.5 border-t border-[var(--border-subtle)]/60 text-xs">
                {idx === 0 ? (
                  <div className="flex items-center gap-1.5 text-emerald-400 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Baseline Diagnosis (100%)</span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-secondary)]">Conversion:</span>
                      <span className="font-bold text-[var(--text-primary)] metric-mono">
                        {st.conversionRate}%
                      </span>
                    </div>

                    {st.patientsDropped > 0 && (
                      <div className="flex items-center justify-between text-[11px] text-rose-400">
                        <span className="flex items-center gap-1">
                          <UserX className="w-3 h-3" /> Dropped:
                        </span>
                        <span className="font-bold metric-mono">
                          -{st.patientsDropped.toLocaleString()} ({dropPct}%)
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
