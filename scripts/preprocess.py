import pandas as pd
import numpy as np
import json
import os

os.makedirs('src/data', exist_ok=True)
os.makedirs('public', exist_ok=True)

print("Loading patient_journey_master.csv...")
df = pd.read_csv('patient_journey_master.csv')

date_cols = ['enrollment_date', 'diagnosis_date', 'prescription_date', 'first_fill_date', 'expected_refill_date', 'actual_refill_date']
for col in date_cols:
    df[col] = pd.to_datetime(df[col], errors='coerce')

start_date = df['enrollment_date'].fillna(df['diagnosis_date'])
last_date = df['actual_refill_date'].fillna(df['first_fill_date']).fillna(df['prescription_date']).fillna(df['diagnosis_date']).fillna(df['enrollment_date'])
survival_days = (last_date - start_date).dt.days.fillna(0).astype(int).clip(lower=0)

records = []
for i, row in df.iterrows():
    diag_str = str(row['diagnosis_date'])[:10] if pd.notnull(row['diagnosis_date']) else ''
    rx_str = str(row['prescription_date'])[:10] if pd.notnull(row['prescription_date']) else ''
    fill_str = str(row['first_fill_date'])[:10] if pd.notnull(row['first_fill_date']) else ''
    refill_str = str(row['actual_refill_date'])[:10] if pd.notnull(row['actual_refill_date']) else ''
    
    # Calculate stage transition days
    d_to_rx = (row['prescription_date'] - row['diagnosis_date']).days if (pd.notnull(row['prescription_date']) and pd.notnull(row['diagnosis_date'])) else None
    rx_to_fill = (row['first_fill_date'] - row['prescription_date']).days if (pd.notnull(row['first_fill_date']) and pd.notnull(row['prescription_date'])) else None
    fill_to_refill = (row['actual_refill_date'] - row['first_fill_date']).days if (pd.notnull(row['actual_refill_date']) and pd.notnull(row['first_fill_date'])) else None

    # Risk score proxy (0-100) based on known dropoff factors
    risk_score = 15
    if row['copay_cohort'] == 'Very High': risk_score += 30
    elif row['copay_cohort'] == 'High': risk_score += 18
    elif row['copay_cohort'] == 'Moderate': risk_score += 5

    if row['pa_status'] == 'Denied': risk_score += 35
    elif row['pa_status'] == 'Delayed': risk_score += 15
    
    if row['insurance_type'] == 'Uninsured': risk_score += 25
    elif row['insurance_type'] == 'Government': risk_score += 8
    
    if row['assistance_enrolled'] is False or row['assistance_enrolled'] == False: risk_score += 12
    if pd.notnull(row['distance_to_pharmacy_km']) and row['distance_to_pharmacy_km'] > 20: risk_score += 10
    risk_score = min(100, max(5, risk_score))

    records.append({
        'id': row['patient_id'],
        'age': int(row['age']) if pd.notnull(row['age']) else 50,
        'gender': str(row['gender']) if pd.notnull(row['gender']) else 'Other',
        'region': str(row['region']) if pd.notnull(row['region']) else 'Unknown',
        'income': str(row['income_band']) if pd.notnull(row['income_band']) else 'Middle',
        'insurance': str(row['insurance_type']) if pd.notnull(row['insurance_type']) else 'Unknown',
        'disease': str(row['disease']) if pd.notnull(row['disease']) else 'Unknown',
        'severity': str(row['severity']) if pd.notnull(row['severity']) else 'Moderate',
        'dist': round(float(row['distance_to_pharmacy_km']), 1) if pd.notnull(row['distance_to_pharmacy_km']) else 5.0,
        'drug': str(row['drug']) if pd.notnull(row['drug']) else 'Unknown',
        'pa_req': bool(row['pa_required']) if pd.notnull(row['pa_required']) else False,
        'pa_stat': str(row['pa_status']) if pd.notnull(row['pa_status']) else 'Not Required',
        'pa_days': int(row['pa_duration_days']) if pd.notnull(row['pa_duration_days']) else 0,
        'copay': round(float(row['copay_amount']), 2) if pd.notnull(row['copay_amount']) else 0.0,
        'copay_cohort': str(row['copay_cohort']) if pd.notnull(row['copay_cohort']) else 'Moderate',
        'assist_eligible': bool(row['assistance_eligible']) if pd.notnull(row['assistance_eligible']) else False,
        'assist_enrolled': bool(row['assistance_enrolled']) if pd.notnull(row['assistance_enrolled']) else False,
        'pharmacy_type': str(row['pharmacy_type']) if pd.notnull(row['pharmacy_type']) else 'Retail',
        'pharmacy_available': bool(row['pharmacy_available']) if pd.notnull(row['pharmacy_available']) else True,
        'first_fill_status': str(row['first_fill_status']) if pd.notnull(row['first_fill_status']) else 'Not Filled',
        'days_to_fill': int(row['days_to_fill']) if pd.notnull(row['days_to_fill']) else 0,
        'fill_fail': str(row['fill_failure_reason']) if pd.notnull(row['fill_failure_reason']) else '',
        'refill_status': str(row['refill_status']) if pd.notnull(row['refill_status']) else 'Not Refilled',
        'days_late': int(row['days_late']) if pd.notnull(row['days_late']) else 0,
        'refill_fail': str(row['refill_failure_reason']) if pd.notnull(row['refill_failure_reason']) else '',
        'last_stage': str(row['last_completed_stage']) if pd.notnull(row['last_completed_stage']) else '',
        'drop_stage': str(row['dropoff_stage']) if pd.notnull(row['dropoff_stage']) else '',
        'dropoff': bool(row['overall_dropoff']),
        'days': int(survival_days.iloc[i]),
        'event': 1 if bool(row['overall_dropoff']) else 0,
        'risk_score': risk_score,
        'diag_date': diag_str,
        'rx_date': rx_str,
        'fill_date': fill_str,
        'refill_date': refill_str,
        'd_to_rx': d_to_rx,
        'rx_to_fill': rx_to_fill,
        'fill_to_refill': fill_to_refill
    })

