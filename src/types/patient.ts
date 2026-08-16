export interface PatientRecord {
  id: string;
  age: number;
  gender: string;
  region: string;
  income: string;
  insurance: string;
  disease: string;
  severity: string;
  dist: number;
  drug: string;
  pa_req: boolean;
  pa_stat: string;
  pa_days: number;
  copay: number;
  copay_cohort: string;
  assist_eligible: boolean;
  assist_enrolled: boolean;
  pharmacy_type: string;
  pharmacy_available: boolean;
  first_fill_status: string;
  days_to_fill: number;
  fill_fail: string;
  refill_status: string;
  days_late: number;
  refill_fail: string;
  last_stage: string;
  drop_stage: string;
  dropoff: boolean;
  days: number;
  event: number; // 1 = Dropoff (event), 0 = Retained/Censored
  risk_score: number;
  diag_date: string;
  rx_date: string;
  fill_date: string;
  refill_date: string;
  d_to_rx: number | null;
  rx_to_fill: number | null;
  fill_to_refill: number | null;
}

export interface DatasetMeta {
  total: number;
  retained_total: number;
  dropoff_total: number;
  overall_retention_rate: number;
  diseases: string[];
  drugs: string[];
  severities: string[];
  copay_cohorts: string[];
  insurance_types: string[];
  pa_statuses: string[];
  pharmacy_types: string[];
  regions: string[];
  income_bands: string[];
  dropoff_stages: string[];
  fill_failure_reasons: string[];
  refill_failure_reasons: string[];
}

export interface DatasetPayload {
  meta: DatasetMeta;
  records: PatientRecord[];
}

export interface FilterState {
  diseases: string[];
  drugs: string[];
  severities: string[];
  copayCohorts: string[];
  insuranceTypes: string[];
  paStatuses: string[];
  assistanceEnrolled: string[]; // 'all' | 'enrolled' | 'not_enrolled'
  pharmacyTypes: string[];
  regions: string[];
  incomeBands: string[];
  ageRange: [number, number];
  dropoffStages: string[];
  rootCauses: string[];
  searchQuery: string;
  preset: string | null;
}

export interface KMDataPoint {
  time: number;
  survival: number;
  lowerCI: number;
  upperCI: number;
  cumHazard: number;
  hazardRate: number;
  atRisk: number;
  events: number;
  censored: number;
}

export interface KMSeries {
  id: string;
  name: string;
  color: string;
  totalCount: number;
  eventCount: number;
  censoredCount: number;
  medianSurvival: number | null;
  rmst90: number;
  survivalRate30: number;
  survivalRate90: number;
  data: KMDataPoint[];
}

export interface LogRankResult {
  chiSquare: number;
  pValue: number;
  df: number;
  significant: boolean;
}

export interface HazardRatioItem {
  factor: string;
  category: string;
  level: string;
  baseline: string;
  hr: number;
  ciLower: number;
  ciUpper: number;
  pValue: number;
  sampleSize: number;
  eventCount: number;
  impactScore: number;
}

export interface StageFunnelItem {
  stage: string;
  stageName: string;
  patientsEntered: number;
  patientsCompleted: number;
  patientsDropped: number;
  conversionRate: number;
  cumulativeSurvival: number;
  medianDays: number;
  topReasons: { reason: string; count: number; pct: number }[];
}

export interface SimulatorParams {
  assistanceExpansionPct: number; // e.g. 0 to 100% of high copay enrolled
  paExpeditedPct: number; // e.g. 0 to 100% PA delay reduction
  pharmacyAccessExpansionPct: number; // e.g. 0 to 100% delivery boost
  refillAdherenceBoostPct: number; // e.g. 0 to 100% support
}

export interface SimulationResult {
  baselineRetained: number;
  simulatedRetained: number;
  additionalRetained: number;
  baselineRetentionPct: number;
  simulatedRetentionPct: number;
  pctLift: number;
  preventedHighCostDropoffs: number;
  preventedPADelayDropoffs: number;
  preventedPharmacyDropoffs: number;
  preventedRefillDropoffs: number;
  baselineKM: KMSeries;
  simulatedKM: KMSeries;
}
