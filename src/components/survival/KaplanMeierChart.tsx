import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Area,
  ComposedChart,
  ReferenceLine,
} from 'recharts';
import { KMSeries } from '../../types/patient';
import { Eye, EyeOff, Info } from 'lucide-react';

interface KaplanMeierChartProps {
  seriesList: KMSeries[];
}

export const KaplanMeierChart: React.FC<KaplanMeierChartProps> = ({ seriesList }) => {
  const [showConfidenceBands, setShowConfidenceBands] = useState<boolean>(true);
  const [showMedianLine, setShowMedianLine] = useState<boolean>(true);

  if (seriesList.length === 0) {
    return (
      <div className="flex items-center justify-center h-80 text-sm text-[var(--text-muted)]">
        No patient records match the selected filters.
      </div>
    );
  }

  // Create unified timeline dataset from 0 to 180 days
  const timeMap = new Map<number, Record<string, any>>();

  // Find max time across all series
  let maxTime = 90;
  seriesList.forEach((s) => {
    s.data.forEach((pt) => {
      if (pt.time > maxTime) maxTime = pt.time;
    });
  });
  maxTime = Math.min(180, Math.max(90, maxTime));

  // Initialize time points (dense for smooth step curve)
  for (let t = 0; t <= maxTime; t++) {
    timeMap.set(t, { time: t });
  }

  // Populate survival probabilities for each series using step interpolation
  seriesList.forEach((s) => {
    let currentVal = 1.0;
    let lowerCI = 1.0;
    let upperCI = 1.0;
    let atRisk = s.totalCount;
    let events = 0;

    let ptIdx = 0;

    for (let t = 0; t <= maxTime; t++) {
      while (ptIdx < s.data.length && s.data[ptIdx].time <= t) {
        currentVal = s.data[ptIdx].survival;
        lowerCI = s.data[ptIdx].lowerCI;
        upperCI = s.data[ptIdx].upperCI;
        atRisk = s.data[ptIdx].atRisk;
        events = s.data[ptIdx].events;
        ptIdx++;
      }

      const entry = timeMap.get(t)!;
      entry[`${s.id}_survival`] = Number((currentVal * 100).toFixed(1));
      entry[`${s.id}_lower`] = Number((lowerCI * 100).toFixed(1));
      entry[`${s.id}_upper`] = Number((upperCI * 100).toFixed(1));
      entry[`${s.id}_range`] = [
        Number((lowerCI * 100).toFixed(1)),
        Number((upperCI * 100).toFixed(1)),
      ];
      entry[`${s.id}_atRisk`] = atRisk;
    }
  });

  const chartData = Array.from(timeMap.values()).sort((a, b) => a.time - b.time);

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 bg-[var(--bg-card-solid)]/95 border border-[var(--border-subtle)] rounded-xl shadow-xl backdrop-blur-md text-xs">
          <div className="font-bold text-[var(--text-primary)] border-b border-[var(--border-subtle)] pb-1.5 mb-2 flex items-center justify-between gap-4">
            <span>Day {label} Follow-up</span>
            <span className="font-mono text-[var(--text-muted)] text-[11px]">Timeline</span>
          </div>

          <div className="space-y-1.5">
            {seriesList.map((s) => {
              const surv = payload.find((p: any) => p.dataKey === `${s.id}_survival`)?.value;
              const atRisk = chartData[label]?.[`${s.id}_atRisk`] ?? 0;
              if (surv === undefined) return null;

              return (
                <div key={s.id} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="text-[var(--text-secondary)] font-medium truncate max-w-[140px]">
                      {s.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-[var(--text-primary)]">{surv}%</span>
                    <span className="text-[10px] text-[var(--text-muted)]">({atRisk} at risk)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      {/* Controls & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 px-1">
        <div className="flex flex-wrap items-center gap-3">
          {seriesList.map((s) => (
            <div key={s.id} className="flex items-center gap-1.5 text-xs font-semibold">
              <span className="w-3 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="text-[var(--text-primary)]">{s.name}</span>
              <span className="text-[10px] text-[var(--text-muted)] font-mono">
                (n={s.totalCount.toLocaleString()}, {s.survivalRate90}% at 90d)
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setShowConfidenceBands(!showConfidenceBands)}
            className={`px-2 py-1 rounded border text-[11px] font-medium flex items-center gap-1 transition-colors ${
              showConfidenceBands
                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-400'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
            }`}
            title="Toggle Greenwood 95% Confidence Intervals"
          >
            {showConfidenceBands ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            <span>95% CI Bands</span>
          </button>

          <button
            onClick={() => setShowMedianLine(!showMedianLine)}
            className={`px-2 py-1 rounded border text-[11px] font-medium flex items-center gap-1 transition-colors ${
              showMedianLine
                ? 'bg-purple-500/10 border-purple-500/40 text-purple-400'
                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-muted)]'
            }`}
            title="Toggle 50% Median Survival Reference Threshold"
          >
            <span>50% Median Line</span>
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
            <XAxis
              dataKey="time"
              stroke="var(--text-muted)"
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              tickLine={{ stroke: 'var(--border-subtle)' }}
              unit=" d"
            />
            <YAxis
              domain={[0, 100]}
              stroke="var(--text-muted)"
              tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
              tickLine={{ stroke: 'var(--border-subtle)' }}
              unit="%"
            />
            <Tooltip content={<CustomTooltip />} />

            {/* 50% Reference line for median survival */}
            {showMedianLine && (
              <ReferenceLine
                y={50}
                stroke="#8b5cf6"
                strokeDasharray="4 4"
                strokeOpacity={0.6}
                label={{
                  value: '50% Median Survival Threshold',
                  fill: '#a78bfa',
                  fontSize: 10,
                  position: 'insideBottomLeft',
                }}
              />
            )}

            {/* Confidence Bands (Area) */}
            {showConfidenceBands &&
              seriesList.map((s) => (
                <Area
                  key={`${s.id}_area`}
                  type="stepAfter"
                  dataKey={`${s.id}_upper`}
                  stroke="none"
                  fill={s.color}
                  fillOpacity={0.08}
                  isAnimationActive={false}
                />
              ))}

            {/* Kaplan-Meier Step Lines */}
            {seriesList.map((s) => (
              <Line
                key={s.id}
                type="stepAfter"
                dataKey={`${s.id}_survival`}
                stroke={s.color}
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 4, stroke: s.color, strokeWidth: 2, fill: '#ffffff' }}
                name={s.name}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
