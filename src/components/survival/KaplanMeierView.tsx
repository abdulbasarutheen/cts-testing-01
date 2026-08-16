import React, { useState, useMemo } from 'react';
import { PatientRecord, KMSeries } from '../../types/patient';
import { calculateKaplanMeier, calculateStratifiedKM, calculateLogRank, getRiskTable } from '../../utils/survivalMath';
import { MetricCard } from '../common/MetricCard';
import { Users, ShieldCheck, Clock, Activity, TrendingDown, Info } from 'lucide-react';
import {
  ResponsiveContainer, ComposedChart, Line, Area, XAxis, YAxis, Tooltip,
  CartesianGrid, ReferenceLine, ReferenceDot,
} from 'recharts';

// Only 2 comparison options that produce at most 2 curves each (best vs worst)
type CompareMode = 'none' | 'pa_status' | 'insurance_tier' | 'copay_tier';

interface KaplanMeierViewProps { records: PatientRecord[]; }

const COMPARE_OPTIONS: { key: CompareMode; label: string; desc: string }[] = [
  { key: 'none', label: 'Overall', desc: 'Single curve — all patients' },
  { key: 'pa_status', label: 'Prior Auth', desc: 'Approved vs Denied' },
  { key: 'insurance_tier', label: 'Insurance', desc: 'Private vs Uninsured' },
  { key: 'copay_tier', label: 'Copay Burden', desc: 'Low vs Very High' },
];

const CURVE_COLORS: [string, string] = ['#5b8dee', '#f45a5a'];
const CURVE_NAMES: Record<CompareMode, [string, string]> = {
  none: ['All Patients', ''],
  pa_status: ['PA Approved', 'PA Denied'],
  insurance_tier: ['Private Insurance', 'Uninsured'],
  copay_tier: ['Low Copay', 'Very High Copay'],
};

function splitRecords(records: PatientRecord[], mode: CompareMode): [PatientRecord[], PatientRecord[]] {
  if (mode === 'none') return [records, []];
  if (mode === 'pa_status') return [records.filter(r => r.pa_stat === 'Approved'), records.filter(r => r.pa_stat === 'Denied')];
  if (mode === 'insurance_tier') return [records.filter(r => r.insurance === 'Private'), records.filter(r => r.insurance === 'Uninsured')];
  if (mode === 'copay_tier') return [records.filter(r => r.copay_cohort === 'Low'), records.filter(r => r.copay_cohort === 'Very High')];
  return [records, []];
}

function buildChartData(series1: KMSeries, series2: KMSeries | null, maxTime = 120) {
  const out: any[] = [];
  let v1 = 100, lo1 = 100, hi1 = 100;
  let v2 = 100, lo2 = 100, hi2 = 100;
  let i1 = 0, i2 = 0;

  for (let t = 0; t <= maxTime; t++) {
    while (i1 < series1.data.length && series1.data[i1].time <= t) {
      v1 = +(series1.data[i1].survival * 100).toFixed(1);
      lo1 = +(series1.data[i1].lowerCI * 100).toFixed(1);
      hi1 = +(series1.data[i1].upperCI * 100).toFixed(1);
      i1++;
    }
    if (series2) {
      while (i2 < series2.data.length && series2.data[i2].time <= t) {
        v2 = +(series2.data[i2].survival * 100).toFixed(1);
        lo2 = +(series2.data[i2].lowerCI * 100).toFixed(1);
        hi2 = +(series2.data[i2].upperCI * 100).toFixed(1);
        i2++;
      }
    }
    const row: any = { t, v1, lo1, hi1 };
    if (series2) { row.v2 = v2; row.lo2 = lo2; row.hi2 = hi2; }
    out.push(row);
  }
  return out;
}

