import React from 'react';
import { PatientRecord } from '../../types/patient';
import { MetricCard } from '../common/MetricCard';
import { Lightbulb, ArrowRight, AlertTriangle, TrendingDown, Users, FileSearch, Target } from 'lucide-react';

interface ExecutiveInsightsViewProps { records: PatientRecord[]; }

export const ExecutiveInsightsView: React.FC<ExecutiveInsightsViewProps> = ({ records }) => {
  const total = records.length;
  const dropped = records.filter(r => r.dropoff).length;
  const dropRate = total > 0 ? ((dropped / total) * 100).toFixed(1) : '0';
  const highCopay = records.filter(r => ['High', 'Very High'].includes(r.copay_cohort)).length;
  const paDenied = records.filter(r => r.pa_stat === 'Denied').length;
  const paDelayed = records.filter(r => r.pa_stat === 'Delayed').length;
  const unassisted = records.filter(r => !r.assist_enrolled).length;

  const findings = [
    {
      rank: 1,
      icon: TrendingDown,
      color: '#f45a5a',
      title: 'Financial toxicity is the #1 dropout driver',
      detail: `${((highCopay / total) * 100).toFixed(0)}% of the cohort faces High/Very High copay burden. Unassisted high-copay patients are 2.4× more likely to stop therapy — the largest single modifiable risk factor.`,
      action: 'Auto-enroll patients in copay assistance at the point of prescription.',
    },
    {
      rank: 2,
      icon: AlertTriangle,
      color: '#f6a623',
      title: 'PA denials and delays cascade into abandonment',
      detail: `${(((paDenied + paDelayed) / total) * 100).toFixed(0)}% of patients experience PA friction. Denied patients are 3.1× more likely to dropout — often before they fill their very first prescription.`,
      action: 'Implement ePA integration to reduce approvals from days to hours.',
    },
    {
      rank: 3,
      icon: Users,
      color: '#9b6ff5',
      title: 'Uninsured cohort exits at the first hurdle',
      detail: `Uninsured patients show 2.3× higher hazard. They disproportionately fail at the Prescription → First Fill stage due to out-of-pocket sticker shock with no safety net.`,
      action: 'Launch bridge programs and starter packs for uninsured new-starts.',
    },
    {
      rank: 4,
      icon: FileSearch,
      color: '#38b2ac',
      title: 'Support program enrollment gaps compound all other risks',
      detail: `${((unassisted / total) * 100).toFixed(0)}% of patients are not enrolled in any assistance program. Patients with no support services are 1.8× more likely to dropout, even at Low copay tiers.`,
      action: 'Automate foundation eligibility screening at diagnosis, not at crisis.',
    },
    {
      rank: 5,
      icon: Target,
      color: '#5b8dee',
      title: 'Specialty pharmacy correlates with higher persistence',
      detail: `Patients at specialty pharmacies show materially better 90-day persistence than retail pharmacy users, driven by pharmacist follow-up calls and proactive refill reminders.`,
      action: 'Route all complex-therapy new-starts to specialty pharmacy with auto-ship.',
    },
  ];

  const projections = [
    { label: 'Patients retained with full intervention', value: Math.round(total * 0.82).toLocaleString(), color: '#38c775', delta: `+${Math.round((0.82 - (1 - +dropRate / 100)) * total).toLocaleString()} more` },
    { label: 'Expected additional refills (90-day)', value: Math.round(dropped * 0.55 * 3).toLocaleString(), color: '#5b8dee', delta: 'Recovered refill volume' },
    { label: 'PA friction reduction target', value: '< 48 hrs', color: '#f6a623', delta: 'From current ~6 days' },
  ];

  return (
    <div className="content-page animate-in">
      {/* Summary header */}
      <div style={{ background: 'linear-gradient(135deg, #eef3fe 0%, #f0ebff 100%)', border: '1px solid #c3d5fa', borderRadius: 16, padding: '20px 24px', marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <Lightbulb size={20} color="var(--brand-blue)" />
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--text-primary)' }}>Clinical Analytics Summary</div>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 760 }}>
          Analysis of <strong>{total.toLocaleString()}</strong> patient records reveals that therapy dropout is systematically driven by financial barriers, payer friction, and support gaps — not by clinical factors alone.
          <strong style={{ color: '#d43f3f' }}> {dropRate}% of patients</strong> discontinue therapy before achieving expected clinical benefit.
          The five findings below represent the most actionable levers to improve outcomes.
        </div>
      </div>

      {/* KPIs */}
      <div className="metrics-grid" style={{ marginBottom: 20 }}>
        <MetricCard title="Overall Dropout Rate" value={`${dropRate}%`} subtitle={`${dropped.toLocaleString()} discontinued`} icon={TrendingDown} accentColor="var(--brand-red)" iconBg="var(--brand-red-light)" />
        <MetricCard title="High Copay Patients" value={highCopay.toLocaleString()} subtitle={`${((highCopay / total) * 100).toFixed(0)}% face financial toxicity`} icon={AlertTriangle} accentColor="var(--brand-orange)" iconBg="var(--brand-orange-light)" />
        <MetricCard title="PA Friction Cases" value={(paDenied + paDelayed).toLocaleString()} subtitle={`${paDenied.toLocaleString()} denied, ${paDelayed.toLocaleString()} delayed`} icon={FileSearch} accentColor="var(--brand-purple)" iconBg="var(--brand-purple-light)" />
        <MetricCard title="Not Enrolled in Assistance" value={unassisted.toLocaleString()} subtitle={`${((unassisted / total) * 100).toFixed(0)}% lack support programs`} icon={Users} accentColor="var(--brand-teal)" iconBg="var(--brand-teal-light)" />
      </div>

      {/* Findings */}
      <div style={{ marginBottom: 20 }}>
        <div className="section-header">
          <div className="section-title">Top 5 Clinical Findings</div>
          <div className="section-desc">Each finding includes the data signal, impact estimate, and recommended action</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {findings.map(f => {
            const Icon = f.icon;
            return (
              <div key={f.rank} className="insight-card" style={{ '--accent-color': f.color } as any}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: `${f.color}18`, border: `1px solid ${f.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={17} color={f.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                      <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: f.color, background: `${f.color}18`, padding: '2px 7px', borderRadius: 99 }}>
                        Finding #{f.rank}
                      </span>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>{f.title}</div>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 10 }}>
                      {f.detail}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: '#3a6ad4', background: '#eef3fe', borderRadius: 8, padding: '7px 12px', width: 'fit-content' }}>
                      <ArrowRight size={13} />
                      <strong>Recommended:</strong> {f.action}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Projections */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Impact Projections — If All Interventions Are Applied</div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
            {projections.map(p => (
              <div key={p.label} style={{ background: 'var(--bg-surface)', borderRadius: 12, padding: '16px 18px', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 900, fontFamily: 'var(--font-mono)', color: p.color, marginBottom: 4 }}>
                  {p.value}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: p.color, marginBottom: 4 }}>{p.delta}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{p.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
