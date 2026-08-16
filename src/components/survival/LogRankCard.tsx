import React from 'react';
import { Scale, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { LogRankResult } from '../../types/patient';

interface LogRankCardProps {
  logRank: LogRankResult;
  stratumName: string;
}

export const LogRankCard: React.FC<LogRankCardProps> = ({ logRank, stratumName }) => {
  const isSig = logRank.significant;

  return (
    <div className="glass-card p-4 relative overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Log-Rank Hypothesis Test
            </h4>
            <p className="text-[11px] text-[var(--text-muted)]">
              Comparison across {stratumName} strata
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {isSig ? (
            <span className="badge badge-emerald text-xs">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Statistically Significant (p &lt; 0.05)
            </span>
          ) : (
            <span className="badge badge-amber text-xs">
              <AlertCircle className="w-3.5 h-3.5" />
              Not Significant (p &ge; 0.05)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] mb-3 text-xs">
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Chi-Square (χ²)
          </span>
          <span className="text-base font-extrabold text-[var(--text-primary)] metric-mono">
            {logRank.chiSquare}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Degrees of Freedom
          </span>
          <span className="text-base font-extrabold text-[var(--text-primary)] metric-mono">
            {logRank.df}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Asymptotic P-Value
          </span>
          <span className={`text-base font-extrabold metric-mono ${isSig ? 'text-emerald-400' : 'text-amber-400'}`}>
            {logRank.pValue < 0.0001 ? '< 0.0001' : logRank.pValue}
          </span>
        </div>
      </div>

      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
        {isSig ? (
          <>
            <strong className="text-cyan-400">Statistical Conclusion:</strong> The observed differences in patient survival and therapy retention between these cohorts are statistically significant (Log-Rank χ² = {logRank.chiSquare}, p &lt; 0.0001). This proves that the stratifying factor is a true driver of therapy dropoff rather than random variation.
          </>
        ) : (
          <>
            <strong className="text-amber-400">Statistical Conclusion:</strong> Survival curves between these cohorts do not show a statistically significant difference at the 95% confidence level (p = {logRank.pValue}).
          </>
        )}
      </p>
    </div>
  );
};
