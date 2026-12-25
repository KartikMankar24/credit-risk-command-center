const fs = require('fs');
const path = require('path');
const HTMLtoDOCX = require('html-to-docx');

const dir = __dirname;
const docsDir = path.join(dir, 'docs');

// Document order
const files = [
  '01-market-research.html',
  '02-user-research.html',
  '03-business-case.html',
  '04-prd.html',
  '05-roadmap.html',
  '06-user-stories.html',
  '07-system-design.html',
  '08-sprint-plan.html',
  '09-api-spec.html',
  '10-data-dictionary.html',
  '11-risk-register.html',
  '12-gtm-strategy.html',
  '13-qa-strategy.html',
  '14-metrics-okrs.html',
];

const cover = `
<div style="text-align:center;">
  <p style="font-size:13pt;color:#2563eb;letter-spacing:2px;margin-top:120px;"><strong>PRODUCT MANAGEMENT DOCUMENTATION</strong></p>
  <h1 style="font-size:30pt;color:#0f172a;margin-top:30px;">AI Credit Risk Decision Engine</h1>
  <p style="font-size:14pt;color:#475569;margin-top:10px;">Production-Grade Product Documentation Suite</p>
  <hr style="width:50%;border:1px solid #2563eb;margin-top:30px;margin-bottom:30px;"/>
  <p style="font-size:12pt;color:#334155;">ML Credit Scoring &bull; Scorecard &amp; Risk Bands &bull; Decision Engine<br/>
  FastAPI Backend &bull; Streamlit Analytics &bull; AI Underwriting Assistant &bull; MLOps</p>
  <p style="font-size:11pt;color:#64748b;margin-top:80px;">
  Version 1.0 &nbsp;|&nbsp; 15 June 2026<br/>
  Owner: Senior Product Manager, Risk &amp; Decisioning<br/>
  Status: Approved for Internal Circulation</p>
  <p style="font-size:10pt;color:#94a3b8;margin-top:60px;">Confidential — Internal Use Only</p>
</div>
<div class="page-break"></div>
`;

const tocEntries = [
  '1. Market Research Report',
  '2. User Research Report + Personas',
  '3. Business Case',
  '4. Product Requirements Document (PRD)',
  '5. Product Roadmap',
  '6. User Stories + Acceptance Criteria',
  '7. System Design Document',
  '8. Sprint Plan + Backlog',
  '9. API Specification',
  '10. Data Dictionary',
  '11. Risk Register',
  '12. Go-To-Market Strategy',
  '13. QA & Testing Strategy',
  '14. Metrics Framework + OKRs',
];

const toc = `
<h1 style="color:#0f172a;">Table of Contents</h1>
<table style="width:100%;border:none;">
${tocEntries.map((t,i)=>`<tr><td style="border:none;padding:6px 0;font-size:12pt;color:#1e293b;">${t}</td></tr>`).join('\n')}
</table>
<div class="page-break"></div>
`;

let body = cover + toc;

files.forEach((f) => {
  const p = path.join(docsDir, f);
  if (!fs.existsSync(p)) {
    console.error('MISSING:', f);
    return;
  }
  let html = fs.readFileSync(p, 'utf8');
  body += `\n${styleFragment(html)}\n<div class="page-break"></div>\n`;
});

function styleFragment(html) {
  return html
    .replace(/<table>/g, '<table style="border-collapse:collapse;width:100%;margin:10px 0;">')
    .replace(/<th>/g, '<th style="background-color:#1e3a8a;color:#ffffff;padding:6px 8px;border:1px solid #1e3a8a;text-align:left;font-size:9.5pt;">')
    .replace(/<td>/g, '<td style="padding:6px 8px;border:1px solid #cbd5e1;font-size:9.5pt;vertical-align:top;">')
    .replace(/<h1>/g, '<h1 style="color:#0f172a;font-size:20pt;border-bottom:2px solid #2563eb;padding-bottom:4px;margin-top:24px;">')
    .replace(/<h2>/g, '<h2 style="color:#1e3a8a;font-size:15pt;margin-top:18px;">')
    .replace(/<h3>/g, '<h3 style="color:#334155;font-size:12.5pt;margin-top:14px;">')
    .replace(/<blockquote>/g, '<blockquote style="border-left:3px solid #2563eb;padding-left:12px;color:#475569;font-style:italic;margin:10px 0;">');
}

const htmlString = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${body}</body></html>`;

const headerHTML = '<p style="font-size:8pt;color:#94a3b8;text-align:right;">AI Credit Risk Decision Engine — PM Documentation v1.0</p>';
const footerHTML = '<p style="font-size:8pt;color:#94a3b8;text-align:center;">Confidential — Internal Use Only</p>';

(async () => {
  const buffer = await HTMLtoDOCX(htmlString, headerHTML, {
    table: { row: { cantSplit: true } },
    footer: true,
    header: true,
    pageNumber: true,
    font: 'Calibri',
    fontSize: 21, // half-points => ~10.5pt base
    title: 'AI Credit Risk Decision Engine — PM Documentation',
    creator: 'Senior Product Manager, Risk & Decisioning',
  }, footerHTML);

  const out = path.join(dir, 'AI-Credit-Risk-Decision-Engine_PM-Documentation_v1.0.docx');
  fs.writeFileSync(out, buffer);
  console.log('WROTE:', out, '(' + (buffer.length/1024).toFixed(0) + ' KB)');
})();