export const KaplanMeierView: React.FC<KaplanMeierViewProps> = ({ records }) => {
  const [compare, setCompare] = useState<CompareMode>('pa_status');
  const [showCI, setShowCI] = useState(false);

  const overall = useMemo(() => calculateKaplanMeier(records, 'all', 'All Patients', '#5b8dee'), [records]);

  const [group1, group2] = useMemo(() => splitRecords(records, compare), [records, compare]);
  const km1 = useMemo(
    () => calculateKaplanMeier(group1, 'g1', CURVE_NAMES[compare][0], CURVE_COLORS[0]),
    [group1, compare],
  );
  const km2 = useMemo(
    () => (group2.length > 0 ? calculateKaplanMeier(group2, 'g2', CURVE_NAMES[compare][1], CURVE_COLORS[1]) : null),
    [group2, compare],
  );

  // Log-rank only when 2 groups
  const logRank = useMemo(() => {
    if (!km2 || group2.length === 0) return null;
    return calculateLogRank([group1, group2]);
  }, [group1, group2, km2]);

  const chartData = useMemo(() => buildChartData(km1, km2), [km1, km2]);

  // Survival difference at day 90
  const diff90 = km2
    ? Math.abs(km1.survivalRate90 - km2.survivalRate90).toFixed(1)
    : null;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const v1p = payload.find((p: any) => p.dataKey === 'v1');
    const v2p = payload.find((p: any) => p.dataKey === 'v2');
    return (
      <div className="custom-tooltip">
        <div className="tooltip-title">Day {label}</div>
        {v1p && (
          <div className="tooltip-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: CURVE_COLORS[0], display: 'inline-block' }} />
              <span style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>
                {compare === 'none' ? 'All Patients' : CURVE_NAMES[compare][0]}
              </span>
            </div>
            <span className="tooltip-val">{v1p.value}%</span>
          </div>
        )}
        {v2p && km2 && (
          <div className="tooltip-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: CURVE_COLORS[1], display: 'inline-block' }} />
              <span style={{ color: 'var(--text-secondary)', fontSize: 11.5 }}>{CURVE_NAMES[compare][1]}</span>
            </div>
            <span className="tooltip-val" style={{ color: CURVE_COLORS[1] }}>{v2p.value}%</span>
          </div>
        )}
        {v1p && v2p && km2 && (
          <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--border-light)', fontSize: 11.5, color: 'var(--brand-green)', fontWeight: 700 }}>
            Gap: {Math.abs(v1p.value - v2p.value).toFixed(1)}% difference
          </div>
        )}
      </div>
    );
  };

  const retained = records.filter(r => !r.dropoff).length;
  const retPct = records.length > 0 ? ((retained / records.length) * 100).toFixed(1) : '0';

  return (
    <div className="content-page animate-in">
      {/* Explanation Banner */}
      <div style={{
        background: '#f0f6ff', border: '1px solid #c3d5fa', borderRadius: 12,
        padding: '12px 16px', marginBottom: 18, display: 'flex', alignItems: 'flex-start', gap: 10,
      }}>
        <Info size={16} color="#3a6ad4" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ fontSize: 12.5, color: '#2a4fa8', lineHeight: 1.6 }}>
          <strong>How to read this chart:</strong> The curve shows what % of patients are <em>still on therapy</em> each day after enrollment.
          A steep drop means many patients stopped treatment quickly. A flat curve at the top means most patients stayed on therapy.
          Hover any point for the exact percentage.
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="metrics-grid" style={{ marginBottom: 20 }}>
        <MetricCard
          title="Patients in Cohort"
          value={records.length.toLocaleString()}
          subtitle={`${retained.toLocaleString()} remain on therapy`}
          icon={Users}
          accentColor="var(--brand-blue)"
          iconBg="var(--brand-blue-light)"
        />
        <MetricCard
          title="Overall Retention Rate"
          value={`${retPct}%`}
          subtitle="Patients who stayed long-term"
          icon={ShieldCheck}
          accentColor="var(--brand-green)"
          iconBg="var(--brand-green-light)"
        />
        <MetricCard
          title="30-Day Retention"
          value={`${overall.survivalRate30}%`}
          subtitle="% still on therapy at day 30"
          icon={Activity}
          accentColor="var(--brand-teal)"
          iconBg="var(--brand-teal-light)"
        />
        <MetricCard
          title="90-Day Retention"
          value={`${overall.survivalRate90}%`}
          subtitle="% still on therapy at day 90"
          icon={TrendingDown}
          accentColor="var(--brand-purple)"
          iconBg="var(--brand-purple-light)"
        />
        <MetricCard
          title="Median Duration"
          value={overall.medianSurvival !== null ? `${overall.medianSurvival} days` : '> 120 days'}
          subtitle="When 50% of patients dropped out"
          icon={Clock}
          accentColor="var(--brand-orange)"
          iconBg="var(--brand-orange-light)"
        />
      </div>

      {/* Main chart card */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div>
            <div className="card-title">
              Survival Curve — Therapy Persistence Over Time
            </div>
            <div className="card-subtitle">
              Compare two patient groups to see which factors affect therapy dropout
            </div>
          </div>
          {/* CI toggle */}
          <button
            onClick={() => setShowCI(!showCI)}
            className="btn btn-ghost btn-sm"
          >
            {showCI ? 'Hide' : 'Show'} Confidence Band
          </button>
        </div>

        <div className="card-body">
          {/* Compare selector */}
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 8 }}>
              Compare patients by:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {COMPARE_OPTIONS.map(opt => (
                <button
                  key={opt.key}
                  onClick={() => setCompare(opt.key)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: 10,
                    border: '1.5px solid',
                    borderColor: compare === opt.key ? 'var(--brand-blue)' : 'var(--border-light)',
                    background: compare === opt.key ? 'var(--brand-blue-light)' : 'var(--bg-card)',
                    color: compare === opt.key ? 'var(--brand-blue-dark)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    textAlign: 'left' as const,
                  }}
                >
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>{opt.label}</div>
                  <div style={{ fontSize: 10.5, color: compare === opt.key ? 'var(--brand-blue)' : 'var(--text-muted)', marginTop: 1 }}>{opt.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 14, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 24, height: 3, borderRadius: 99, background: CURVE_COLORS[0] }} />
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                {compare === 'none' ? 'All Patients' : CURVE_NAMES[compare][0]}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                (n={km1.totalCount.toLocaleString()}, 90d={km1.survivalRate90}%)
              </span>
            </div>
            {km2 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 24, height: 3, borderRadius: 99, background: CURVE_COLORS[1] }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                  {CURVE_NAMES[compare][1]}
                </span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  (n={km2.totalCount.toLocaleString()}, 90d={km2.survivalRate90}%)
                </span>
              </div>
            )}
            {diff90 && (
              <div style={{ marginLeft: 'auto', background: '#fff5e6', border: '1px solid #fcd9a0', borderRadius: 8, padding: '4px 12px', fontSize: 12, color: '#8c5a00', fontWeight: 700 }}>
                ⚡ {diff90}% gap at day 90
              </div>
            )}
          </div>

          {/* Y-axis label */}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
            % of patients still on therapy →
          </div>

          {/* Chart */}
          <div style={{ height: 300, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 4, right: 24, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" vertical={false} />
                <XAxis
                  dataKey="t"
                  tick={{ fontSize: 11, fill: '#8898aa' }}
                  tickLine={false}
                  axisLine={{ stroke: '#e4e8f0' }}
                  label={{ value: 'Days Since Enrollment', position: 'insideBottom', dy: 6, fontSize: 10.5, fill: '#a0aec0' }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#8898aa' }}
                  tickLine={false}
                  axisLine={false}
                  unit="%"
                  width={38}
                />
                <Tooltip content={<CustomTooltip />} />

                {/* 50% threshold line */}
                <ReferenceLine
                  y={50}
                  stroke="#d0d6e8"
                  strokeDasharray="5 4"
                  label={{ value: '50% threshold', fill: '#a0aec0', fontSize: 10, position: 'insideTopRight', dy: -4 }}
                />

                {/* Confidence bands */}
                {showCI && (
                  <Area type="stepAfter" dataKey="hi1" stroke="none" fill={CURVE_COLORS[0]} fillOpacity={0.07} isAnimationActive={false} />
                )}
                {showCI && km2 && (
                  <Area type="stepAfter" dataKey="hi2" stroke="none" fill={CURVE_COLORS[1]} fillOpacity={0.07} isAnimationActive={false} />
                )}

                {/* Curves — max 2 */}
                <Line
                  type="stepAfter"
                  dataKey="v1"
                  stroke={CURVE_COLORS[0]}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2, stroke: CURVE_COLORS[0], fill: '#fff' }}
                  isAnimationActive={false}
                />
                {km2 && (
                  <Line
                    type="stepAfter"
                    dataKey="v2"
                    stroke={CURVE_COLORS[1]}
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 5, strokeWidth: 2, stroke: CURVE_COLORS[1], fill: '#fff' }}
                    isAnimationActive={false}
                  />
                )}
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom: Log-rank result + Risk table side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: km2 ? '1fr 1.6fr' : '1fr', gap: 16 }}>

        {/* Log-Rank card — only shown when 2 groups */}
        {km2 && logRank && (
          <div className="card">
            <div className="card-header">
              <div>
                <div className="card-title">Is the difference real?</div>
                <div className="card-subtitle">Log-Rank statistical test</div>
              </div>
            </div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                {[
                  { label: 'Chi-Square (χ²)', value: logRank.chiSquare },
                  { label: 'P-Value', value: logRank.pValue < 0.0001 ? '< 0.0001' : logRank.pValue },
                ].map(m => (
                  <div key={m.label} style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
                    <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: 6 }}>
                      {m.label}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                      {m.value}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{
                padding: '12px 14px', borderRadius: 10,
                background: logRank.significant ? 'var(--brand-green-light)' : 'var(--brand-orange-light)',
                border: `1px solid ${logRank.significant ? '#b8eacf' : '#fcd9be'}`,
                fontSize: 12.5, lineHeight: 1.6,
                color: logRank.significant ? '#1a6b42' : '#8c4a1a',
              }}>
                <strong>{logRank.significant ? '✓ Statistically Significant' : '⚠ Not Significant'}</strong>
                <br />
                {logRank.significant
                  ? `Yes — this ${diff90}% gap between the two groups is real, not due to chance.`
                  : 'The difference between these two groups could be random at 95% confidence.'}
              </div>
            </div>
          </div>
        )}

        {/* Risk table */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Patients Remaining at Key Milestones</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Number still on therapy at each time point</div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div style={{ overflowX: 'auto', padding: '0 16px 16px' }}>
              {(() => {
                const seriesList = km2 ? [km1, km2] : [km1];
                const table = getRiskTable(seriesList, [0, 15, 30, 60, 90, 120]);
                return (
                  <table className="risk-table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', minWidth: 130 }}>Group</th>
                        {[0, 15, 30, 60, 90, 120].map(t => <th key={t}>Day {t}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {table.map(row => (
                        <tr key={row.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                              <span style={{ width: 10, height: 10, borderRadius: '50%', background: row.color, flexShrink: 0, display: 'inline-block' }} />
                              <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{row.name}</span>
                            </div>
                          </td>
                          {row.counts.map(c => (
                            <td key={c.time} style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 700, fontSize: 12.5 }}>
                              {c.atRisk.toLocaleString()}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
