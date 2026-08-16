import React from 'react';
import { X, User, Calendar, Building2, CreditCard, FileText, Truck, MapPin, AlertTriangle, Activity, CheckCircle2 } from 'lucide-react';
import { PatientRecord } from '../../types/patient';

interface PatientJourneyDrawerProps {
  patient: PatientRecord;
  onClose: () => void;
}

export const PatientJourneyDrawer: React.FC<PatientJourneyDrawerProps> = ({ patient, onClose }) => {
  const p = patient;
  const stages = [
    { label: 'Diagnosis', done: true, note: `${p.disease} (${p.severity})` },
    { label: 'Prescription Written', done: true, note: p.drug },
    { label: 'Insurance / Prior Auth', done: true, note: `${p.insurance} · PA: ${p.pa_stat}`, warning: p.pa_stat === 'Denied' || p.pa_stat === 'Delayed' },
    { label: 'First Fill', done: p.first_fill_status === 'Filled', note: p.first_fill_status, warning: p.first_fill_status !== 'Filled' },
    { label: 'Ongoing Refills', done: !p.dropoff, note: p.dropoff ? `Dropped out ${p.fill_fail ? '— ' + p.fill_fail : ''}` : 'Active on therapy', warning: p.dropoff },
  ];

  const riskColor = p.risk_score > 70 ? '#f45a5a' : p.risk_score > 40 ? '#f6a623' : '#38c775';
  const riskBg = p.risk_score > 70 ? '#fff0f0' : p.risk_score > 40 ? '#fff8e6' : '#e6f7ef';

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer-panel">
        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--bg-surface)' }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{p.id}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Patient Journey Record</div>
          </div>
          <button onClick={onClose} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', borderRadius: 8, padding: '6px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: '20px' }}>
          {/* Risk badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <div style={{ flex: 1, background: riskBg, border: `1px solid ${riskColor}30`, borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 24, fontWeight: 900, fontFamily: 'var(--font-mono)', color: riskColor }}>{p.risk_score}</div>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: riskColor }}>{p.risk_score > 70 ? 'High Risk' : p.risk_score > 40 ? 'Medium Risk' : 'Low Risk'}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Dropout risk score</div>
              </div>
            </div>
            <div style={{ background: p.dropoff ? '#fff0f0' : '#e6f7ef', border: `1px solid ${p.dropoff ? '#f4949430' : '#38c77530'}`, borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              {p.dropoff ? <AlertTriangle size={16} color="#d43f3f" /> : <CheckCircle2 size={16} color="#22a05e" />}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: p.dropoff ? '#d43f3f' : '#22a05e' }}>{p.dropoff ? 'Dropped Out' : 'Active'}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{p.days} days</div>
              </div>
            </div>
          </div>

          {/* Details grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
            {[
              { icon: User, label: 'Disease', value: p.disease },
              { icon: Activity, label: 'Drug', value: p.drug },
              { icon: AlertTriangle, label: 'Severity', value: p.severity },
              { icon: Building2, label: 'Insurance', value: p.insurance },
              { icon: CreditCard, label: 'Copay Tier', value: p.copay_cohort },
              { icon: CreditCard, label: 'Copay Amount', value: `$${p.copay}` },
              { icon: FileText, label: 'Prior Auth', value: p.pa_stat },
              { icon: Truck, label: 'Pharmacy', value: p.pharmacy_type },
              { icon: MapPin, label: 'Region', value: p.region },
              { icon: Calendar, label: 'Diagnosis Date', value: p.diag_date },
            ].map(row => {
              const Icon = row.icon;
              return (
                <div key={row.label} style={{ background: 'var(--bg-surface)', borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-muted)', marginBottom: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Icon size={11} />
                    {row.label}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{row.value}</div>
                </div>
              );
            })}
          </div>

          {/* Journey Timeline */}
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 12 }}>Patient Journey Timeline</div>
          <div className="timeline">
            {stages.map((s, i) => (
              <div key={i} className="timeline-item">
                <div className={`timeline-dot ${s.done ? (s.warning ? 'dropped' : 'done') : ''}`} />
                <div style={{ background: s.warning ? 'var(--brand-red-light)' : 'var(--bg-surface)', borderRadius: 9, padding: '10px 12px', border: `1px solid ${s.warning ? '#f4949430' : 'var(--border-light)'}` }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: s.warning ? '#d43f3f' : 'var(--text-primary)' }}>{s.label}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>{s.note}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Drop reason */}
          {p.dropoff && p.fill_fail && (
            <div style={{ marginTop: 16, padding: '14px 16px', background: '#fff5e6', borderRadius: 12, border: '1px solid #fcd9a0' }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#8c5a00', marginBottom: 4 }}>Primary Dropout Reason</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#6b3f00' }}>{p.fill_fail}</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};
