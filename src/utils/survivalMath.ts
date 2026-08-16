import { PatientRecord, KMDataPoint, KMSeries, LogRankResult } from '../types/patient';

// Standard colors for stratification cohorts
export const PALETTE = [
  '#06b6d4', // Cyan / Teal
  '#8b5cf6', // Violet / Purple
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#6366f1', // Indigo
  '#14b8a6', // Teal
  '#f97316', // Orange
];

/**
 * Calculates the Kaplan-Meier survival curve for a given cohort of patients
 */
export function calculateKaplanMeier(
  records: PatientRecord[],
  id: string = 'all',
  name: string = 'All Patients',
  color: string = '#06b6d4'
): KMSeries {
  if (records.length === 0) {
    return {
      id,
      name,
      color,
      totalCount: 0,
      eventCount: 0,
      censoredCount: 0,
      medianSurvival: null,
      rmst90: 0,
      survivalRate30: 0,
      survivalRate90: 0,
      data: [],
    };
  }

  // Sort records by survival days ascending
  const sorted = [...records].sort((a, b) => a.days - b.days);
  const totalCount = sorted.length;

  // Group events and censored by exact time
  const timeMap = new Map<number, { events: number; censored: number }>();
  let totalEvents = 0;
  let totalCensored = 0;

  for (const r of sorted) {
    const t = Math.max(0, r.days);
    if (!timeMap.has(t)) {
      timeMap.set(t, { events: 0, censored: 0 });
    }
    const entry = timeMap.get(t)!;
    if (r.event === 1) {
      entry.events++;
      totalEvents++;
    } else {
      entry.censored++;
      totalCensored++;
    }
  }

  const distinctTimes = Array.from(timeMap.keys()).sort((a, b) => a - b);

  let currentAtRisk = totalCount;
  let currentSurvival = 1.0;
  let greenwoodSum = 0;
  let cumHazard = 0;

  const data: KMDataPoint[] = [];

  // Start at t = 0
  data.push({
    time: 0,
    survival: 1.0,
    lowerCI: 1.0,
    upperCI: 1.0,
    cumHazard: 0,
    hazardRate: 0,
    atRisk: totalCount,
    events: 0,
    censored: 0,
  });

  let medianSurvival: number | null = null;

  for (const t of distinctTimes) {
    const { events, censored } = timeMap.get(t)!;
    if (currentAtRisk <= 0) break;

    // Dropoffs at time t
    if (events > 0) {
      const hazardFraction = events / currentAtRisk;
      currentSurvival = currentSurvival * (1 - hazardFraction);
      cumHazard += hazardFraction;

      if (currentAtRisk > events) {
        greenwoodSum += events / (currentAtRisk * (currentAtRisk - events));
      }
    }

    // Standard error via Greenwood's formula
    const se = currentSurvival * Math.sqrt(greenwoodSum);
    const z = 1.96; // 95% Confidence interval
    const lowerCI = Math.max(0, Math.min(1, currentSurvival - z * se));
    const upperCI = Math.max(0, Math.min(1, currentSurvival + z * se));

    // Instantaneous hazard rate proxy (events per at-risk in window)
    const hazardRate = currentAtRisk > 0 ? (events / currentAtRisk) * 100 : 0;

    if (medianSurvival === null && currentSurvival <= 0.5) {
      medianSurvival = t;
    }

    if (t > 0) {
      data.push({
        time: t,
        survival: Number(currentSurvival.toFixed(4)),
        lowerCI: Number(lowerCI.toFixed(4)),
        upperCI: Number(upperCI.toFixed(4)),
        cumHazard: Number(cumHazard.toFixed(4)),
        hazardRate: Number(hazardRate.toFixed(2)),
        atRisk: currentAtRisk,
        events,
        censored,
      });
    }

    currentAtRisk -= (events + censored);
  }

  // Calculate 30-day and 90-day survival rates
  const getSurvivalAt = (day: number) => {
    let s = 1.0;
    for (const pt of data) {
      if (pt.time <= day) s = pt.survival;
      else break;
    }
    return Number((s * 100).toFixed(1));
  };

  const survivalRate30 = getSurvivalAt(30);
  const survivalRate90 = getSurvivalAt(90);

  // Restricted Mean Survival Time (RMST) up to 90 days (Area Under Curve)
  let rmst90 = 0;
  for (let d = 0; d < 90; d++) {
    rmst90 += getSurvivalAt(d) / 100;
  }
  rmst90 = Number(rmst90.toFixed(1));

  return {
    id,
    name,
    color,
    totalCount,
    eventCount: totalEvents,
    censoredCount: totalCensored,
    medianSurvival,
    rmst90,
    survivalRate30,
    survivalRate90,
    data,
  };
}

/**
 * Stratifies a dataset by a categorical attribute and calculates KM curve per stratum
 */
