import React, { useState } from 'react';
import { X, Download, FileText, CheckCircle2, Copy } from 'lucide-react';
import { PatientRecord, FilterState } from '../../types/patient';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  filteredRecords: PatientRecord[];
  filters: FilterState;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  filteredRecords,
  filters,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    setIsExporting(true);
    setTimeout(() => {
      const headers = [
        'patient_id',
        'age',
        'gender',
        'region',
        'income_band',
        'insurance_type',
        'disease',
        'severity',
        'distance_to_pharmacy_km',
        'drug',
        'pa_required',
        'pa_status',
        'copay_amount',
        'copay_cohort',
        'assistance_eligible',
        'assistance_enrolled',
        'pharmacy_type',
        'first_fill_status',
        'fill_failure_reason',
        'refill_status',
        'refill_failure_reason',
        'last_completed_stage',
        'dropoff_stage',
        'overall_dropoff',
        'survival_days',
        'risk_score',
      ];

      const csvRows = [headers.join(',')];

      for (const r of filteredRecords) {
        const row = [
          r.id,
          r.age,
          r.gender,
          r.region,
          r.income,
          r.insurance,
          `"${r.disease}"`,
          r.severity,
          r.dist,
          r.drug,
          r.pa_req,
          `"${r.pa_stat}"`,
          r.copay,
          `"${r.copay_cohort}"`,
          r.assist_eligible,
          r.assist_enrolled,
          `"${r.pharmacy_type}"`,
          `"${r.first_fill_status}"`,
          `"${r.fill_fail}"`,
          `"${r.refill_status}"`,
          `"${r.refill_fail}"`,
          `"${r.last_stage}"`,
          `"${r.drop_stage}"`,
          r.dropoff,
          r.days,
          r.risk_score,
        ];
        csvRows.push(row.join(','));
      }

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute(
        'download',
        `therapyguard_cohort_export_${new Date().toISOString().slice(0, 10)}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsExporting(false);
      onClose();
    }, 400);
  };

  const handleCopySummary = () => {
    const total = filteredRecords.length;
    const retained = filteredRecords.filter((r) => !r.dropoff).length;
    const dropped = total - retained;
    const rate = ((retained / Math.max(1, total)) * 100).toFixed(1);

    const text = `TherapyGuard Survival Analysis Executive Snapshot
Date: ${new Date().toLocaleDateString()}
Cohort Size: ${total.toLocaleString()} patients
Overall Retention Rate: ${rate}% (${retained.toLocaleString()} retained, ${dropped.toLocaleString()} dropped)
Active Filters: ${JSON.stringify(filters, null, 2)}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="glass-card-static w-full max-w-lg p-6 bg-[var(--bg-card-solid)] border border-[var(--border-subtle)] shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              Export Cohort & Analysis
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Download filtered patient micro-data or statistical report
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] mb-5 text-xs">
          <div className="flex justify-between py-1 border-b border-[var(--border-subtle)]">
            <span className="text-[var(--text-secondary)]">Selected Cohort Size:</span>
            <span className="font-bold text-[var(--text-primary)] metric-mono">
              {filteredRecords.length.toLocaleString()} patients
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-[var(--border-subtle)]">
            <span className="text-[var(--text-secondary)]">Therapy Retention:</span>
            <span className="font-bold text-emerald-400 metric-mono">
              {(
                (filteredRecords.filter((r) => !r.dropoff).length /
                  Math.max(1, filteredRecords.length)) *
                100
              ).toFixed(1)}
              %
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-[var(--text-secondary)]">Estimated Export Format:</span>
            <span className="font-mono text-cyan-400">CSV (Standard Clinical Schema)</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleExportCSV}
            disabled={isExporting}
            className="btn-primary justify-center text-xs py-2.5"
          >
            {isExporting ? (
              <span>Exporting...</span>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export Filtered CSV</span>
              </>
            )}
          </button>

          <button
            onClick={handleCopySummary}
            className="btn-secondary justify-center text-xs py-2.5"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400">Summary Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-cyan-400" />
                <span>Copy Summary Text</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
