import { PatientRecord, SimulatorParams, SimulationResult } from '../types/patient';
import { calculateKaplanMeier } from './survivalMath';

/**
 * Runs counterfactual What-If survival simulations under policy interventions
 */
export function runSimulation(
  records: PatientRecord[],
  params: SimulatorParams
): SimulationResult {
  const total = records.length;
  if (total === 0) {
    const dummyKM = calculateKaplanMeier([]);
    return {
      baselineRetained: 0,
      simulatedRetained: 0,
      additionalRetained: 0,
      baselineRetentionPct: 0,
      simulatedRetentionPct: 0,
      pctLift: 0,
      preventedHighCostDropoffs: 0,
      preventedPADelayDropoffs: 0,
      preventedPharmacyDropoffs: 0,
      preventedRefillDropoffs: 0,
      baselineKM: dummyKM,
      simulatedKM: dummyKM,
    };
  }

  // Baseline survival curve
  const baselineKM = calculateKaplanMeier(records, 'baseline', 'Baseline Cohort', '#94a3b8');
  const baselineRetained = records.filter((r) => !r.dropoff).length;
  const baselineRetentionPct = Number(((baselineRetained / total) * 100).toFixed(1));

  let preventedHighCost = 0;
  let preventedPADelay = 0;
  let preventedPharmacy = 0;
  let preventedRefill = 0;

  // Simulate counterfactual outcomes for each patient
  const simulatedRecords: PatientRecord[] = records.map((r) => {
    // If patient already retained, they stay retained
    if (!r.dropoff) {
      return { ...r };
    }

    let preventDropoff = false;

    // 1. Co-pay Assistance Program Intervention
    // High / Very High Copay patients who were not enrolled
    if (
      (r.copay_cohort === 'Very High' || r.copay_cohort === 'High' || r.fill_fail === 'High Cost') &&
      !r.assist_enrolled
    ) {
      const pSave = (params.assistanceExpansionPct / 100) * 0.72; // 72% efficacy of copay card
      // Deterministic hash based on ID to avoid random flicker on re-render
      const hashVal = pseudoHash(r.id + '_assist');
      if (hashVal < pSave) {
        preventDropoff = true;
        preventedHighCost++;
      }
    }

    // 2. PA Turnaround Expedited Intervention
    if (
      !preventDropoff &&
      (r.pa_stat === 'Delayed' || r.pa_stat === 'Denied' || r.fill_fail === 'PA Delay' || r.fill_fail === 'PA Denial')
    ) {
      const pSave = (params.paExpeditedPct / 100) * 0.65; // 65% rescue rate of digital PA workflow
      const hashVal = pseudoHash(r.id + '_pa');
      if (hashVal < pSave) {
        preventDropoff = true;
        preventedPADelay++;
      }
    }

    // 3. Pharmacy Access & Home Delivery Expansion
    if (
      !preventDropoff &&
      (r.dist > 15 || r.fill_fail === 'Pharmacy Access' || r.refill_fail === 'Pharmacy Access')
    ) {
      const pSave = (params.pharmacyAccessExpansionPct / 100) * 0.80; // 80% rescue rate of mail delivery
      const hashVal = pseudoHash(r.id + '_pharmacy');
      if (hashVal < pSave) {
        preventDropoff = true;
        preventedPharmacy++;
      }
    }

    // 4. Refill Adherence & Patient Support Hub
    if (
      !preventDropoff &&
      (r.refill_fail === 'Support Gap' || r.refill_fail === 'Cost' || r.days_late > 5)
    ) {
      const pSave = (params.refillAdherenceBoostPct / 100) * 0.58; // 58% rescue rate of nurse navigator
      const hashVal = pseudoHash(r.id + '_refill');
      if (hashVal < pSave) {
        preventDropoff = true;
        preventedRefill++;
      }
    }

    if (preventDropoff) {
      // Counterfactually extended survival time
      return {
        ...r,
        dropoff: false,
        event: 0,
        days: Math.max(r.days, Math.min(180, r.days + 60 + Math.floor(pseudoHash(r.id) * 60))),
        last_stage: 'Continued Therapy',
        drop_stage: '',
      };
    }

    return { ...r };
  });

  const simulatedRetained = simulatedRecords.filter((r) => !r.dropoff).length;
  const additionalRetained = simulatedRetained - baselineRetained;
  const simulatedRetentionPct = Number(((simulatedRetained / total) * 100).toFixed(1));
  const pctLift = Number((simulatedRetentionPct - baselineRetentionPct).toFixed(1));

  // Simulated survival curve
  const simulatedKM = calculateKaplanMeier(
    simulatedRecords,
    'simulated',
    'Simulated Intervention',
    '#10b981'
  );

  return {
    baselineRetained,
    simulatedRetained,
    additionalRetained,
    baselineRetentionPct,
    simulatedRetentionPct,
    pctLift,
    preventedHighCostDropoffs: preventedHighCost,
    preventedPADelayDropoffs: preventedPADelay,
    preventedPharmacyDropoffs: preventedPharmacy,
    preventedRefillDropoffs: preventedRefill,
    baselineKM,
    simulatedKM,
  };
}

function pseudoHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs((hash % 10000) / 10000);
}
