import { PatientRecord, DatasetMeta, DatasetPayload, FilterState } from '../types/patient';

export const INITIAL_FILTERS: FilterState = {
  diseases: [],
  drugs: [],
  severities: [],
  copayCohorts: [],
  insuranceTypes: [],
  paStatuses: [],
  assistanceEnrolled: [],
  pharmacyTypes: [],
  regions: [],
  incomeBands: [],
  ageRange: [18, 90],
  dropoffStages: [],
  rootCauses: [],
  searchQuery: '',
  preset: null,
};

export const PRESETS = [
  {
    id: 'financial_toxicity',
    name: '💰 Financial Toxicity Alert',
    description: 'Patients with High/Very High Copay without assistance support',
    badge: 'High Hazard',
    color: '#ef4444',
    filters: {
      ...INITIAL_FILTERS,
      copayCohorts: ['High', 'Very High'],
      assistanceEnrolled: ['not_enrolled'],
      preset: 'financial_toxicity',
    },
  },
  {
    id: 'pa_bottleneck',
    name: '⚡ PA Denial & Delay Hotspot',
    description: 'Prior authorization hurdles triggering prescription dropoffs',
    badge: 'Bottleneck',
    color: '#f59e0b',
    filters: {
      ...INITIAL_FILTERS,
      paStatuses: ['Denied', 'Delayed'],
      preset: 'pa_bottleneck',
    },
  },
  {
    id: 'uninsured_ms_crohn',
    name: '🩺 Uninsured Chronic Patients',
    description: 'Uninsured patients diagnosed with MS or Crohn\'s Disease',
    badge: 'Vulnerable',
    color: '#ec4899',
    filters: {
      ...INITIAL_FILTERS,
      insuranceTypes: ['Uninsured'],
      diseases: ['Multiple Sclerosis', "Crohn's Disease"],
      preset: 'uninsured_ms_crohn',
    },
  },
  {
    id: 'high_persistence',
    name: '✨ High Persistence Super-Cohort',
    description: 'Assisted patients utilizing Specialty Pharmacy channels',
    badge: 'Benchmark',
    color: '#10b981',
    filters: {
      ...INITIAL_FILTERS,
      assistanceEnrolled: ['enrolled'],
      pharmacyTypes: ['Specialty'],
      preset: 'high_persistence',
    },
  },
  {
    id: 'early_dropoff',
    name: '⏱️ Early Dropoff Window (<14 Days)',
    description: 'Patients abandoning therapy within first 2 weeks of Rx',
    badge: 'Early Attrition',
    color: '#8b5cf6',
    filters: {
      ...INITIAL_FILTERS,
      dropoffStages: ['Prescription → First Fill', 'Diagnosis → Prescription'],
      preset: 'early_dropoff',
    },
  },
];

let cachedPayload: DatasetPayload | null = null;

export async function fetchPatientDataset(): Promise<DatasetPayload> {
  if (cachedPayload) return cachedPayload;

  try {
    const res = await fetch('/patient_data.json');
    if (!res.ok) {
      throw new Error(`Failed to load dataset: ${res.statusText}`);
    }
    const data: DatasetPayload = await res.json();
    cachedPayload = data;
    return data;
  } catch (err) {
    console.error('Error fetching patient data:', err);
    throw err;
  }
}

/**
 * High-speed in-memory multi-attribute filter
 */
export function filterRecords(records: PatientRecord[], filters: FilterState): PatientRecord[] {
  return records.filter((r) => {
    // Disease
    if (filters.diseases.length > 0 && !filters.diseases.includes(r.disease)) {
      return false;
    }
    // Drug
    if (filters.drugs.length > 0 && !filters.drugs.includes(r.drug)) {
      return false;
    }
    // Severity
    if (filters.severities.length > 0 && !filters.severities.includes(r.severity)) {
      return false;
    }
    // Copay Cohort
    if (filters.copayCohorts.length > 0 && !filters.copayCohorts.includes(r.copay_cohort)) {
      return false;
    }
    // Insurance Type
    if (filters.insuranceTypes.length > 0 && !filters.insuranceTypes.includes(r.insurance)) {
      return false;
    }
    // PA Status
    if (filters.paStatuses.length > 0 && !filters.paStatuses.includes(r.pa_stat)) {
      return false;
    }
    // Assistance
    if (filters.assistanceEnrolled.length > 0) {
      const isEnrolled = r.assist_enrolled;
      if (filters.assistanceEnrolled.includes('enrolled') && !isEnrolled) return false;
      if (filters.assistanceEnrolled.includes('not_enrolled') && isEnrolled) return false;
    }
    // Pharmacy Type
    if (filters.pharmacyTypes.length > 0 && !filters.pharmacyTypes.includes(r.pharmacy_type)) {
      return false;
    }
    // Region
    if (filters.regions.length > 0 && !filters.regions.includes(r.region)) {
      return false;
    }
    // Income Band
    if (filters.incomeBands.length > 0 && !filters.incomeBands.includes(r.income)) {
      return false;
    }
    // Age Range
    if (r.age < filters.ageRange[0] || r.age > filters.ageRange[1]) {
      return false;
    }
    // Dropoff Stages
    if (filters.dropoffStages.length > 0 && !filters.dropoffStages.includes(r.drop_stage)) {
      return false;
    }
    // Root Causes
    if (filters.rootCauses.length > 0) {
      const hasReason =
        filters.rootCauses.includes(r.fill_fail) || filters.rootCauses.includes(r.refill_fail);
      if (!hasReason) return false;
    }
    // Search Query (ID, disease, drug, insurance)
    if (filters.searchQuery.trim() !== '') {
      const q = filters.searchQuery.toLowerCase();
      const match =
        r.id.toLowerCase().includes(q) ||
        r.disease.toLowerCase().includes(q) ||
        r.drug.toLowerCase().includes(q) ||
        r.insurance.toLowerCase().includes(q) ||
        r.fill_fail.toLowerCase().includes(q) ||
        r.refill_fail.toLowerCase().includes(q);
      if (!match) return false;
    }

    return true;
  });
}
