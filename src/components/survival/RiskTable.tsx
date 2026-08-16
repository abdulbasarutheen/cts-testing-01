import React from 'react';
import { KMSeries } from '../../types/patient';
import { getRiskTable } from '../../utils/survivalMath';

interface RiskTableProps {
  seriesList: KMSeries[];
}

export const RiskTable: React.FC<RiskTableProps> = ({ seriesList }) => {
  const timePoints = [0, 15, 30, 45, 60, 90, 120, 150, 180];
  const tableData = getRiskTable(seriesList, timePoints);

  if (seriesList.length === 0) return null;

  return (
    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Number at Risk & Events Matrix
        </span>
        <span className="text-[10px] text-[var(--text-muted)] font-mono">
          Patients remaining active on therapy
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <th className="py-1.5 px-2 font-semibold min-w-[130px]">Cohort Strata</th>
              {timePoints.map((t) => (
                <th key={t} className="py-1.5 px-2 font-mono text-center min-w-[50px]">
                  {t}d
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/40">
            {tableData.map((row) => (
              <tr key={row.id} className="hover:bg-[var(--bg-surface)]/50 transition-colors">
                <td className="py-1.5 px-2 font-medium flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="truncate max-w-[150px] text-[var(--text-primary)]">{row.name}</span>
                </td>
                {row.counts.map((c) => (
                  <td key={c.time} className="py-1.5 px-2 text-center font-mono text-[11px] text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">{c.atRisk.toLocaleString()}</span>
                    {c.events > 0 && (
                      <span className="block text-[9px] text-rose-400/80">-{c.events}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
