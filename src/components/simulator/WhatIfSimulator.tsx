import React, { useState, useMemo } from 'react';
import { PatientRecord, SimulatorParams } from '../../types/patient';
import { runSimulation } from '../../utils/simulationMath';
import { MetricCard } from '../common/MetricCard';
import { UserPlus, TrendingUp, RotateCcw, Sparkles, HeartHandshake, FileCheck, Truck, PhoneCall } from 'lucide-react';
import {
  ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

interface WhatIfSimulatorProps { records: PatientRecord[]; }

export const WhatIfSimulator: React.FC<WhatIfSimulatorProps> = ({ records }) => {
  const [params, setParams] = useState<SimulatorParams>({
    assistanceExpansionPct: 70,
    paExpeditedPct: 60,
    pharmacyAccessExpansionPct: 50,
    refillAdherenceBoostPct: 40,
  });

  const simulation = useMemo(() => runSimulation(records, params), [records, params]);

  const chartData = useMemo(() => {
    const out: any[] = [];
    for (let t = 0; t <= 120; t++) {
      let bVal = 100, sVal = 100;
      let bi = 0, si = 0;
      while (bi < simulation.baselineKM.data.length && simulation.baselineKM.data[bi].time <= t) {
        bVal = +(simulation.baselineKM.data[bi].survival * 100).toFixed(1); bi++;
      }
      while (si < simulation.simulatedKM.data.length && simulation.simulatedKM.data[si].time <= t) {
        sVal = +(simulation.simulatedKM.data[si].survival * 100).toFixed(1); si++;
      }
      out.push({ time: t, baseline: bVal, simulated: sVal });
    }
    return out;
  }, [simulation]);

  const levers = [
    { key: 'assistanceExpansionPct' as const, label: 'Co-pay Assistance Program', desc: 'Auto-enroll high-copay patients in manufacturer savings cards at point of prescription', icon: HeartHandshake, color: '#9b6ff5' },
    { key: 'paExpeditedPct' as const, label: 'Fast-Track Prior Authorization', desc: 'Integrate electronic PA (ePA) into prescriber EHR to cut approval time under 48 hours', icon: FileCheck, color: '#f6a623' },
    { key: 'pharmacyAccessExpansionPct' as const, label: 'Home Delivery Pharmacy', desc: 'Route rural patients (>15km away) to specialty mail-order delivery', icon: Truck, color: '#38c775' },
    { key: 'refillAdherenceBoostPct' as const, label: 'Nurse Navigator Outreach', desc: 'Proactive adherence call 7 days before each expected refill date', icon: PhoneCall, color: '#f45a5a' },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const b = payload.find((p: any) => p.dataKey === 'baseline')?.value;
    const s = payload.find((p: any) => p.dataKey === 'simulated')?.value;
    return (
      <div className="custom-tooltip">
        <div className="tooltip-title">Day {label}</div>
        <div className="tooltip-row"><span style={{ color: '#8898aa' }}>Without intervention:</span><span className="tooltip-val">{b}%</span></div>
        <div className="tooltip-row"><span style={{ color: '#38c775', fontWeight: 600 }}>With intervention:</span><span className="tooltip-val" style={{ color: '#38c775' }}>{s}%</span></div>
        <div style={{ marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--border-light)', fontSize: 11, color: '#38c775', fontWeight: 700 }}>
          +{(+s - +b).toFixed(1)}% more patients retained
        </div>
      </div>
    );
  };

  return (
    <div className="content-page animate-in">
      {/* Header explanation */}
      <div style={{ background: '#f0f6ff', border: '1px solid #c3d5fa', borderRadius: 14, padding: '16px 20px', marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#2a4fa8', marginBottom: 4 }}>
          🧪 What-If Policy Simulator
        </div>
        <div style={{ fontSize: 12.5, color: '#4a6eab', lineHeight: 1.6 }}>
          Adjust the sliders below to simulate the effect of clinical and operational interventions on patient therapy persistence.
          The chart will show the predicted improvement in the survival curve compared to current baseline outcomes.
        </div>
      </div>

      {/* Metrics */}
      <div className="metrics-grid" style={{ marginBottom: 20 }}>
        <MetricCard title="Additional Patients Retained" value={`+${simulation.additionalRetained.toLocaleString()}`} subtitle="Saved from dropping out" icon={UserPlus} accentColor="var(--brand-green)" iconBg="var(--brand-green-light)" />
        <MetricCard title="Retention Improvement" value={`+${simulation.pctLift}%`} subtitle={`${simulation.baselineRetentionPct}% → ${simulation.simulatedRetentionPct}%`} icon={TrendingUp} accentColor="var(--brand-blue)" iconBg="var(--brand-blue-light)" />
        <MetricCard title="Copay Dropoffs Prevented" value={simulation.preventedHighCostDropoffs.toLocaleString()} subtitle="Via assistance programs" icon={HeartHandshake} accentColor="var(--brand-purple)" iconBg="var(--brand-purple-light)" />
        <MetricCard title="PA Dropoffs Prevented" value={simulation.preventedPADelayDropoffs.toLocaleString()} subtitle="Via fast-track PA" icon={FileCheck} accentColor="var(--brand-orange)" iconBg="var(--brand-orange-light)" />
      </div>

      {/* Main Grid: Controls + Chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 16 }}>
        {/* Controls */}
        <div className="card" style={{ height: 'fit-content' }}>
          <div className="card-header" style={{ justifyContent: 'space-between' }}>
            <div className="card-title">Intervention Levers</div>
            <button className="btn btn-ghost btn-sm" onClick={() => setParams({ assistanceExpansionPct: 0, paExpeditedPct: 0, pharmacyAccessExpansionPct: 0, refillAdherenceBoostPct: 0 })}>
              <RotateCcw size={11} /> Reset
            </button>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {levers.map(lever => {
              const Icon = lever.icon;
              return (
                <div key={lever.key}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                      <Icon size={14} color={lever.color} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>{lever.label}</span>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, fontFamily: 'var(--font-mono)', color: lever.color }}>
                      {params[lever.key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0} max={100} step={5}
                    value={params[lever.key]}
                    onChange={e => setParams({ ...params, [lever.key]: +e.target.value })}
                    style={{ accentColor: lever.color }}
                  />
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, marginTop: 4 }}>
                    {lever.desc}
                  </div>
                </div>
              );
            })}

            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
              onClick={() => setParams({ assistanceExpansionPct: 100, paExpeditedPct: 90, pharmacyAccessExpansionPct: 85, refillAdherenceBoostPct: 75 })}
            >
              <Sparkles size={13} /> Apply Full Intervention Package
            </button>
          </div>
        </div>

        {/* Chart */}
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Predicted Survival Curve — Before vs After Interventions</div>
              <div className="card-subtitle">
                Dashed line = current baseline. Solid green = predicted outcome with your selected interventions.
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 16, height: 2, background: '#c0c8d8', borderRadius: 99 }} />
                <span style={{ color: 'var(--text-muted)' }}>Baseline</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 16, height: 3, background: '#38c775', borderRadius: 99 }} />
                <span style={{ color: '#22a05e', fontWeight: 600 }}>With Intervention</span>
              </div>
            </div>
          </div>
          <div className="card-body">
            <div style={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f8" vertical={false} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#8898aa' }} tickLine={false} axisLine={{ stroke: '#e4e8f0' }} unit="d" />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#8898aa' }} tickLine={false} axisLine={false} unit="%" width={36} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="stepAfter" dataKey="baseline" stroke="#c0c8d8" strokeWidth={2} strokeDasharray="5 4" dot={false} name="Baseline" isAnimationActive={false} />
                  <Line type="stepAfter" dataKey="simulated" stroke="#38c775" strokeWidth={3} dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#38c775', fill: '#fff' }} name="Simulated" isAnimationActive={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Summary footer */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-light)' }}>
              {[
                { label: 'Pharmacy Rescued', value: `+${simulation.preventedPharmacyDropoffs}`, color: '#38c775' },
                { label: 'Refills Rescued', value: `+${simulation.preventedRefillDropoffs}`, color: '#9b6ff5' },
                { label: '90d Persistence', value: `${simulation.baselineKM.survivalRate90}% → ${simulation.simulatedKM.survivalRate90}%`, color: '#5b8dee' },
                { label: 'Total Lives Saved', value: `+${simulation.additionalRetained}`, color: '#38c775' },
              ].map(m => (
                <div key={m.label} style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--bg-surface)', textAlign: 'center' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{m.label}</div>
                  <div style={{ fontSize: 14, fontWeight: 800, fontFamily: 'var(--font-mono)', color: m.color }}>{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
