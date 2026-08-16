import React from 'react';
import { HazardRatioItem } from '../../types/patient';
import { ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';

interface HazardRatioForestProps {
  hazardRatios: HazardRatioItem[];
}

export const HazardRatioForest: React.FC<HazardRatioForestProps> = ({ hazardRatios }) => {
  if (hazardRatios.length === 0) {
    return (
      <div className="glass-card p-6 text-center text-sm text-[var(--text-muted)]">
        Insufficient sample size to compute multivariate Hazard Ratios.
      </div>
    );
  }

  // Max HR for scaling the forest plot visual axis
  const maxHR = Math.min(8.0, Math.max(...hazardRatios.map((d) => d.ciUpper), 3.5));

  const getPositionPct = (val: number) => {
    // Log scale position for forest plot
    const minLog = Math.log(0.2);
    const maxLog = Math.log(maxHR);
    const logVal = Math.log(Math.max(0.2, Math.min(maxHR, val)));
    return ((logVal - minLog) / (maxLog - minLog)) * 100;
  };

  const baselinePosPct = getPositionPct(1.0);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Hazard Ratio Forest Plot (Cox Proportional Model)
            </h3>
            <span className="badge badge-rose font-mono text-[10px]">Relative Hazard</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Quantified relative hazard of therapy discontinuation compared to clinical baseline (HR = 1.0)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span>HR &lt; 1.0 (Protective)</span>
          </div>
          <div className="flex items-center gap-1 text-rose-400">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
            <span>HR &gt; 1.0 (Hazardous)</span>
          </div>
        </div>
      </div>

      {/* Axis Scale Header */}
      <div className="relative h-6 border-b border-[var(--border-subtle)] mb-2 text-[10px] font-mono text-[var(--text-muted)]">
        <span
          className="absolute transform -translate-x-1/2 font-bold text-cyan-400"
          style={{ left: `${baselinePosPct}%` }}
        >
          1.0 (Baseline)
        </span>
        <span className="absolute left-2">0.5x</span>
        <span className="absolute right-2">{maxHR.toFixed(1)}x</span>
      </div>

      {/* Forest Plot Rows */}
      <div className="space-y-3">
        {hazardRatios.map((item, idx) => {
          const isHighHazard = item.hr > 1.2;
          const isProtective = item.hr < 0.8;
          const leftPct = getPositionPct(item.ciLower);
          const rightPct = getPositionPct(item.ciUpper);
          const pointPct = getPositionPct(item.hr);
          const widthPct = Math.max(1.5, rightPct - leftPct);

          const barColor = isHighHazard ? '#f43f5e' : isProtective ? '#10b981' : '#06b6d4';

          return (
            <div
              key={idx}
              className="p-2.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-card-hover)] border border-[var(--border-subtle)] transition-colors"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="badge badge-cyan text-[9px] font-mono shrink-0">
                    {item.category}
                  </span>
                  <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                    {item.level}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)] truncate flex items-center gap-1">
                    <ArrowRight className="w-2.5 h-2.5" /> vs {item.baseline}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono shrink-0">
                  <span className="text-[var(--text-muted)] text-[11px]">
                    n={item.sampleSize.toLocaleString()}
                  </span>
                  <span
                    className="font-extrabold px-2 py-0.5 rounded text-xs"
                    style={{
                      backgroundColor: `${barColor}15`,
                      color: barColor,
                      border: `1px solid ${barColor}40`,
                    }}
                  >
                    HR {item.hr.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    95% CI [{item.ciLower.toFixed(2)} - {item.ciUpper.toFixed(2)}]
                  </span>
                </div>
              </div>

              {/* Graphical Forest Bar */}
              <div className="relative h-5 w-full bg-[var(--bg-main)]/60 rounded-md overflow-hidden flex items-center">
                {/* 1.0 Baseline Reference Line */}
                <div
                  className="absolute top-0 bottom-0 w-px bg-cyan-500/40 z-0"
                  style={{ left: `${baselinePosPct}%` }}
                />

                {/* 95% Confidence Interval Line */}
                <div
                  className="absolute h-0.5 rounded opacity-75 z-10"
                  style={{
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    backgroundColor: barColor,
                  }}
                />

                {/* Whisker caps */}
                <div
                  className="absolute h-2.5 w-0.5 rounded-full z-10"
                  style={{ left: `${leftPct}%`, backgroundColor: barColor }}
                />
                <div
                  className="absolute h-2.5 w-0.5 rounded-full z-10"
                  style={{ left: `${rightPct}%`, backgroundColor: barColor }}
                />

                {/* Point Estimate Diamond/Circle */}
                <div
                  className="absolute w-3 h-3 rounded-full border-2 border-white shadow-md transform -translate-x-1/2 z-20"
                  style={{
                    left: `${pointPct}%`,
                    backgroundColor: barColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
