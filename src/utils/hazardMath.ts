import { PatientRecord, HazardRatioItem } from '../types/patient';

/**
 * Calculates Hazard Ratios (HR) with 95% Confidence Intervals for key covariates
 * using Mantel-Haenszel log-rank / Cox partial likelihood proxy
 */
export function calculateHazardRatios(records: PatientRecord[]): HazardRatioItem[] {
  if (records.length < 20) return [];

  const items: HazardRatioItem[] = [];

  // Helper to compute HR between two subgroups
  const computePairHR = (
    factor: string,
    category: string,
    level: string,
    baseline: string,
    testPredicate: (r: PatientRecord) => boolean,
    basePredicate: (r: PatientRecord) => boolean
  ) => {
    const testGroup = records.filter(testPredicate);
    const baseGroup = records.filter(basePredicate);

    if (testGroup.length < 5 || baseGroup.length < 5) return;

    const oTest = testGroup.filter((r) => r.event === 1).length;
    const oBase = baseGroup.filter((r) => r.event === 1).length;

    // Failure rate per patient-day at risk
    const tTest = testGroup.reduce((sum, r) => sum + Math.max(1, r.days), 0);
    const tBase = baseGroup.reduce((sum, r) => sum + Math.max(1, r.days), 0);

    const rateTest = oTest / Math.max(1, tTest);
    const rateBase = oBase / Math.max(1, tBase);

    let hr = rateBase > 0 ? rateTest / rateBase : 1.0;
    hr = Math.max(0.1, Math.min(10.0, hr));

    // Standard error of log(HR)
    const se = Math.sqrt(1 / Math.max(1, oTest) + 1 / Math.max(1, oBase));
    const ciLower = Math.max(0.05, Number((Math.exp(Math.log(hr) - 1.96 * se)).toFixed(2)));
    const ciUpper = Math.min(20.0, Number((Math.exp(Math.log(hr) + 1.96 * se)).toFixed(2)));

    // Wald Z-test p-value approximation
    const z = Math.abs(Math.log(hr)) / Math.max(0.001, se);
    const pValue = Math.max(0.0001, Number((2 * (1 - normalCDF(z))).toFixed(4)));

    // Relative impact score (HR scaled by cohort size)
    const impactScore = Math.round(Math.abs(hr - 1.0) * testGroup.length);

    items.push({
      factor,
      category,
      level,
      baseline,
      hr: Number(hr.toFixed(2)),
      ciLower,
      ciUpper,
      pValue,
      sampleSize: testGroup.length,
      eventCount: oTest,
      impactScore,
    });
  };

  // 1. Financial Toxicity / Copay
  computePairHR(
    'Copay Cohort',
    'Financial',
    'Very High Copay (>$600)',
    'Low / Mod Copay',
    (r) => r.copay_cohort === 'Very High',
    (r) => r.copay_cohort === 'Low' || r.copay_cohort === 'Moderate'
  );

  computePairHR(
    'Copay Cohort',
    'Financial',
    'High Copay ($300-$600)',
    'Low / Mod Copay',
    (r) => r.copay_cohort === 'High',
    (r) => r.copay_cohort === 'Low' || r.copay_cohort === 'Moderate'
  );

  // 2. Prior Authorization Status
  computePairHR(
    'Prior Authorization',
    'Payer Friction',
    'PA Denied',
    'PA Approved',
    (r) => r.pa_stat === 'Denied',
    (r) => r.pa_stat === 'Approved'
  );

  computePairHR(
    'Prior Authorization',
    'Payer Friction',
    'PA Delayed (>14d)',
    'PA Approved',
    (r) => r.pa_stat === 'Delayed' || r.pa_days > 14,
    (r) => r.pa_stat === 'Approved' && r.pa_days <= 14
  );

  // 3. Insurance Coverage
  computePairHR(
    'Insurance Status',
    'Coverage',
    'Uninsured',
    'Private Insurance',
    (r) => r.insurance === 'Uninsured',
    (r) => r.insurance === 'Private'
  );

  computePairHR(
    'Insurance Status',
    'Coverage',
    'Government (Medicaid/Medicare)',
    'Private Insurance',
    (r) => r.insurance === 'Government',
    (r) => r.insurance === 'Private'
  );

  // 4. Assistance Program Enrollment
  computePairHR(
    'Patient Assistance',
    'Support',
    'Not Enrolled in Assistance',
    'Enrolled in Assistance',
    (r) => !r.assist_enrolled,
    (r) => r.assist_enrolled
  );

  // 5. Pharmacy Access & Distance
  computePairHR(
    'Pharmacy Distance',
    'Access',
    'Distance > 15 km',
    'Distance < 5 km',
    (r) => r.dist > 15,
    (r) => r.dist < 5
  );

  // 6. Disease Staging / Condition
  computePairHR(
    'Disease Indication',
    'Clinical',
    'Multiple Sclerosis',
    'Atopic Dermatitis',
    (r) => r.disease === 'Multiple Sclerosis',
    (r) => r.disease === 'Atopic Dermatitis'
  );

  computePairHR(
    'Disease Indication',
    'Clinical',
    'Crohn\'s Disease',
    'Atopic Dermatitis',
    (r) => r.disease === 'Crohn\'s Disease',
    (r) => r.disease === 'Atopic Dermatitis'
  );

  // Sort by Hazard Ratio descending
  return items.sort((a, b) => b.hr - a.hr);
}

function normalCDF(z: number): number {
  const t = 1.0 / (1.0 + 0.2316419 * Math.abs(z));
  const poly =
    t * (0.31938153 +
      t * (-0.356563782 +
        t * (1.781477937 +
          t * (-1.821255978 + t * 1.330274429))));
  const q = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z) * poly;
  return z >= 0 ? 1 - q : q;
}
