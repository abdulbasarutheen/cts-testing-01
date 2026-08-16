import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
} from 'recharts';
import { KMSeries } from '../../types/patient';
import { Activity, Flame } from 'lucide-react';

interface HazardCurveCardProps {
  seriesList: KMSeries[];
}

export const HazardCurveCard: React.FC<HazardCurveCardProps> = ({ seriesList }) => {
  const [viewMode, setViewMode] = useState<'cumHazard' | 'hazardRate'>('hazardRate');

  if (seriesList.length === 0) return null;

  // Use the primary or first series for detailed hazard dynamics
  const primary = seriesList[0];

  // Aggregate time points up to 90 days
  const chartData = primary.data
    .filter((pt) => pt.time <= 90)
    .map((pt) => ({
      time: pt.time,
      cumHazard: pt.cumHazard,
      hazardRate: pt.hazardRate,
      events: pt.events,
      atRisk: pt.atRisk,
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-2.5 bg-[var(--bg-card-solid)]/95 border border-[var(--border-subtle)] rounded-xl shadow-xl text-xs">
          <div className="font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-1 mb-1.5 flex justify-between gap-4">
            <span>Day {label} Follow-up</span>
            <span className="text-cyan-400 font-mono">Hazard Metric</span>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between gap-3">
              <span className="text-[var(--text-secondary)]">Dropoff Hazard Rate:</span>
              <span className="font-bold text-rose-400 metric-mono">{data.hazardRate}% / day</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[var(--text-secondary)]">Cumulative Hazard H(t):</span>
              <span className="font-bold text-amber-400 metric-mono">{data.cumHazard}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-[var(--text-secondary)]">Events at Day {label}:</span>
              <span className="font-mono text-[var(--text-primary)]">{data.events} dropoffs</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              Hazard Dynamics & Critical Dropoff Windows
            </h4>
            <p className="text-[11px] text-[var(--text-muted)]">
              Instantaneous risk of patient discontinuation over time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
          <button
            onClick={() => setViewMode('hazardRate')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === 'hazardRate'
                ? 'bg-rose-500 text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Instantaneous Hazard λ(t)
          </button>
          <button
            onClick={() => setViewMode('cumHazard')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all ${
              viewMode === 'cumHazard'
                ? 'bg-amber-500 text-white shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Cumulative Hazard H(t)
          </button>
        </div>
      </div>

      {/* Critical Danger Zone Annotation */}
      <div className="flex items-center gap-2 p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 mb-3 text-[11px] text-rose-300">
        <Activity className="w-3.5 h-3.5 shrink-0 text-rose-400" />
        <span>
          <strong>Peak Vulnerability Zone (Days 5–20):</strong> Peak dropoff intensity occurs right around First Fill fulfilment and Prior Auth review windows.
        </span>
      </div>

      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              stroke="var(--text-muted)"
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              unit="d"
            />
            <YAxis
              stroke="var(--text-muted)"
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
            />
            <Tooltip content={<CustomTooltip />} />

            {/* Critical dropoff window highlight */}
            <ReferenceArea
              x1={5}
              x2={20}
              stroke="none"
              fill="#f43f5e"
              fillOpacity={0.12}
            />

            <Area
              type="monotone"
              dataKey={viewMode === 'hazardRate' ? 'hazardRate' : 'cumHazard'}
              stroke={viewMode === 'hazardRate' ? '#f43f5e' : '#f59e0b'}
              strokeWidth={2}
              fill={viewMode === 'hazardRate' ? '#f43f5e' : '#f59e0b'}
              fillOpacity={0.15}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
