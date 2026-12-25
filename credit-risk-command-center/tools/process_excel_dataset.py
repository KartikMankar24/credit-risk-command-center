import os
import sys
import json
import sqlite3
import random
import numpy as np
import pandas as pd

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJECT_ROOT = os.path.dirname(ROOT)
DATA_DIR = os.path.join(ROOT, "data")
ROWS_DIR = os.path.join(DATA_DIR, "rows")
EXCEL_PATH = os.path.join(PROJECT_ROOT, "credit_risk_dataset_100k.xlsx")

os.makedirs(ROWS_DIR, exist_ok=True)

print(f"Reading {EXCEL_PATH}...")
df = pd.read_excel(EXCEL_PATH)
n_rows = len(df)
print(f"Total rows in Excel: {n_rows}")

# Name pools
FIRST_M = ['Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Krishna','Ishaan','Rohan','Karan','Rahul','Amit','Vikram','Suresh','Rajesh','Manish','Deepak','Ankit','Nikhil','Pranav','Harsh','Yash','Kabir','Dhruv','Gaurav','Siddharth','Varun','Aakash','Tarun']
FIRST_F = ['Aanya','Aadhya','Diya','Saanvi','Pari','Ananya','Riya','Isha','Priya','Neha','Pooja','Kavya','Sneha','Anjali','Divya','Shreya','Meera','Nisha','Swati','Ritu','Aishwarya','Kritika','Tanvi','Sakshi','Naina','Ishita','Payal','Bhavna','Sonal','Rashmi']
SURNAMES = ['Sharma','Verma','Gupta','Kumar','Singh','Patel','Reddy','Nair','Iyer','Rao','Mehta','Joshi','Desai','Shah','Kapoor','Malhotra','Chopra','Bose','Das','Banerjee','Mukherjee','Pillai','Menon','Naidu','Agarwal','Bhat','Chauhan','Yadav','Mishra','Tiwari']
CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Bhopal', 'Indore', 'Patna', 'Nagpur']

def to_int(v, default=1):
    try:
        s = str(v)
        digits = [c for c in s if c.isdigit()]
        return int(''.join(digits)) if digits else default
    except Exception:
        return default

def to_float(v, default=0.0):
    try:
        return float(v)
    except Exception:
        return default

