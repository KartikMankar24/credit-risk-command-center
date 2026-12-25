from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        self.set_font('helvetica', 'B', 15)
        self.cell(0, 10, 'Enterprise Credit Risk Command Center', border=False, align='C', new_x='LMARGIN', new_y='NEXT')
        self.set_font('helvetica', 'I', 12)
        self.cell(0, 10, 'System & CRM Technical Documentation', border=False, align='C', new_x='LMARGIN', new_y='NEXT')
        self.ln(10)

    def chapter_title(self, title):
        self.set_font('helvetica', 'B', 14)
        self.set_fill_color(230, 230, 230)
        self.cell(0, 8, title, border=False, align='L', fill=True, new_x='LMARGIN', new_y='NEXT')
        self.ln(4)

    def chapter_subtitle(self, subtitle):
        self.set_font('helvetica', 'B', 12)
        self.cell(0, 8, subtitle, border=False, align='L', new_x='LMARGIN', new_y='NEXT')
        self.ln(2)

    def chapter_body(self, text):
        self.set_font('helvetica', '', 11)
        self.multi_cell(0, 6, text)
        self.ln(6)
        
    def bullet_point(self, title, text):
        self.set_font('helvetica', 'B', 11)
        self.write(6, '- ' + title + ': ')
        self.set_font('helvetica', '', 11)
        self.write(6, text)
        self.ln(8)

pdf = PDF()
pdf.add_page()
pdf.set_auto_page_break(auto=True, margin=15)

# --- Chapter 1
pdf.chapter_title('1. Backend Logic & System Architecture')
pdf.chapter_body('The Credit Risk Command Center operates on a dual-mode backend architecture designed to provide enterprise-grade machine learning while guaranteeing 100% uptime through a rapid Node.js fallback layer.')

pdf.chapter_subtitle('Python AI Microservice (FastAPI)')
pdf.chapter_body('Located in the backend/ directory, this is the primary analytical engine. When a credit decision is requested, it executes three operations:')
pdf.bullet_point('Inference (/predict)', 'Loads applicant data into a pre-trained LightGBM machine learning model (trained on ~300k historical loan applications). The model outputs a continuous Default Probability (PD). Based on this PD and rigid policy rules, the engine issues a final verdict: Approve, Review (manual check needed), or Reject.')
pdf.bullet_point('Explainability (/explain)', 'Because ML models are "black boxes", the backend passes the decision through a SHAP TreeExplainer. This algorithm breaks down the exact mathematical contribution of every feature. This isolates the Top 5 positive and negative credit factors to show the human underwriter why the AI made its decision.')
pdf.bullet_point('LLM Underwriting (/memo)', 'It bundles the applicant\'s profile, the ML verdict, and the SHAP factors, and sends them to a Large Language Model (Google Gemini 1.5). The LLM synthesizes this raw math into a professional, human-readable 3-paragraph credit memo that justifies the decision.')

pdf.chapter_subtitle('Node.js Gateway & Database Proxy (Express/SQLite)')
pdf.bullet_point('Primary Role', 'Operates as the central REST API. It ingests 400k+ customer records into a high-speed local SQLite database, builds an FTS5 full-text search index, and processes all filtering, sorting, and portfolio queries sent by the frontend UI.')
pdf.bullet_point('Offline Fallback (Heuristic Engine)', 'If the Python AI Microservice goes offline, the Node.js server intercepts requests and runs them through a Simulated Heuristic Fallback using a hardcoded logistic regression formula (weighting CIBIL, Loan-to-Income, and Late Payments) to generate an approximate risk score, ensuring underwriters can continue working.')

# --- Chapter 2
pdf.chapter_title('2. CRM (Customer Relationship Management) Technicalities')
pdf.chapter_body('While the system handles data analytics, it fundamentally operates as a highly specialized CRM for risk agents. The operational spine of the app is its Case Management System (managed via cases.js), turning analytical screens into actionable worklists.')

