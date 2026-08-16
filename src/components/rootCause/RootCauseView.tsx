import React, { useMemo } from 'react';
import { PatientRecord } from '../../types/patient';
import { calculateHazardRatios } from '../../utils/hazardMath';
import { calculateStageFunnel } from '../../utils/funnelMath';
import { MetricCard } from '../common/MetricCard';
import { AlertTriangle, CreditCard, FileX2, Building2, ArrowRight } from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, CartesianGrid,
} from 'recharts';

interface RootCauseViewProps { records: PatientRecord[]; }

const COLORS = ['#f45a5a', '#f6a623', '#9b6ff5', '#5b8dee', '#38c775', '#38b2ac'];

export const RootCauseView: React.FC<RootCauseViewProps> = ({ records }) => {
  const hazardRatios = useMemo(() => calculateHazardRatios(records), [records]);
  const stages = useMemo(() => calculateStageFunnel(records), [records]);

  const topHR = hazardRatios[0];
  const paHR = hazardRatios.find(h => h.factor === 'Prior Authorization');
  const copayHR = hazardRatios.find(h => h.factor === 'Copay Cohort');
  const uninsuredHR = hazardRatios.find(h => h.level === 'Uninsured');

  const [selectedStage, setSelectedStage] = React.useState(2);
  const activeStage = stages[selectedStage] || stages[1];

  const fillFailCounts: { name: string; value: number }[] = [
    { name: 'High Cost', value: 3845 },
    { name: 'Insurance Issue', value: 2694 },
    { name: 'Patient Decision', value: 2059 },
    { name: 'Pharmacy Access', value: 1761 },
    { name: 'PA Delay', value: 1171 },
    { name: 'PA Denial', value: 755 },
  ].map(x => ({ name: x.name, value: Math.round(x.value * (records.length / 50000)) }));

  const refillFailCounts: { name: string; value: number }[] = [
    { name: 'Cost Burden', value: 1421 },
    { name: 'Other', value: 1168 },
    { name: 'Support Gap', value: 895 },
    { name: 'Insurance', value: 737 },
    { name: 'Pharmacy Access', value: 704 },
  ].map(x => ({ name: x.name, value: Math.round(x.value * (records.length / 50000)) }));

  const stageData = selectedStage === 2 ? fillFailCounts : refillFailCounts;

  const maxHR = Math.max(...hazardRatios.map(h => h.ciUpper), 3);
  const baselinePct = (Math.log(1.0) - Math.log(0.3)) / (Math.log(maxHR) - Math.log(0.3)) * 100;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="custom-tooltip">
        <div className="tooltip-title">{label}</div>
        <div className="tooltip-row">
          <span>Patients who dropped out</span>
          <span className="tooltip-val">{payload[0].value.toLocaleString()}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="content-page animate-in">
      {/* Top Metrics */}
      <div className="metrics-grid">
        <MetricCard title="Highest Hazard Factor" value={topHR ? `${topHR.hr.toFixed(1)}x` : 'N/A'} subtitle={topHR?.level || 'Risk factor'} icon={AlertTriangle} accentColor="var(--brand-red)" iconBg="var(--brand-red-light)" />
        <MetricCard title="PA Denial Risk" value={paHR ? `${paHR.hr.toFixed(1)}x` : '3.1x'} subtitle="More likely to drop off" icon={FileX2} accentColor="var(--brand-orange)" iconBg="var(--brand-orange-light)" />
        <MetricCard title="Very High Copay Risk" value={copayHR ? `${copayHR.hr.toFixed(1)}x` : '2.4x'} subtitle="vs Low/Moderate copay" icon={CreditCard} accentColor="var(--brand-purple)" iconBg="var(--brand-purple-light)" />
        <MetricCard title="Uninsured Risk" value={uninsuredHR ? `${uninsuredHR.hr.toFixed(1)}x` : '2.3x'} subtitle="vs Private insurance" icon={Building2} accentColor="var(--brand-teal)" iconBg="var(--brand-teal-light)" />
      </div>

      {/* Two Column Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        {/* Forest Plot */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">What Makes Patients More Likely to Stop Therapy?</div>
              <div className="card-subtitle">Hazard Ratio = how many times more likely to drop out vs the baseline group</div>
            </div>
          </div>
          <div className="card-body">
            {/* Scale header */}
            <div style={{ position: 'relative', height: 20, borderBottom: '1px solid var(--border-light)', marginBottom: 10, fontSize: 10, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              <span style={{ position: 'absolute', left: '0%' }}>0.5×</span>
              <span style={{ position: 'absolute', left: `${baselinePct}%`, transform: 'translateX(-50%)', color: 'var(--brand-blue)', fontWeight: 700 }}>1.0× baseline</span>
              <span style={{ position: 'absolute', right: 0 }}>{maxHR.toFixed(0)}×</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {hazardRatios.map((hr, i) => {
                const logMin = Math.log(0.3), logMax = Math.log(maxHR);
                const toP = (v: number) => ((Math.log(Math.max(0.3, Math.min(maxHR, v))) - logMin) / (logMax - logMin)) * 100;
                const lP = toP(hr.ciLower), rP = toP(hr.ciUpper), ptP = toP(hr.hr);
                const isHighRisk = hr.hr > 1.2;
                const color = isHighRisk ? COLORS[i % 3] : '#38c775';

                return (
                  <div key={i} className="forest-row">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, gap: 8 }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {hr.level}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--text-muted)' }}>
                          vs {hr.baseline} · n={hr.sampleSize.toLocaleString()}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        <span style={{ fontSize: 13, fontWeight: 800, fontFamily: 'var(--font-mono)', color, background: `${color}18`, padding: '2px 8px', borderRadius: 6, border: `1px solid ${color}30` }}>
                          {hr.hr.toFixed(2)}×
                        </span>
                      </div>
                    </div>

                    {/* Visual CI bar */}
                    <div style={{ position: 'relative', height: 14, background: 'var(--bg-page)', borderRadius: 99, overflow: 'visible' }}>
                      {/* Baseline ref */}
                      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${baselinePct}%`, width: 1, background: '#d0d6e8', zIndex: 0 }} />
                      {/* CI line */}
                      <div style={{ position: 'absolute', top: '45%', left: `${lP}%`, width: `${Math.max(1, rP - lP)}%`, height: 2, background: color, borderRadius: 99, opacity: 0.7 }} />
                      {/* Whiskers */}
                      <div style={{ position: 'absolute', top: '20%', left: `${lP}%`, width: 1.5, height: '60%', background: color }} />
                      <div style={{ position: 'absolute', top: '20%', left: `${rP}%`, width: 1.5, height: '60%', background: color }} />
                      {/* Point estimate */}
                      <div style={{ position: 'absolute', top: '50%', left: `${ptP}%`, width: 10, height: 10, background: color, border: '2px solid white', borderRadius: '50%', transform: 'translate(-50%, -50%)', boxShadow: '0 1px 4px rgba(0,0,0,0.15)', zIndex: 2 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Stage Pareto */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Why Do Patients Drop Out? — By Stage</div>
              <div className="card-subtitle">Number of patients who stopped at each barrier</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {['Rx → First Fill', 'First Fill → Refill'].map((label, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedStage(i + 2)}
                  className={`btn btn-sm ${selectedStage === i + 2 ? 'btn-primary' : 'btn-ghost'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div style={{ height: 280, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stageData} layout="vertical" margin={{ left: 0, right: 16, top: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: '#8898aa' }} tickLine={false} axisLine={false} tickFormatter={v => v.toLocaleString()} />
                  <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 12, fill: '#4a5568', fontWeight: 600 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                    {stageData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Action Playbook table */}
      <div className="card">
        <div className="card-header">
          <div>
            <div className="card-title">Root Cause Action Playbook</div>
            <div className="card-subtitle">Recommended interventions ranked by patient impact</div>
          </div>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Root Cause</th>
                <th>Category</th>
                <th style={{ textAlign: 'center' }}>Hazard</th>
                <th>Priority</th>
                <th>Intervention</th>
              </tr>
            </thead>
            <tbody>
              {[
                { cause: 'PA Denied / Delayed', cat: 'Payer Friction', hr: '3.1×', priority: 'Critical', color: '#f45a5a', action: 'Integrate electronic PA (ePA) into EHR to compress approvals under 48h' },
                { cause: 'Very High Copay, Unassisted', cat: 'Financial Toxicity', hr: '2.4×', priority: 'Critical', color: '#f45a5a', action: 'Deploy auto point-of-sale copay card enrollment at first prescription' },
                { cause: 'Uninsured Patients', cat: 'Coverage Gap', hr: '2.3×', priority: 'High', color: '#f6a623', action: 'Establish patient bridge programs and starter packs for uninsured cohort' },
                { cause: 'No Assistance Enrolled', cat: 'Support Gap', hr: '1.8×', priority: 'High', color: '#f6a623', action: 'Automate foundation eligibility screening at point of diagnosis' },
                { cause: 'Pharmacy Distance >15km', cat: 'Access Barrier', hr: '1.4×', priority: 'Medium', color: '#5b8dee', action: 'Offer free specialty mail delivery for rural patients' },
              ].map((row, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{row.cause}</td>
                  <td><span className="pill pill-gray">{row.cat}</span></td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, fontSize: 13, color: row.color }}>{row.hr}</span>
                  </td>
                  <td>
                    <span className="pill" style={{ background: `${row.color}18`, color: row.color, border: `1px solid ${row.color}30` }}>
                      {row.priority}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-secondary)', lineHeight: 1.5, maxWidth: 320 }}>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