def derive_risk(row_idx, row):
    # Deterministic seed from row_idx
    rng = random.Random(row_idx + 10000)
    
    gender_raw = str(row.get('gender', 'Male')).strip().capitalize()
    gender = 'F' if gender_raw.startswith('F') else 'M'
    first_names = FIRST_F if gender == 'F' else FIRST_M
    name = f"{rng.choice(first_names)} {rng.choice(SURNAMES)}"
    
    age = to_int(row.get('age', 35), 35)
    monthly_inc = to_float(row.get('monthly_income', 30000), 30000.0)
    annual_income = float(monthly_inc * 12) if monthly_inc < 100000 else float(monthly_inc)
    loan_amount = to_float(row.get('loan_amount', 400000), 400000.0)
    cibil = to_float(row.get('credit_score', 680), 680.0)
    credit_util = to_float(row.get('credit_utilization', 0.3), 0.3)
    dpd_12m = to_int(row.get('dpd_last_12m', 0), 0)
    existing_loans = to_int(row.get('existing_loans', 0), 0)
    emp_type = str(row.get('employment_type', 'Salaried'))
    if 'salaried' in emp_type.lower():
        emp_type = 'Private — Salaried'
    elif 'self' in emp_type.lower() or 'business' in emp_type.lower():
        emp_type = 'Self-Employed (Business)'
    elif 'gov' in emp_type.lower():
        emp_type = 'Government Employee'
        
    tenure_m = to_float(row.get('loan_tenure_months', 36), 36.0)
    tenure_yrs = round(tenure_m / 12.0, 1)
    city_tier = to_int(row.get('city_tier', 1), 1)
    city = CITIES[(row_idx + city_tier * 3) % len(CITIES)]
    
    # Calculate Risk Prob (logit model)
    lti = loan_amount / max(annual_income, 1.0)
    annuity_est = float(row.get('emi_amount', loan_amount * 0.18))
    dti = annuity_est * 12 / max(annual_income, 1.0) if annual_income > 0 else 1.0
    ext_blend = (cibil - 300) / 600.0
    
    logit = 0.05 - 4.5 * ext_blend + credit_util * 1.2 + dpd_12m * 0.015 + min(lti, 10) * 0.08 + existing_loans * 0.12
    pd_val = max(0.005, min(0.97, 1.0 / (1.0 + np.exp(-logit))))
    pd_val = float(round(pd_val, 4))
    
    if pd_val < 0.08:
        band = 'P1'
    elif pd_val < 0.18:
        band = 'P2'
    elif pd_val < 0.32:
        band = 'P3'
    elif pd_val < 0.50:
        band = 'P4'
    else:
        band = 'P5'
        
    rate = { 'P1': 0.12, 'P2': 0.15, 'P3': 0.18, 'P4': 0.22, 'P5': 0.28 }[band]
    expected_loss = round(pd_val * 0.45 * loan_amount)
    
    if pd_val >= 0.45 or dti > 0.6:
        status = 'Rejected'
    elif pd_val >= 0.22 or dti > 0.45 or cibil < 600:
        status = 'Under Review'
    else:
        status = 'Approved'
        
    fraud_prob = 0.3 if cibil < 500 else 0.05
    cust_id_num = 100000 + row_idx
    cust_id_str = f"CUST{cust_id_num}"
    
    return {
        "id": cust_id_num,
        "customIdStr": cust_id_str,
        "name": name,
        "age": age,
        "gender": gender,
        "city": city,
        "cityTier": city_tier,
        "pan": f"UP{rng.randint(10000,99999)}X",
        "phone": f"+91 {rng.randint(7000000000, 9999999999)}",
        "employmentType": emp_type,
        "income": annual_income,
        "loanAmount": loan_amount,
        "cibil": cibil,
        "creditUtil": credit_util,
        "latePayments": dpd_12m,
        "loanPurpose": str(row.get('loan_purpose', 'Personal Loan')),
        "riskScore": int(round(pd_val * 100)),
        "defaultProb": pd_val,
        "riskBand": band,
        "riskBandLabel": { 'P1': 'Very Low', 'P2': 'Low', 'P3': 'Medium', 'P4': 'High', 'P5': 'Very High' }[band],
        "intRate": rate,
        "expectedLoss": expected_loss,
        "dti": round(dti, 3),
        "lti": round(lti, 2),
        "status": status,
        "fraudProb": fraud_prob,
        "fraudFlag": 1 if fraud_prob >= 0.4 else 0,
        "fraudBucket": 'Critical' if fraud_prob >= 0.5 else 'High' if fraud_prob >= 0.35 else 'Medium' if fraud_prob >= 0.2 else 'Low',
        "dpdBucket": 'Current' if dpd_12m == 0 else f"{dpd_12m} DPD",
        "recoveryRate": 1,
        "segment": 'Prime' if cibil >= 740 else 'Near-Prime' if cibil >= 670 else 'Sub-Prime' if cibil >= 600 else 'Deep Sub-Prime',
        "digitalTrust": 80,
        "deviceRisk": 15,
        "geoRisk": 15,
        "identityRisk": 15,
        "bureauRisk": int(round((900 - cibil) / 6.0)),
        "annuity": int(annuity_est),
        "email": f"{name.split()[0].lower()}{cust_id_num}@example.in",
        "vintageBucket": '<1 yr' if tenure_yrs < 1 else '1-3 yrs' if tenure_yrs < 3 else '3+ yrs',
        "vintageYrs": tenure_yrs,
        "appDate": '2026-06-15',
        "actualDefault": int(row.get('target_default', 0))
    }

print("Deriving customer records...")
records = []
for idx, r in df.iterrows():
    records.append(derive_risk(idx, r))

