import React from 'react';
import { ShieldAlert, Lightbulb, TrendingUp, CheckCircle } from 'lucide-react';
import { HazardRatioItem } from '../../types/patient';

interface RiskDriverMatrixProps {
  hazardRatios: HazardRatioItem[];
}

export const RiskDriverMatrix: React.FC<RiskDriverMatrixProps> = ({ hazardRatios }) => {
  const recommendations: Record<string, { category: string; action: string; priority: 'Critical' | 'High' | 'Medium' }> = {
    'Copay Cohort': {
      category: 'Financial Toxicity',
      action: 'Deploy automated point-of-sale co-pay assistance & manufacturer discount cards before First Fill.',
      priority: 'Critical',
    },
    'Prior Authorization': {
      category: 'Payer Friction',
      action: 'Integrate automated EHR-to-Payer electronic Prior Authorization (ePA) to compress approval time under 48 hours.',
      priority: 'Critical',
    },
    'Insurance Status': {
      category: 'Coverage Gap',
      action: 'Establish patient bridge programs and free-trial starter packs for uninsured chronic patients during enrollment.',
      priority: 'High',
    },
    'Patient Assistance': {
      category: 'Support Gap',
      action: 'Automate universal eligibility screening for copay foundation and foundation grants at diagnosis.',
      priority: 'High',
    },
    'Pharmacy Distance': {
      category: 'Access Barrier',
      action: 'Offer free direct-to-home specialty mail order delivery for patients located > 15 km from specialty retail hubs.',
      priority: 'Medium',
    },
    'Disease Indication': {
      category: 'Clinical Complexity',
      action: 'Provide dedicated disease management nurse navigators for high-burden indications (MS, Crohn\'s).',
      priority: 'Medium',
    },
  };

  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 pb-3 border-b border-[var(--border-subtle)] mb-4">
        <Lightbulb className="w-5 h-5 text-cyan-400" />
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">
            Root Cause Risk Driver Impact & Action Playbook
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Direct correlation between clinical barriers, hazard multipliers, and recommended operational interventions
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
              <th className="py-2 px-3 font-semibold">Root Cause Factor</th>
              <th className="py-2 px-3 font-semibold">Category</th>
              <th className="py-2 px-3 font-semibold text-center">Hazard Multiplier</th>
              <th className="py-2 px-3 font-semibold text-center">Affected Sample</th>
              <th className="py-2 px-3 font-semibold">Priority</th>
              <th className="py-2 px-3 font-semibold">Recommended Intervention Playbook</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/40">
            {hazardRatios.slice(0, 6).map((hr, idx) => {
              const rec = recommendations[hr.factor] || {
                category: hr.category,
                action: 'Implement patient journey monitoring and automated adherence reminders.',
                priority: 'Medium',
              };

              const priorityColor =
                rec.priority === 'Critical'
                  ? 'badge-rose'
                  : rec.priority === 'High'
                  ? 'badge-amber'
                  : 'badge-cyan';

              return (
                <tr key={idx} className="hover:bg-[var(--bg-surface)]/50 transition-colors">
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-[var(--text-primary)] block">{hr.level}</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{hr.factor}</span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="badge badge-purple text-[10px]">{rec.category}</span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono">
                    <span className="font-extrabold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">
                      {hr.hr.toFixed(2)}x
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[var(--text-secondary)]">
                    {hr.sampleSize.toLocaleString()} pts
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={`badge ${priorityColor} text-[10px]`}>{rec.priority}</span>
                  </td>
                  <td className="py-2.5 px-3 text-[var(--text-secondary)] leading-relaxed max-w-sm">
                    {rec.action}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