pdf.chapter_subtitle('The Work-Item Model')
pdf.chapter_body('Every underwriting review, fraud investigation, and collections account is structured as a Case with a status, priority, assignee, SLA, and an activity log.')
pdf.bullet_point('Separation of Concerns', 'Schema fields like fraudFlag or dpdBucket belong to the core customer record. However, operational metadata (who is working on it, their notes, the current resolution status) belongs to the Case object.')
pdf.bullet_point('Persistence', 'In a standard deployment, this connects to a /api/cases backend endpoint. In static/local mode, it utilizes a sophisticated localStorage wrapper so operational state survives a reload without needing a complete data rebuild.')

pdf.chapter_subtitle('Dynamic Prioritization Engine')
pdf.chapter_body('The CRM does not rely on manual prioritization. Cases are auto-assigned a priority (P1 to P4) based on risk math:')
pdf.bullet_point('Underwriting', 'Priority is based on an exposure-weighted risk score. A larger loan with a higher Default Probability creates a hotter priority.')
pdf.bullet_point('Fraud', 'Dictated by the AI\'s fraud probability threshold (e.g., synthetic identity flags trigger an instant P1).')
pdf.bullet_point('Collections', 'Directly tied to delinquency staging. An account sitting at 90+ DPD is P1, whereas 31-60 DPD is P3.')

pdf.chapter_subtitle('SLA (Service Level Agreement) Tracking')
pdf.chapter_body('Each case type has a strict countdown window configured in the CRM: Underwriting (24-hour SLA), Fraud (4-hour SLA), Collections (48-hour SLA). The CRM deterministically derives "Opened" timestamps and highlights cases visually (Soon, Breached, On track) to ensure agents process high-risk cases before the window closes.')

pdf.chapter_subtitle('Activity Logs & Dispositioning')
pdf.chapter_body('Every action taken on a customer profile (status change, assignment, note addition) is recorded in the CRM\'s Activity Log. This creates a full audit trail for compliance purposes. Agents can disposition cases through standard flows: New -> In Progress -> Pending -> Escalated -> Resolved.')

# --- Chapter 3
pdf.add_page()
pdf.chapter_title('3. Glossary of Credit Risk Terms')

pdf.bullet_point('Default Probability (PD)', 'The percentage chance (e.g., 12.5%) that an applicant will fail to repay the loan.')
pdf.bullet_point('Expected Loss (EL)', 'The actual monetary loss the lender expects on a loan. Calculated as: Loan Amount x PD x LGD (Loss Given Default).')
pdf.bullet_point('Risk Band (P1 - P5)', 'A grouping system used to categorize continuous PD scores into clear risk tiers. P1 is "Very Low Risk", P5 is "Very High Risk".')
pdf.bullet_point('CIBIL Score', 'India\'s standard credit bureau score, ranging from 300 to 900.')
pdf.bullet_point('DTI (Debt-to-Income Ratio)', 'The percentage of a customer\'s monthly income that goes toward paying off debts.')
pdf.bullet_point('LTI (Loan-to-Income Ratio)', 'The size of the requested loan expressed as a multiple of the applicant\'s annual income.')
pdf.bullet_point('Credit Utilization', 'The percentage of a borrower\'s available credit limits they are currently using. High utilization signals financial stress.')
pdf.bullet_point('DPD (Days Past Due)', 'Measures how many days a payment is late (e.g., 1-30 DPD, 90+ DPD). Accounts reaching 90+ DPD are classified as Non-Performing Assets (NPAs).')
pdf.bullet_point('HHI (Herfindahl-Hirschman Index)', 'Used in the Portfolio dashboard to measure Concentration Risk. It calculates if the lender is too heavily exposed to a single segment (e.g., all loans given to one city or employment type).')

pdf_path = "CRCC_Technical_Documentation.pdf"
pdf.output(pdf_path)
print(f"PDF generated successfully at {pdf_path}")