# Sanitize all records to pure python types
clean_records = []
for r in records:
    clean_r = {}
    for k, v in r.items():
        if isinstance(v, (np.integer, int)):
            clean_r[k] = int(v)
        elif isinstance(v, (np.floating, float)):
            clean_r[k] = float(v)
        elif isinstance(v, (np.bool_, bool)):
            clean_r[k] = bool(v)
        else:
            clean_r[k] = str(v)
    clean_records.append(clean_r)

records = clean_records

# 1. Update manifest.json
shards_count = 10
shard_size = (n_rows + shards_count - 1) // shards_count
manifest = {
    "rows": n_rows,
    "shards": shards_count,
    "generated": "2026-07-29T14:00:00.000Z"
}
with open(os.path.join(DATA_DIR, "manifest.json"), "w", encoding="utf-8") as f:
    f.write(json.dumps(manifest, indent=2))

# 2. Update shards in data/rows/
for i in range(shards_count):
    shard_data = records[i*shard_size : (i+1)*shard_size]
    shard_file = os.path.join(ROWS_DIR, f"shard-{i:02d}.json")
    with open(shard_file, "w", encoding="utf-8") as f:
        f.write(json.dumps(shard_data))
print(f"Emitted {shards_count} shards into {ROWS_DIR}")

# 3. Update preview.json (~2,000 stratified rows)
preview_records = records[:2000]
preview_path = os.path.join(DATA_DIR, "preview.json")
with open(preview_path, "w", encoding="utf-8") as f:
    f.write(json.dumps(preview_records))
print("Updated preview.json (2,000 records)")

# 4. Compute aggregates.json
pds = [r['defaultProb'] for r in records]
avg_pd = float(np.mean(pds))
avg_income = float(np.mean([r['income'] for r in records]))
avg_loan = float(np.mean([r['loanAmount'] for r in records]))
avg_cibil = float(np.mean([r['cibil'] for r in records]))

band_counts = {'P1': 0, 'P2': 0, 'P3': 0, 'P4': 0, 'P5': 0}
status_counts = {'Approved': 0, 'Under Review': 0, 'Rejected': 0}
band_pds = {'P1': [], 'P2': [], 'P3': [], 'P4': [], 'P5': []}

for r in records:
    band_counts[r['riskBand']] += 1
    status_counts[r['status']] += 1
    band_pds[r['riskBand']].append(r['defaultProb'])

default_rate_by_band = {
    b: round(float(np.mean(band_pds[b])), 4) if band_pds[b] else 0.0 for b in ['P1', 'P2', 'P3', 'P4', 'P5']
}

aggregates = {
    "kpis": {
        "totalCustomers": n_rows,
        "avgDefaultProb": round(avg_pd, 4),
        "avgIncome": round(avg_income),
        "avgLoanAmount": round(avg_loan),
        "avgCibil": round(avg_cibil),
        "approvedRate": round(status_counts['Approved'] / n_rows, 4)
    },
    "riskBand": band_counts,
    "statusDistribution": status_counts,
    "defaultRateByBand": default_rate_by_band
}
with open(os.path.join(DATA_DIR, "aggregates.json"), "w", encoding="utf-8") as f:
    f.write(json.dumps(aggregates, indent=2))
print("Updated aggregates.json")

# 5. Populate SQLite Database (crcc.db)
db_path = os.path.join(DATA_DIR, "crcc.db")
print(f"Populating SQLite database {db_path}...")
conn = sqlite3.connect(db_path)
cur = conn.cursor()

