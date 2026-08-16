import React, { useMemo } from 'react';
import { PatientRecord } from '../../types/patient';
import { calculateStageFunnel } from '../../utils/funnelMath';
import { MetricCard } from '../common/MetricCard';
import { GitMerge, Clock, UserCheck, UserX, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';

interface FunnelViewProps { records: PatientRecord[]; }

const STAGE_COLORS = [
  { bg: '#eef3fe', border: '#c3d5fa', text: '#3a6ad4', bar: '#5b8dee' },
  { bg: '#eaf7f0', border: '#b3e8cc', text: '#22a05e', bar: '#38c775' },
  { bg: '#f0ebff', border: '#c9b8f5', text: '#6d42d4', bar: '#9b6ff5' },
  { bg: '#fff5e6', border: '#fcd9a0', text: '#b07700', bar: '#f6a623' },
];

export const FunnelView: React.FC<FunnelViewProps> = ({ records }) => {
  const stages = useMemo(() => calculateStageFunnel(records), [records]);
  const total = records.length;
  const retained = records.filter(r => !r.dropoff).length;
  const retPct = total > 0 ? ((retained / total) * 100).toFixed(1) : '0';
  const rxRate = stages[1]?.conversionRate || 0;
  const fillRate = stages[2]?.conversionRate || 0;
  const refillRate = stages[3]?.conversionRate || 0;

  // Breakdown stats
  const privateIns = records.filter(r => r.insurance === 'Private').length;
  const govtIns = records.filter(r => r.insurance === 'Government').length;
  const uninsured = records.filter(r => r.insurance === 'Uninsured').length;
  const paNotReq = records.filter(r => r.pa_stat === 'Not Required').length;
  const paApproved = records.filter(r => r.pa_stat === 'Approved').length;
  const paDelayed = records.filter(r => r.pa_stat === 'Delayed').length;
  const paDenied = records.filter(r => r.pa_stat === 'Denied').length;
  const filled = records.filter(r => r.first_fill_status === 'Filled').length;
  const dropped = total - retained;

  const pct = (n: number) => total > 0 ? ((n / total) * 100).toFixed(1) : '0';

  return (
    <div className="content-page animate-in">
      {/* KPIs */}
      <div className="metrics-grid">
        <MetricCard title="Overall Retention" value={`${retPct}%`} subtitle={`${retained.toLocaleString()} patients stayed`} icon={UserCheck} accentColor="var(--brand-green)" iconBg="var(--brand-green-light)" />
        <MetricCard title="Got a Prescription" value={`${rxRate}%`} subtitle="Diagnosis → Prescription" icon={GitMerge} accentColor="var(--brand-blue)" iconBg="var(--brand-blue-light)" />
        <MetricCard title="First Fill Completed" value={`${fillRate}%`} subtitle="Prescription → First fill" icon={CheckCircle2} accentColor="var(--brand-purple)" iconBg="var(--brand-purple-light)" />
        <MetricCard title="Refill & Continue" value={`${refillRate}%`} subtitle="First fill → Ongoing" icon={Clock} accentColor="var(--brand-orange)" iconBg="var(--brand-orange-light)" />
      </div>

      {/* Stage Pipeline */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div>
            <div className="card-title">Patient Journey — Stage by Stage</div>
            <div className="card-subtitle">How many patients make it through each step of the therapy pathway</div>
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${stages.length}, 1fr)`, gap: 0, position: 'relative' }}>
            {stages.map((st, idx) => {
              const style = STAGE_COLORS[idx % STAGE_COLORS.length];
              const completedPct = total > 0 ? (st.patientsCompleted / total) * 100 : 0;
              const droppedHere = st.patientsDropped;
              const dropPct = st.patientsEntered > 0 ? ((droppedHere / st.patientsEntered) * 100).toFixed(1) : '0';

              return (
                <div key={st.stage} style={{ display: 'flex', alignItems: 'stretch', gap: 0 }}>
                  <div style={{ flex: 1, borderRadius: idx === 0 ? '12px 0 0 12px' : idx === stages.length - 1 ? '0 12px 12px 0' : 0, background: style.bg, border: `1px solid ${style.border}`, padding: 16, position: 'relative', overflow: 'hidden' }}>
                    {/* Stage number */}
                    <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: style.text, marginBottom: 6 }}>
                      Stage 0{idx + 1}
                    </div>

                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, lineHeight: 1.3 }}>
                      {st.stageName.replace(/^\d+\. /, '')}
                    </div>

                    {/* Count */}
                    <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: style.text }}>
                      {st.patientsCompleted.toLocaleString()}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 10 }}>
                      {completedPct.toFixed(1)}% of cohort
                    </div>

                    {/* Progress bar */}
                    <div style={{ height: 4, background: 'rgba(0,0,0,0.08)', borderRadius: 99, marginBottom: 10, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${completedPct}%`, background: style.bar, borderRadius: 99, transition: 'width 0.5s ease' }} />
                    </div>

                    {/* Dropoff info */}
                    {idx > 0 && droppedHere > 0 && (
                      <div style={{ fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 5, color: '#c04040' }}>
                        <XCircle size={12} />
                        <span><strong>{droppedHere.toLocaleString()}</strong> dropped here ({dropPct}%)</span>
                      </div>
                    )}
                    {idx > 0 && (
                      <div style={{ fontSize: 10.5, color: 'var(--text-muted)', marginTop: 4 }}>
                        Avg. {st.medianDays}d transition time
                      </div>
                    )}
                  </div>

                  {/* Arrow between stages */}
                  {idx < stages.length - 1 && (
                    <div style={{ display: 'flex', alignItems: 'center', padding: '0 4px', color: 'var(--text-light)' }}>
                      <ArrowRight size={16} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Flow Breakdown Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Insurance & PA breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Insurance Coverage Breakdown</div>
          </div>
          <div className="card-body">
            {[
              { label: 'Private Insurance', count: privateIns, color: '#5b8dee' },
              { label: 'Government (Medicaid/Medicare)', count: govtIns, color: '#38c775' },
              { label: 'Uninsured', count: uninsured, color: '#f45a5a' },
            ].map(row => (
              <div key={row.label} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12.5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: row.color, display: 'inline-block' }} />
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{row.label}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {row.count.toLocaleString()} ({pct(row.count)}%)
                  </span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct(row.count)}%`, background: row.color, borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prior Auth breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Prior Authorization Status</div>
          </div>
          <div className="card-body">
            {[
              { label: 'Not Required', count: paNotReq, color: '#a0aec0' },
              { label: 'PA Approved', count: paApproved, color: '#38c775' },
              { label: 'PA Delayed (>14 days)', count: paDelayed, color: '#f6a623' },
              { label: 'PA Denied', count: paDenied, color: '#f45a5a' },
            ].map(row => (
              <div key={row.label} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3, fontSize: 12.5 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: row.color, display: 'inline-block' }} />
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{row.label}</span>
                  </div>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {row.count.toLocaleString()} ({pct(row.count)}%)
                  </span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct(row.count)}%`, background: row.color, borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* First fill outcome */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">First Fill Outcome</div>
          </div>
          <div className="card-body" style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Prescription Filled', count: filled, color: '#38c775', icon: <CheckCircle2 size={18} color="#38c775" /> },
              { label: 'Not Filled / Abandoned', count: total - filled, color: '#f45a5a', icon: <XCircle size={18} color="#f45a5a" /> },
            ].map(row => (
              <div key={row.label} style={{ flex: 1, padding: '16px', borderRadius: 12, background: `${row.color}10`, border: `1px solid ${row.color}30`, textAlign: 'center' }}>
                <div style={{ marginBottom: 8 }}>{row.icon}</div>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: 'var(--font-mono)', color: row.color }}>{row.count.toLocaleString()}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{pct(row.count)}% of cohort</div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)', marginTop: 4 }}>{row.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Final persistence */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Long-Term Therapy Outcome</div>
          </div>
          <div className="card-body" style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Retained on Therapy', count: retained, color: '#38c775' },
              { label: 'Discontinued Therapy', count: dropped, color: '#f45a5a' },
            ].map(row => (
              <div key={row.label} style={{ flex: 1, padding: '16px', borderRadius: 12, background: `${row.color}10`, border: `1px solid ${row.color}30`, textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 900, fontFamily: 'var(--font-mono)', color: row.color }}>{row.count.toLocaleString()}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: row.color }}>{pct(row.count)}%</div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>{row.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
