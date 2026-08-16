import React, { useState } from 'react';
import { StageFunnelItem } from '../../types/patient';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from 'recharts';
import { AlertCircle, HelpCircle, Layers, ArrowRight } from 'lucide-react';

interface StageParetoWaterfallProps {
  stages: StageFunnelItem[];
}

export const StageParetoWaterfall: React.FC<StageParetoWaterfallProps> = ({ stages }) => {
  const [selectedStageIdx, setSelectedStageIdx] = useState<number>(2); // Default to Stage 3 (First Fill)

  const activeStage = stages[selectedStageIdx] || stages[1];

  const barColors = ['#f43f5e', '#fb7185', '#f59e0b', '#8b5cf6', '#06b6d4', '#3b82f6'];

  const chartData = (activeStage?.topReasons || []).map((r, idx) => ({
    reason: r.reason,
    count: r.count,
    pct: r.pct,
    color: barColors[idx % barColors.length],
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;
      return (
        <div className="p-2.5 bg-[var(--bg-card-solid)]/95 border border-[var(--border-subtle)] rounded-xl shadow-xl text-xs">
          <div className="font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-1 mb-1 flex items-center justify-between gap-4">
            <span>{d.reason}</span>
            <span className="badge badge-rose text-[9px]">{d.pct}% of dropoffs</span>
          </div>
          <p className="text-[var(--text-secondary)] font-mono">
            <strong>{d.count.toLocaleString()}</strong> patients abandoned therapy due to this barrier
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="glass-card p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)] mb-4">
        <div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Stage-by-Stage Root Cause Breakdown
            </h3>
            <span className="badge badge-amber font-mono text-[10px]">Pareto Distribution</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Identify the primary obstacles and operational friction causing patients to drop out at each stage
          </p>
        </div>

        {/* Stage Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-x-auto">
          {stages.slice(1).map((s, idx) => {
            const actualIdx = idx + 1;
            const isSelected = selectedStageIdx === actualIdx;
            return (
              <button
                key={s.stage}
                onClick={() => setSelectedStageIdx(actualIdx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-cyan-500 text-white shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {s.stageName.split('. ')[1] || s.stageName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Context Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] mb-4 text-xs">
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Patients Entering Stage
          </span>
          <span className="text-base font-extrabold text-[var(--text-primary)] metric-mono">
            {activeStage.patientsEntered.toLocaleString()}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Stage Dropoffs (Lost)
          </span>
          <span className="text-base font-extrabold text-rose-400 metric-mono">
            {activeStage.patientsDropped.toLocaleString()} (
            {(
              (activeStage.patientsDropped / Math.max(1, activeStage.patientsEntered)) *
              100
            ).toFixed(1)}
            %)
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold text-[var(--text-muted)] block">
            Median Stage Transition Time
          </span>
          <span className="text-base font-extrabold text-cyan-400 metric-mono">
            {activeStage.medianDays} Days
          </span>
        </div>
      </div>

      {/* Pareto Chart */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
            <XAxis
              type="number"
              stroke="var(--text-muted)"
              tick={{ fontSize: 10, fill: 'var(--text-muted)' }}
              unit=" pts"
            />
            <YAxis
              type="category"
              dataKey="reason"
              stroke="var(--text-muted)"
              tick={{ fontSize: 11, fill: 'var(--text-secondary)' }}
              width={120}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