cur.execute("DROP TABLE IF EXISTS customers")
cur.execute("""
CREATE TABLE customers (
    id INTEGER PRIMARY KEY,
    name TEXT,
    age INTEGER,
    gender TEXT,
    city TEXT,
    cityTier INTEGER,
    pan TEXT,
    phone TEXT,
    employmentType TEXT,
    income REAL,
    loanAmount REAL,
    cibil REAL,
    creditUtil REAL,
    latePayments INTEGER,
    loanPurpose TEXT,
    riskScore INTEGER,
    defaultProb REAL,
    riskBand TEXT,
    riskBandLabel TEXT,
    intRate REAL,
    expectedLoss REAL,
    dti REAL,
    lti REAL,
    status TEXT,
    fraudProb REAL,
    fraudFlag INTEGER,
    fraudBucket TEXT,
    dpdBucket TEXT,
    recoveryRate REAL,
    segment TEXT,
    digitalTrust REAL,
    deviceRisk REAL,
    geoRisk REAL,
    identityRisk REAL,
    bureauRisk REAL,
    annuity REAL,
    email TEXT,
    vintageBucket TEXT,
    vintageYrs REAL,
    appDate TEXT,
    actualDefault INTEGER
)
""")

insert_sql = """
INSERT INTO customers VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
"""
batch = []
for r in records:
    batch.append((
        r['id'], r['name'], r['age'], r['gender'], r['city'], r['cityTier'], r['pan'], r['phone'],
        r['employmentType'], r['income'], r['loanAmount'], r['cibil'], r['creditUtil'], r['latePayments'],
        r['loanPurpose'], r['riskScore'], r['defaultProb'], r['riskBand'], r['riskBandLabel'], r['intRate'],
        r['expectedLoss'], r['dti'], r['lti'], r['status'], r['fraudProb'], r['fraudFlag'], r['fraudBucket'],
        r['dpdBucket'], r['recoveryRate'], r['segment'], r['digitalTrust'], r['deviceRisk'], r['geoRisk'],
        r['identityRisk'], r['bureauRisk'], r['annuity'], r['email'], r['vintageBucket'], r['vintageYrs'],
        r['appDate'], r['actualDefault']
    ))

cur.executemany(insert_sql, batch)
conn.commit()
conn.close()
print("SQLite database crcc.db updated successfully!")

# 6. Update credit_risk_dashboard.html inline DATA sample
dash_html_path = os.path.join(PROJECT_ROOT, "credit_risk_dashboard.html")
print(f"Updating {dash_html_path}...")
with open(dash_html_path, "r", encoding="utf-8") as f:
    html_content = f.read()

# Generate 300 concise customer sample for dashboard JS
sample_300 = []
for r in records[:300]:
    sample_300.append({
        "id": r["customIdStr"],
        "n": r["name"],
        "ag": r["age"],
        "g": r["gender"],
        "ph": r["phone"],
        "pan": r["pan"],
        "cy": r["city"],
        "ct": r["cityTier"],
        "inc": r["income"],
        "la": r["loanAmount"],
        "ann": r["annuity"],
        "cb": r["cibil"],
        "rs": r["defaultProb"],
        "rb": r["riskBand"].replace("P1","A").replace("P2","B").replace("P3","C").replace("P4","D").replace("P5","E"),
        "fp": r["fraudProb"],
        "dp": r["defaultProb"],
        "st": r["status"],
        "tg": r["actualDefault"],
        "ed": "Higher education",
        "it": r["employmentType"],
        "fs": "Married",
        "lt": "Cash loans",
        "oc": "Y",
        "or": "Y",
        "ch": 0,
        "fm": 2,
        "e1": 0.5,
        "e2": 0.5,
        "e3": 0.5,
        "dti": r["dti"],
        "lti": r["lti"],
        "ey": r["vintageYrs"],
        "dpd": 0,
        "el": r["expectedLoss"],
        "occ": "Salaried",
        "reg": 2,
        "bq": 0
    })

new_data_str = "const DATA=" + json.dumps(sample_300) + ";"
start_idx = html_content.find("const DATA=")
if start_idx != -1:
    end_idx = html_content.find(";\n", start_idx)
    if end_idx != -1:
        html_content = html_content[:start_idx] + new_data_str + html_content[end_idx:]

html_content = html_content.replace('307,511', '100,000').replace('307511', '100000')

with open(dash_html_path, "w", encoding="utf-8") as f:
    f.write(html_content)

print("Updated credit_risk_dashboard.html successfully!")
print("ALL DATASET UPDATES COMPLETE!")