export function calculateStratifiedKM(
  records: PatientRecord[],
  stratumKey: keyof PatientRecord
): KMSeries[] {
  // Group records by stratum
  const groups = new Map<string, PatientRecord[]>();

  for (const r of records) {
    let val = String(r[stratumKey] ?? 'Unknown');
    if (stratumKey === 'assist_enrolled') {
      val = r.assist_enrolled ? 'Assistance Enrolled' : 'Not Enrolled';
    } else if (stratumKey === 'dropoff') {
      val = r.dropoff ? 'Dropped Off' : 'Retained';
    } else if (stratumKey === 'pa_req') {
      val = r.pa_req ? 'PA Required' : 'No PA Required';
    }
    if (!groups.has(val)) {
      groups.set(val, []);
    }
    groups.get(val)!.push(r);
  }

  // Sort groups by sample size descending
  const sortedKeys = Array.from(groups.keys()).sort(
    (a, b) => groups.get(b)!.length - groups.get(a)!.length
  );

  const series: KMSeries[] = [];
  let colorIdx = 0;

  for (const key of sortedKeys) {
    const groupRecords = groups.get(key)!;
    if (groupRecords.length < 5) continue; // Skip tiny cohorts

    const color = PALETTE[colorIdx % PALETTE.length];
    series.push(calculateKaplanMeier(groupRecords, key, key, color));
    colorIdx++;
  }

  return series;
}

/**
 * Log-Rank Hypothesis Test across K groups
 */
export function calculateLogRank(groups: PatientRecord[][]): LogRankResult {
  const validGroups = groups.filter((g) => g.length > 0);
  const K = validGroups.length;

  if (K < 2) {
    return { chiSquare: 0, pValue: 1.0, df: 1, significant: false };
  }

  // Collect all unique failure times
  const timeSet = new Set<number>();
  validGroups.forEach((group) => {
    group.forEach((r) => {
      if (r.event === 1 && r.days > 0) timeSet.add(r.days);
    });
  });

  const sortedTimes = Array.from(timeSet).sort((a, b) => a - b);
  if (sortedTimes.length === 0) {
    return { chiSquare: 0, pValue: 1.0, df: K - 1, significant: false };
  }

  const observed = new Array(K).fill(0);
  const expected = new Array(K).fill(0);

  for (const t of sortedTimes) {
    let totalAtRiskAtT = 0;
    let totalEventsAtT = 0;

    const groupAtRisk = new Array(K).fill(0);
    const groupEvents = new Array(K).fill(0);

    for (let k = 0; k < K; k++) {
      const g = validGroups[k];
      let atRisk = 0;
      let events = 0;
      for (const r of g) {
        if (r.days >= t) atRisk++;
        if (r.days === t && r.event === 1) events++;
      }
      groupAtRisk[k] = atRisk;
      groupEvents[k] = events;
      totalAtRiskAtT += atRisk;
      totalEventsAtT += events;
    }

    if (totalAtRiskAtT > 0 && totalEventsAtT > 0) {
      for (let k = 0; k < K; k++) {
        observed[k] += groupEvents[k];
        expected[k] += groupAtRisk[k] * (totalEventsAtT / totalAtRiskAtT);
      }
    }
  }

  let chiSquare = 0;
  for (let k = 0; k < K; k++) {
    if (expected[k] > 0) {
      chiSquare += Math.pow(observed[k] - expected[k], 2) / expected[k];
    }
  }

  const df = K - 1;
  const pValue = chiSquareSurvival(chiSquare, df);

  return {
    chiSquare: Number(chiSquare.toFixed(2)),
    pValue: Number(pValue.toExponential(3)),
    df,
    significant: pValue < 0.05,
  };
}

/**
 * Approximation of Chi-square upper tail cumulative distribution (p-value)
 */
function chiSquareSurvival(x: number, df: number): number {
  if (x <= 0) return 1.0;
  if (df === 1) {
    // 2 * (1 - NormalCDF(sqrt(x)))
    const z = Math.sqrt(x);
    const t = 1.0 / (1.0 + 0.2316419 * z);
    const poly =
      t * (0.31938153 +
        t * (-0.356563782 +
          t * (1.781477937 +
            t * (-1.821255978 + t * 1.330274429))));
    const normalSurvival = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z) * poly;
    return Math.max(0, Math.min(1, 2 * normalSurvival));
  }

  // Wilson-Hilferty transformation approximation for df >= 2
  const s = 2 / (9 * df);
  const z = (Math.pow(x / df, 1 / 3) - (1 - s)) / Math.sqrt(s);
  if (z > 10) return 1e-15;
  if (z < -10) return 1.0;

  const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.31938153 +
      t * (-0.356563782 +
        t * (1.781477937 +
          t * (-1.821255978 + t * 1.330274429))));
  const q = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z) * poly;
  return z >= 0 ? Math.max(0, q) : Math.min(1, 1 - q);
}

/**
 * Generates summary table of Number-at-Risk across discrete milestone time intervals
 */
export function getRiskTable(
  seriesList: KMSeries[],
  timePoints: number[] = [0, 15, 30, 45, 60, 90, 120, 150, 180]
) {
  return seriesList.map((s) => {
    const riskCounts = timePoints.map((t) => {
      // Find latest data point <= t
      let atRisk = s.totalCount;
      let cumEvents = 0;
      let cumCensored = 0;

      for (const pt of s.data) {
        if (pt.time <= t) {
          atRisk = pt.atRisk;
          cumEvents += pt.events;
          cumCensored += pt.censored;
        } else {
          break;
        }
      }

      if (t === 0) atRisk = s.totalCount;
      return { time: t, atRisk: Math.max(0, atRisk), events: cumEvents, censored: cumCensored };
    });

    return {
      id: s.id,
      name: s.name,
      color: s.color,
      counts: riskCounts,
    };
  });
}
