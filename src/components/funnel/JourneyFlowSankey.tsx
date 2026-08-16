import React from 'react';
import { PatientRecord } from '../../types/patient';
import { Network, ArrowRight, ShieldCheck, UserX, AlertTriangle } from 'lucide-react';

interface JourneyFlowSankeyProps {
  records: PatientRecord[];
}

export const JourneyFlowSankey: React.FC<JourneyFlowSankeyProps> = ({ records }) => {
  const total = records.length;
  if (total === 0) return null;

  // Segment 1: Insurance & Copay Tier
  const privateIns = records.filter((r) => r.insurance === 'Private').length;
  const govtIns = records.filter((r) => r.insurance === 'Government').length;
  const uninsured = records.filter((r) => r.insurance === 'Uninsured').length;

  // Segment 2: PA Status
  const paApproved = records.filter((r) => r.pa_stat === 'Approved').length;
  const paDelayed = records.filter((r) => r.pa_stat === 'Delayed').length;
  const paDenied = records.filter((r) => r.pa_stat === 'Denied').length;
  const paNotReq = records.filter((r) => r.pa_stat === 'Not Required').length;

  // Segment 3: First Fill
  const filled = records.filter((r) => r.first_fill_status === 'Filled').length;
  const notFilled = total - filled;

  // Segment 4: Continued Therapy vs Dropped
  const retained = records.filter((r) => !r.dropoff).length;
  const dropped = total - retained;

  const getPct = (n: number) => ((n / total) * 100).toFixed(1);

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] mb-5">
        <div>
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Patient Pathway & Cohort Flow Matrix
            </h3>
            <span className="badge badge-cyan font-mono text-[10px]">Transition Topology</span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Macro pathway flow illustrating how payer coverage and prior auth dictate first fill and therapy retention
          </p>
        </div>
      </div>

      {/* 4 Connected Flow Columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
        {/* Column 1: Insurance Coverage */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)] block mb-1">
            1. Payer Coverage
          </span>
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Private Insurance</span>
              <span className="metric-mono">{getPct(privateIns)}%</span>
            </div>
            <span className="text-[11px] text-cyan-300 font-mono">{privateIns.toLocaleString()} pts</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Government (Medicaid/Care)</span>
              <span className="metric-mono">{getPct(govtIns)}%</span>
            </div>
            <span className="text-[11px] text-indigo-300 font-mono">{govtIns.toLocaleString()} pts</span>
          </div>
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Uninsured / Cash</span>
              <span className="metric-mono">{getPct(uninsured)}%</span>
            </div>
            <span className="text-[11px] text-rose-300 font-mono">{uninsured.toLocaleString()} pts</span>
          </div>
        </div>

        {/* Column 2: Prior Authorization */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)] block mb-1">
            2. Prior Authorization
          </span>
          <div className="p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Not Required</span>
              <span className="metric-mono">{getPct(paNotReq)}%</span>
            </div>
            <span className="text-[10px] text-[var(--text-muted)] font-mono">{paNotReq.toLocaleString()} pts</span>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>PA Approved</span>
              <span className="metric-mono text-emerald-400">{getPct(paApproved)}%</span>
            </div>
            <span className="text-[10px] text-emerald-300 font-mono">{paApproved.toLocaleString()} pts</span>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>PA Delayed (&gt;14d)</span>
              <span className="metric-mono text-amber-400">{getPct(paDelayed)}%</span>
            </div>
            <span className="text-[10px] text-amber-300 font-mono">{paDelayed.toLocaleString()} pts</span>
          </div>
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>PA Denied</span>
              <span className="metric-mono text-rose-400">{getPct(paDenied)}%</span>
            </div>
            <span className="text-[10px] text-rose-300 font-mono">{paDenied.toLocaleString()} pts</span>
          </div>
        </div>

        {/* Column 3: First Fill Outcome */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)] block mb-1">
            3. First Fill Outcome
          </span>
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Prescription Filled</span>
              <span className="metric-mono text-emerald-400">{getPct(filled)}%</span>
            </div>
            <span className="text-[11px] text-emerald-300 font-mono">{filled.toLocaleString()} filled</span>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs">
            <div className="flex justify-between font-bold text-[var(--text-primary)]">
              <span>Not Filled / Abandoned</span>
              <span className="metric-mono text-rose-400">{getPct(notFilled)}%</span>
            </div>
            <span className="text-[11px] text-rose-300 font-mono">{notFilled.toLocaleString()} lost</span>
          </div>
        </div>

        {/* Column 4: Long-Term Persistence */}
        <div className="space-y-2">
          <span className="text-[11px] font-bold uppercase text-[var(--text-muted)] block mb-1">
            4. Long-Term Persistence
          </span>
          <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/50 text-xs shadow-md">
            <div className="flex items-center gap-1.5 text-emerald-400 font-bold mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Sustained Retention</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xl font-extrabold text-[var(--text-primary)] metric-mono">
                {retained.toLocaleString()}
              </span>
              <span className="font-bold text-emerald-400 metric-mono text-sm">{getPct(retained)}%</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gradient-to-br from-rose-500/20 to-pink-500/20 border border-rose-500/50 text-xs">
            <div className="flex items-center gap-1.5 text-rose-400 font-bold mb-1">
              <UserX className="w-4 h-4" />
              <span>Overall Discontinued</span>
            </div>
            <div className="flex justify-between items-baseline">
              <span className="text-xl font-extrabold text-[var(--text-primary)] metric-mono">
                {dropped.toLocaleString()}
              </span>
              <span className="font-bold text-rose-400 metric-mono text-sm">{getPct(dropped)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