meta = {
    'total': len(records),
    'retained_total': sum(1 for r in records if not r['dropoff']),
    'dropoff_total': sum(1 for r in records if r['dropoff']),
    'overall_retention_rate': round((sum(1 for r in records if not r['dropoff']) / len(records)) * 100, 2),
    'diseases': sorted(list(set(r['disease'] for r in records if r['disease'] != 'Unknown'))),
    'drugs': sorted(list(set(r['drug'] for r in records if r['drug'] != 'Unknown'))),
    'severities': ['Mild', 'Moderate', 'Severe'],
    'copay_cohorts': ['Low', 'Moderate', 'High', 'Very High'],
    'insurance_types': sorted(list(set(r['insurance'] for r in records if r['insurance'] != 'Unknown'))),
    'pa_statuses': ['Approved', 'Delayed', 'Denied', 'Not Required'],
    'pharmacy_types': ['Retail', 'Specialty', 'Hospital'],
    'regions': ['North', 'South', 'East', 'West'],
    'income_bands': ['Low', 'Middle', 'High'],
    'dropoff_stages': ['Diagnosis → Prescription', 'Prescription → First Fill', 'First Fill → Continued Therapy'],
    'fill_failure_reasons': ['High Cost', 'Insurance Issue', 'Patient Decision', 'Pharmacy Access', 'PA Delay', 'PA Denial'],
    'refill_failure_reasons': ['Cost', 'Other', 'Support Gap', 'Insurance', 'Pharmacy Access']
}

output_data = {
    'meta': meta,
    'records': records
}

# Write to public/patient_data.json and src/data/patient_data.json
with open('public/patient_data.json', 'w', encoding='utf-8') as f:
    json.dump(output_data, f)

print(f"Preprocessed {len(records)} records successfully into public/patient_data.json!")
