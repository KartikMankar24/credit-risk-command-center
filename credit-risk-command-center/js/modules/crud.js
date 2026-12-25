// =============================================================================
//  crud.js — customer create / edit / delete + status updates.
//  Writes through to IndexedDB and records an audit entry + localStorage overlay
//  so changes survive a rebuild-free reload. Global `CRUD`.
//
//  // API INTEGRATION POINT: replace IDB writes with
//    POST   /api/customers          (create)
//    PATCH  /api/customers/:id      (edit / status updates)
//    DELETE /api/customers/:id      (delete)
// =============================================================================
window.CRUD = (function () {
  const EMP = ['Private — Salaried','Government Employee','Self-Employed (Business)','Self-Employed (Gig)','Retired / Pensioner','Student'];
  const PURP = ['Personal Loan','Home Renovation','Medical Emergency','Education','Vehicle Purchase','Business Working Capital','Debt Consolidation','Wedding','Travel','Consumer Durable'];

  function field(label, id, type = 'text', val = '', opts) {
    if (opts) return `<div><label class="lbl">${label}</label><select class="field" id="${id}" style="width:100%">${opts.map((o)=>`<option ${String(o)===String(val)?'selected':''}>${o}</option>`).join('')}</select></div>`;
    return `<div><label class="lbl">${label}</label><input class="field" id="${id}" type="${type}" value="${val}" style="width:100%"/></div>`;
  }

  function formHtml(c = {}) {
    return `<div class="form-grid">
      ${field('Full Name','c-name','text',c.name||'')}
      ${field('Age','c-age','number',c.age||30)}
      ${field('Gender','c-gender','text',c.gender||'M',['M','F'])}
      ${field('City','c-city','text',c.city||'Mumbai')}
      ${field('City Tier','c-tier','number',c.cityTier||1,[1,2,3])}
      ${field('PAN','c-pan','text',c.pan||'')}
      ${field('Phone','c-phone','text',c.phone||'')}
      ${field('Employment Type','c-emp','text',c.employmentType||EMP[0],EMP)}
      ${field('Annual Income (₹)','c-income','number',c.income||300000)}
      ${field('Loan Amount (₹)','c-loan','number',c.loanAmount||500000)}
      ${field('CIBIL Score','c-cibil','number',c.cibil||700)}
      ${field('Credit Utilization (0–1)','c-util','number',c.creditUtil??0.3)}
      ${field('Late Payments','c-late','number',c.latePayments||0)}
      ${field('Loan Purpose','c-purpose','text',c.loanPurpose||PURP[0],PURP)}
    </div>`;
  }

  function readForm() {
    const g = (id) => document.getElementById(id).value;
    return {
      name: g('c-name'), age: +g('c-age'), gender: g('c-gender'), city: g('c-city'), cityTier: +g('c-tier'),
      pan: g('c-pan').toUpperCase(), phone: g('c-phone'), employmentType: g('c-emp'),
      income: +g('c-income'), loanAmount: +g('c-loan'), cibil: +g('c-cibil'),
      creditUtil: +g('c-util'), latePayments: +g('c-late'), loanPurpose: g('c-purpose'),
    };
  }

  // derive risk fields from inputs using the shared scorer
  async function derive(base) {
    const s = await AI.score({ income: base.income, loanAmount: base.loanAmount, cibil: base.cibil,
      creditUtil: base.creditUtil, latePayments: base.latePayments, employmentType: base.employmentType, existingLoans: 0 });
    const fraudProb = base.cibil < 500 ? 0.3 : 0.05;
    return Object.assign({
      riskScore: Math.round(s.pd * 100), defaultProb: +s.pd.toFixed(4), riskBand: s.band, riskBandLabel: F.BAND_LABEL[s.band],
      intRate: s.rate, expectedLoss: Math.round(s.expectedLoss), dti: +s.dti.toFixed(3), lti: +s.lti.toFixed(2),
      status: s.decision === 'Approve' ? 'Approved' : s.decision === 'Reject' ? 'Rejected' : 'Under Review',
      fraudProb, fraudFlag: fraudProb >= 0.4 ? 1 : 0, fraudBucket: fraudProb>=0.5?'Critical':fraudProb>=0.35?'High':fraudProb>=0.2?'Medium':'Low',
      dpdBucket: 'Current', recoveryRate: 1, segment: base.cibil>=740?'Prime':base.cibil>=670?'Near-Prime':base.cibil>=600?'Sub-Prime':'Deep Sub-Prime',
      digitalTrust: 80, deviceRisk: 15, geoRisk: 15, identityRisk: 15, bureauRisk: Math.round((900-base.cibil)/6),
      annuity: Math.round(base.loanAmount*0.18), email: (base.name||'user').split(' ')[0].toLowerCase()+'@example.in',
      vintageBucket: '<1 yr', vintageYrs: 0, appDate: new Date().toISOString().slice(0,10),
      occupation: '—', education: '—', familyStatus: '—', housing: '—', children: 0, famMembers: 1, tenureYrs: 1,
      organization: '—', goodsPrice: base.loanAmount, contractType: 'Cash loans', ownCar: 0, ownRealty: 0, extBlend: +((base.cibil-300)/600).toFixed(3), actualDefault: 0,
    }, base);
  }

  function addCustomer(onDone) {
    if (!Store.can('edit')) return Store.toast('Permission denied', 'Your role cannot add customers', 'err');
    Modal.open({ title: 'Add New Customer', wide: true, body: formHtml(), okText: 'Create customer',
      onOk: async () => {
        const base = readForm();
        if (!base.name) { Store.toast('Name required', '', 'warn'); return false; }
        const id = 900000 + Math.floor(performance.now() % 99999);
        const rec = await derive(Object.assign({ id }, base));
        await IDB.bulkPut([rec]);
        Store.saveEdit(id, { _created: true });
        Store.logAudit('CREATE', `New customer ${rec.name}`, id);
        Store.toast('Customer created', `${rec.name} · ${rec.riskBand} · ${rec.status}`, 'ok');
        onDone && onDone();
        setTimeout(() => location.href = DATA.ROOT + 'pages/profile.html?id=' + id, 700);
        return true;
      } });
  }

  function editCustomer(c, onDone) {
    if (!Store.can('edit')) return Store.toast('Permission denied', 'Your role cannot edit', 'err');
    Modal.open({ title: `Edit Customer #${c.id}`, wide: true, body: formHtml(c), okText: 'Save changes',
      onOk: async () => {
        const base = readForm();
        const rec = await derive(Object.assign({}, c, base));
        await IDB.bulkPut([rec]);
        Store.saveEdit(c.id, base);
        Store.logAudit('EDIT', `Edited ${rec.name}`, c.id);
        Store.toast('Saved', `${rec.name} updated`, 'ok');
        onDone && onDone(rec);
        return true;
      } });
  }

  function deleteCustomer(c, onDone) {
    if (!Store.can('edit')) return Store.toast('Permission denied', 'Your role cannot delete', 'err');
    Modal.confirm('Delete customer', `Permanently remove <b>${c.name}</b> (#${c.id})? This cannot be undone.`, async () => {
      await IDB.delete(c.id);
      Store.logAudit('DELETE', `Deleted ${c.name}`, c.id);
      Store.toast('Customer deleted', `#${c.id} removed`, 'ok');
      onDone && onDone();
    }, true);
  }

  // quick status updates (loan / approval / risk / collections)
  async function updateStatus(c, patch, label, onDone) {
    if (!Store.can('decision') && !Store.can('collections')) return Store.toast('Permission denied', '', 'err');
    const rec = Object.assign({}, c, patch);
    await IDB.bulkPut([rec]);
    Store.saveEdit(c.id, patch);
    Store.logAudit('UPDATE', `${label}: ${c.name}`, c.id);
    Store.toast('Updated', label, 'ok');
    onDone && onDone(rec);
  }

  // Bulk customer upload from Excel (.xlsx, .xls, .csv), Word (.docx, .doc), and PDF (.pdf)
  function uploadBulkModal(onDone) {
    if (!Store.can('edit')) return Store.toast('Permission denied', 'Your role cannot add customers', 'err');
    
    Modal.open({
      title: 'Bulk Customer Upload & AI Risk Identification',
      wide: true,
      body: `<div class="bulk-upload-wrapper">
        <div class="dropzone" id="bulk-dropzone" style="border: 2px dashed var(--border-color, #cbd5e1); border-radius: 8px; padding: 24px; text-align: center; cursor: pointer; transition: all 0.2s ease;">
          <svg viewBox="0 0 24 24" width="36" height="36" fill="none" stroke="currentColor" stroke-width="1.8" style="margin-bottom:8px; color: var(--primary-color, #2563eb)">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
          </svg>
          <p style="font-size:15px; font-weight:600; margin:4px 0;">Drop customer file here or click to browse</p>
          <span class="muted text-xs">Supports Excel (.xlsx, .xls, .csv), Word (.docx, .doc), and PDF (.pdf)</span>
          <input type="file" id="bulk-file-input" accept=".csv,.xlsx,.xls,.docx,.doc,.pdf" hidden />
        </div>
        <div id="bulk-preview-area" class="mt-3"></div>
      </div>`,
      okText: 'Commit Batch to Database',
      cancelText: 'Cancel',
      onOk: async () => {
        if (!window._parsedBulkRecs || !window._parsedBulkRecs.length) {
          Store.toast('No customer records parsed', 'Please select a valid Excel, Word, or PDF customer document first.', 'warn');
          return false;
        }
        const recs = window._parsedBulkRecs;
        Store.toast('Ingesting customers…', `Storing ${recs.length} records with AI risk scores`, 'info', 1500);
        await IDB.bulkPut(recs);
        recs.forEach(r => Store.saveEdit(r.id, { _created: true }));
        Store.logAudit('BULK_IMPORT', `Ingested ${recs.length} customers with risk evaluation from ${window._parsedBulkFileName || 'file'}`);
        Store.toast('Batch Ingested Successfully', `${recs.length} customer profiles loaded with identified risk %`, 'ok');
        window._parsedBulkRecs = null;
        onDone && onDone();
        return true;
      }
    });

    setTimeout(() => {
      const drop = document.getElementById('bulk-dropzone');
      const fileIn = document.getElementById('bulk-file-input');
      if (!drop || !fileIn) return;

      drop.onclick = () => fileIn.click();
      drop.ondragover = (e) => { e.preventDefault(); drop.style.borderColor = 'var(--primary-color, #2563eb)'; drop.style.background = 'rgba(37,99,235,0.05)'; };
      drop.ondragleave = () => { drop.style.borderColor = 'var(--border-color, #cbd5e1)'; drop.style.background = 'transparent'; };
      drop.ondrop = (e) => {
        e.preventDefault();
        drop.style.borderColor = 'var(--border-color, #cbd5e1)'; drop.style.background = 'transparent';
        if (e.dataTransfer.files[0]) handleBulkFile(e.dataTransfer.files[0]);
      };
      fileIn.onchange = (e) => { if (e.target.files[0]) handleBulkFile(e.target.files[0]); };
    }, 100);
  }

  async function handleBulkFile(file) {
    const preview = document.getElementById('bulk-preview-area');
    if (!preview) return;
    preview.innerHTML = `<div class="text-center p-4"><span class="spinner" style="display:inline-block; margin-bottom:8px;"></span><div>Parsing document & identifying credit risk percentages…</div></div>`;
    
    try {
      window._parsedBulkFileName = file.name;
      let rawRows = [];
      const ext = file.name.split('.').pop().toLowerCase();

      if (['xlsx', 'xls', 'csv'].includes(ext)) {
        rawRows = await parseExcelOrCsv(file);
      } else if (['docx', 'doc'].includes(ext)) {
        rawRows = await parseWordDocument(file);
      } else if (ext === 'pdf') {
        rawRows = await parsePdfDocument(file);
      } else {
        throw new Error('Unsupported file extension: ' + ext);
      }

      if (!rawRows || !rawRows.length) {
        preview.innerHTML = `<div class="alert alert--warn mt-2">No customer entries could be extracted from <b>${file.name}</b>. Please check file formatting.</div>`;
        window._parsedBulkRecs = null;
        return;
      }

      // Process customers & derive risk scores
      const processed = [];
      const startId = 910000 + Math.floor(performance.now() % 80000);
      for (let i = 0; i < rawRows.length; i++) {
        const raw = rawRows[i];
        const base = {
          id: startId + i,
          name: raw.name || `Customer ${startId + i}`,
          age: raw.age || 35,
          gender: raw.gender || 'M',
          city: raw.city || 'Mumbai',
          cityTier: raw.cityTier || 1,
          pan: raw.pan || `BULK${1000 + i}X`,
          phone: raw.phone || '9876543210',
          employmentType: raw.employmentType || 'Private — Salaried',
          income: raw.income || 350000,
          loanAmount: raw.loanAmount || 400000,
          cibil: raw.cibil || 680,
          creditUtil: raw.creditUtil ?? 0.3,
          latePayments: raw.latePayments || 0,
          loanPurpose: raw.loanPurpose || 'Personal Loan'
        };
        const derived = await derive(base);
        processed.push(derived);
      }

      window._parsedBulkRecs = processed;
      renderBulkPreview(processed, file.name);
    } catch (err) {
      console.error("[BulkUpload]", err);
      preview.innerHTML = `<div class="alert alert--err mt-2"><b>Parsing Failed:</b> ${err.message || err}</div>`;
      window._parsedBulkRecs = null;
    }
  }

  function parseExcelOrCsv(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          let rows = [];
          if (file.name.toLowerCase().endsWith('.csv')) {
            const text = new TextDecoder().decode(e.target.result);
            rows = parseCSVText(text);
          } else {
            const wb = XLSX.read(e.target.result, { type: 'array' });
            // Search all sheets for customer data
            for (const sheetName of wb.SheetNames) {
              const sheet = wb.Sheets[sheetName];
              if (!sheet) continue;
              const json = XLSX.utils.sheet_to_json(sheet, { defval: '' });
              if (json && json.length) {
                // Check if first row is a title banner instead of table headers
                const firstRowKeys = Object.keys(json[0]);
                const looksLikeHeaders = firstRowKeys.some(k => /name|customer|income|salary|loan|cibil|credit|age/i.test(k));
                if (!looksLikeHeaders) {
                  // Try matrix parse to find the header row dynamically
                  const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
                  const headerIdx = rawMatrix.findIndex(r => Array.isArray(r) && r.some(cell => /name|customer|income|salary|loan|cibil|credit|age/i.test(String(cell))));
                  if (headerIdx !== -1) {
                    const headers = rawMatrix[headerIdx].map(c => String(c).trim());
                    const dataRows = rawMatrix.slice(headerIdx + 1);
                    rows = dataRows.filter(r => r.some(cell => cell !== '')).map(r => {
                      const obj = {};
                      headers.forEach((h, idx) => { if (h) obj[h] = r[idx] ?? ''; });
                      return obj;
                    });
                    break;
                  }
                }
                rows = json;
                break;
              }
            }
          }
          resolve(rows.map(normalizeRawCustomer));
        } catch (err) { reject(err); }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  function parseCSVText(text) {
    const lines = text.split(/\r?\n/).filter(l => l.trim().length);
    if (!lines.length) return [];
    const splitLine = (line) => {
      const out = []; let cur = '', q = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (q) { if (c === '"') { if (line[i+1]==='"'){cur+='"';i++;} else q=false; } else cur+=c; }
        else { if (c==='"') q=true; else if (c===',') { out.push(cur.trim()); cur=''; } else cur+=c; }
      }
      out.push(cur.trim()); return out;
    };
    const cols = splitLine(lines[0]);
    return lines.slice(1).map(line => {
      const vals = splitLine(line);
      const obj = {};
      cols.forEach((c, idx) => obj[c] = vals[idx]);
      return obj;
    });
  }

  async function parseWordDocument(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          let text = '';
          if (window.mammoth) {
            const res = await mammoth.extractRawText({ arrayBuffer: e.target.result });
            text = res.value || '';
          } else {
            text = new TextDecoder().decode(e.target.result);
          }
          resolve(extractCustomersFromText(text));
        } catch (err) { reject(err); }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  async function parsePdfDocument(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          let text = '';
          if (window.pdfjsLib) {
            if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
              pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            }
            const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(e.target.result) }).promise;
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
              const page = await pdf.getPage(pageNum);
              const content = await page.getTextContent();
              const pageText = content.items.map(item => item.str).join(' ');
              text += pageText + '\n';
            }
          } else {
            text = new TextDecoder('utf-8', { fatal: false }).decode(e.target.result);
          }
          resolve(extractCustomersFromText(text));
        } catch (err) { reject(err); }
      };
      reader.onerror = reject;
      reader.readAsArrayBuffer(file);
    });
  }

  // Extract structured customer fields from plain text (DOC/PDF)
  function extractCustomersFromText(text) {
    const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const customers = [];

    // Attempt 1: Check if text has tabular delimiter (CSV or TSV format)
    const headerIdx = lines.findIndex(l => /name|income|loan|cibil/i.test(l));
    if (headerIdx !== -1 && lines[headerIdx].includes(',')) {
      const parsedCsv = parseCSVText(lines.slice(headerIdx).join('\n'));
      if (parsedCsv.length) return parsedCsv.map(normalizeRawCustomer);
    }

    // Attempt 2: Extract block entries (e.g. "Name: Rohan Sharma, Income: 400000, Loan: 200000, CIBIL: 720")
    let current = {};
    for (const l of lines) {
      const nameM = l.match(/(?:Name|Customer|Applicant)\s*[:\-]\s*([A-Za-z\s]{3,30})/i);
      const incM = l.match(/(?:Income|Salary|Annual Income)\s*[:\-]?\s*₹?\s*([\d,\.]+)/i);
      const loanM = l.match(/(?:Loan|Credit|Amount)\s*[:\-]?\s*₹?\s*([\d,\.]+)/i);
      const cibilM = l.match(/(?:CIBIL|Credit Score|Score)\s*[:\-]?\s*(\d{3})/i);
      const ageM = l.match(/(?:Age)\s*[:\-]?\s*(\d{2})/i);
      const empM = l.match(/(?:Employment|Job|Work)\s*[:\-]?\s*([A-Za-z\s\-\(\)]+)/i);

      if (nameM) {
        if (current.name) customers.push(normalizeRawCustomer(current));
        current = { name: nameM[1].trim() };
      }
      if (incM && current) current.income = incM[1].replace(/,/g, '');
      if (loanM && current) current.loanAmount = loanM[1].replace(/,/g, '');
      if (cibilM && current) current.cibil = cibilM[1];
      if (ageM && current) current.age = ageM[1];
      if (empM && current) current.employmentType = empM[1].trim();
    }
    if (current && current.name) customers.push(normalizeRawCustomer(current));

    // Attempt 3: Line-by-line heuristic if structured blocks weren't found
    if (!customers.length) {
      for (const l of lines) {
        const parts = l.split(/[,;\t|]+/);
        if (parts.length >= 3 && /[A-Za-z]/.test(parts[0])) {
          customers.push(normalizeRawCustomer({
            name: parts[0],
            income: parts[1],
            loanAmount: parts[2],
            cibil: parts[3],
            employmentType: parts[4]
          }));
        }
      }
    }

    return customers;
  }

  function normalizeRawCustomer(r) {
    const g = (re, def = null) => {
      const k = Object.keys(r).find(x => re.test(x));
      if (!k) return def;
      const v = r[k];
      return typeof v === 'string' ? v.trim() : v;
    };

    const num = (v, def) => {
      if (v == null || v === '') return def;
      const n = parseFloat(String(v).replace(/[^0-9\.]/g, ''));
      return isNaN(n) ? def : n;
    };

    return {
      name: g(/name|customer|applicant/i, 'Customer Record'),
      age: num(g(/age/i), 35),
      gender: g(/gender/i, 'M').toUpperCase().startsWith('F') ? 'F' : 'M',
      city: g(/city|location/i, 'Mumbai'),
      cityTier: num(g(/tier/i), 1),
      pan: g(/pan/i, 'UPLOAD' + Math.floor(Math.random() * 8999 + 1000)),
      phone: g(/phone|mobile/i, '9876543210'),
      employmentType: g(/emp|job|work/i, 'Private — Salaried'),
      income: num(g(/income|salary|earn/i), 360000),
      loanAmount: num(g(/loan|credit|amount/i), 450000),
      cibil: num(g(/cibil|score/i), 670),
      creditUtil: num(g(/util/i), 0.3),
      latePayments: num(g(/late|delinquency/i), 0),
      loanPurpose: g(/purpose/i, 'Personal Loan')
    };
  }

  function renderBulkPreview(recs, fileName) {
    const preview = document.getElementById('bulk-preview-area');
    if (!preview) return;

    const approvedCount = recs.filter(r => r.status === 'Approved').length;
    const reviewCount = recs.filter(r => r.status === 'Under Review').length;
    const rejectCount = recs.filter(r => r.status === 'Rejected').length;

    let html = `<div class="card p-3 mt-3" style="background:var(--bg-surface, #f8fafc); border:1px solid var(--border-color, #e2e8f0); border-radius:8px;">
      <div class="flex justify-between items-center mb-3 wrap gap-2">
        <div>
          <h4 style="margin:0; font-size:15px; font-weight:700; color:var(--text-main,#0f172a)">
            🎯 Document Parsed: ${fileName}
          </h4>
          <span class="muted text-xs">${recs.length} Customer Profiles Extracted · Real-time Risk Assessment Complete</span>
        </div>
        <div class="flex gap-2 text-xs">
          <span class="badge-pill r-green">Approved: ${approvedCount}</span>
          <span class="badge-pill r-amber">Review: ${reviewCount}</span>
          <span class="badge-pill r-red">Rejected: ${rejectCount}</span>
        </div>
      </div>

      <div class="table-wrap" style="max-height: 280px; overflow-y: auto;">
        <table class="data" style="font-size:12px; width:100%;">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Income</th>
              <th>Loan Amount</th>
              <th>CIBIL</th>
              <th>Employment</th>
              <th style="text-align:right">Identified Risk %</th>
              <th>Risk Band</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>`;

    recs.forEach(c => {
      const riskPct = (c.defaultProb * 100).toFixed(1) + '%';
      const riskCls = c.defaultProb > 0.35 ? 'r-red' : c.defaultProb > 0.18 ? 'r-amber' : 'r-green';
      html += `<tr>
        <td class="cell-id">#${c.id}</td>
        <td class="fw-6">${c.name}</td>
        <td>${F.inrCompact(c.income)}</td>
        <td>${F.inrCompact(c.loanAmount)}</td>
        <td>${c.cibil}</td>
        <td class="muted">${c.employmentType}</td>
        <td style="text-align:right"><span class="badge-pill ${riskCls}">${riskPct} Risk</span></td>
        <td><span class="badge-pill ${F.BAND_CLS[c.riskBand]}">${c.riskBand}</span></td>
        <td><span class="badge-pill ${F.statusPill(c.status)}">${c.status}</span></td>
      </tr>`;
    });

    html += `</tbody></table></div></div>`;
    preview.innerHTML = html;
  }

  return { addCustomer, editCustomer, deleteCustomer, updateStatus, derive, uploadBulkModal };
})();
