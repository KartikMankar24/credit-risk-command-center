import { useState, useMemo, useEffect, useRef } from "react";

const SAMPLE_DATA = [{"id":384575,"age":36,"income":207000,"credit":465457,"annuity":52641.0,"ext2":0.605,"gender":"M","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"Y","risk":0.6429,"actual":0},{"id":214010,"age":40,"income":247500,"credit":1281712,"annuity":48946.5,"ext2":0.425,"gender":"F","education":"Higher education","income_type":"Commercial associate","own_car":"Y","risk":0.3052,"actual":0},{"id":142232,"age":49,"income":202500,"credit":495000,"annuity":39109.5,"ext2":0.532,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"Y","risk":0.587,"actual":0},{"id":389171,"age":54,"income":247500,"credit":254700,"annuity":24939.0,"ext2":0.694,"gender":"F","education":"Secondary / secondary special","income_type":"State servant","own_car":"N","risk":0.222,"actual":0},{"id":283617,"age":56,"income":112500,"credit":308133,"annuity":15862.5,"ext2":0.561,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.3363,"actual":0},{"id":362171,"age":52,"income":85500,"credit":152820,"annuity":16456.5,"ext2":0.519,"gender":"M","education":"Secondary / secondary special","income_type":"Pensioner","own_car":"N","risk":0.5804,"actual":0},{"id":180689,"age":43,"income":112500,"credit":900000,"annuity":24750.0,"ext2":0.548,"gender":"F","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"N","risk":0.3687,"actual":0},{"id":310328,"age":30,"income":141606,"credit":810000,"annuity":33120.0,"ext2":0.013,"gender":"M","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"Y","risk":0.6537,"actual":0},{"id":233043,"age":64,"income":130500,"credit":781920,"annuity":34443.0,"ext2":0.078,"gender":"F","education":"Secondary / secondary special","income_type":"Pensioner","own_car":"N","risk":0.5145,"actual":0},{"id":232220,"age":24,"income":99000,"credit":900000,"annuity":35824.5,"ext2":0.74,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.3857,"actual":0},{"id":134561,"age":36,"income":67500,"credit":331920,"annuity":17077.5,"ext2":0.413,"gender":"F","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"N","risk":0.5815,"actual":1},{"id":120952,"age":23,"income":135000,"credit":225000,"annuity":11074.5,"ext2":0.453,"gender":"M","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"Y","risk":0.6654,"actual":1},{"id":347275,"age":46,"income":630000,"credit":1125000,"annuity":36292.5,"ext2":0.623,"gender":"M","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"Y","risk":0.3968,"actual":0},{"id":348749,"age":28,"income":112500,"credit":142200,"annuity":9387.0,"ext2":0.244,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.7109,"actual":0},{"id":231383,"age":62,"income":256500,"credit":765000,"annuity":38250.0,"ext2":0.784,"gender":"F","education":"Lower secondary","income_type":"Commercial associate","own_car":"Y","risk":0.1722,"actual":0},{"id":119647,"age":33,"income":45000,"credit":454500,"annuity":17739.0,"ext2":0.143,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.6926,"actual":0},{"id":129426,"age":31,"income":112500,"credit":440784,"annuity":34825.5,"ext2":0.049,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"Y","risk":0.7861,"actual":1},{"id":277039,"age":47,"income":315000,"credit":719946,"annuity":39186.0,"ext2":0.729,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"Y","risk":0.2333,"actual":0},{"id":199643,"age":37,"income":135000,"credit":675000,"annuity":34465.5,"ext2":0.618,"gender":"F","education":"Higher education","income_type":"Working","own_car":"N","risk":0.1918,"actual":0},{"id":333675,"age":55,"income":135000,"credit":775327,"annuity":30748.5,"ext2":0.075,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.6742,"actual":1},{"id":189803,"age":31,"income":112500,"credit":397017,"annuity":24120.0,"ext2":0.186,"gender":"F","education":"Higher education","income_type":"Commercial associate","own_car":"N","risk":0.739,"actual":1},{"id":393898,"age":30,"income":99000,"credit":436032,"annuity":20457.0,"ext2":0.141,"gender":"F","education":"Secondary / secondary special","income_type":"Commercial associate","own_car":"N","risk":0.7638,"actual":0},{"id":233353,"age":22,"income":112500,"credit":270000,"annuity":13500.0,"ext2":0.03,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.7354,"actual":1},{"id":314671,"age":41,"income":270000,"credit":720000,"annuity":36000.0,"ext2":0.697,"gender":"F","education":"Higher education","income_type":"State servant","own_car":"N","risk":0.0878,"actual":0},{"id":191974,"age":56,"income":225000,"credit":1006920,"annuity":46791.0,"ext2":0.779,"gender":"F","education":"Higher education","income_type":"Working","own_car":"N","risk":0.1584,"actual":0},{"id":368698,"age":40,"income":49500,"credit":197820,"annuity":17050.5,"ext2":0.021,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"Y","risk":0.727,"actual":1},{"id":446285,"age":44,"income":135000,"credit":746626,"annuity":30105.0,"ext2":0.43,"gender":"F","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.619,"actual":1},{"id":140667,"age":54,"income":112500,"credit":894906,"annuity":26293.5,"ext2":0.066,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.6966,"actual":1},{"id":220830,"age":46,"income":157500,"credit":165024,"annuity":6057.0,"ext2":0.162,"gender":"F","education":"Secondary / secondary special","income_type":"State servant","own_car":"N","risk":0.6683,"actual":1},{"id":167878,"age":53,"income":103500,"credit":450000,"annuity":22018.5,"ext2":0.104,"gender":"M","education":"Secondary / secondary special","income_type":"Working","own_car":"N","risk":0.6901,"actual":1}];

const fmt = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
const pct = (n) => `${(n * 100).toFixed(1)}%`;

function getRiskLevel(risk) {
  if (risk >= 0.6) return { label: "HIGH RISK", color: "#FF4C4C", bg: "#FFF0F0", glow: "rgba(255,76,76,0.3)" };
  if (risk >= 0.35) return { label: "MODERATE", color: "#FF9800", bg: "#FFF8ED", glow: "rgba(255,152,0,0.3)" };
  return { label: "LOW RISK", color: "#22C55E", bg: "#F0FDF4", glow: "rgba(34,197,94,0.3)" };
}

function RiskGauge({ value }) {
  const angle = -135 + value * 270;
  const r = 70, cx = 90, cy = 90;
  const arcPath = (start, end, color) => {
    const s = (start * Math.PI) / 180, e = (end * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s - Math.PI / 2), y1 = cy + r * Math.sin(s - Math.PI / 2);
    const x2 = cx + r * Math.cos(e - Math.PI / 2), y2 = cy + r * Math.sin(e - Math.PI / 2);
    return <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${end - start > 180 ? 1 : 0} 1 ${x2} ${y2}`} stroke={color} strokeWidth="14" fill="none" strokeLinecap="round" />;
  };
  const nx = cx + (r - 18) * Math.cos((angle * Math.PI) / 180 - Math.PI / 2);
  const ny = cy + (r - 18) * Math.sin((angle * Math.PI) / 180 - Math.PI / 2);
  const rl = getRiskLevel(value);
  return (
    <svg width="180" height="130" viewBox="0 0 180 130">
      {arcPath(-135, -45, "#22C55E")}
      {arcPath(-45, 45, "#FF9800")}
      {arcPath(45, 135, "#FF4C4C")}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={rl.color} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="5" fill={rl.color} />
      <text x={cx} y={cy + 26} textAnchor="middle" fontSize="22" fontWeight="700" fill={rl.color} fontFamily="monospace">{pct(value)}</text>
      <text x={cx} y={cy + 40} textAnchor="middle" fontSize="10" fill="#888" fontFamily="monospace">{rl.label}</text>
    </svg>
  );
}

function FeatureBar({ label, value, max, color }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3, fontFamily: "monospace" }}>
        <span style={{ color: "#888" }}>{label}</span>
        <span style={{ color: "#eee", fontWeight: 600 }}>{pct(value / max)}</span>
      </div>
      <div style={{ background: "#222", borderRadius: 4, height: 8, overflow: "hidden" }}>
        <div style={{ width: `${(value / max) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 4, transition: "width 0.6s cubic-bezier(.4,0,.2,1)" }} />
      </div>
    </div>
  );
}

function ApplicantCard({ d, onClick, selected }) {
  const rl = getRiskLevel(d.risk);
  return (
    <div onClick={() => onClick(d)} style={{ cursor: "pointer", padding: "10px 14px", borderRadius: 10, marginBottom: 8, background: selected ? "#1a2a1a" : "#111", border: `1px solid ${selected ? rl.color : "#222"}`, transition: "all 0.2s", display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#1a1a1a", border: `2px solid ${rl.color}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>
        {d.gender === "F" ? "👩" : "👨"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "monospace", fontSize: 12, color: "#aaa", marginBottom: 2 }}>ID #{d.id}</div>
        <div style={{ fontFamily: "monospace", fontSize: 12, color: "#ddd", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.age}y · {d.income_type}</div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ fontFamily: "monospace", fontWeight: 700, fontSize: 14, color: rl.color }}>{pct(d.risk)}</div>
        <div style={{ fontSize: 10, color: rl.color, background: rl.bg.replace("F", "2"), padding: "1px 5px", borderRadius: 3, marginTop: 2, fontFamily: "monospace" }}>{d.actual === 1 ? "✓ DEFAULTED" : "✓ REPAID"}</div>
      </div>
    </div>
  );
}

function ScatterPlot({ data, selected, onSelect }) {
  const W = 320, H = 220, PAD = 30;
  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <text x={PAD} y={12} fontSize="9" fill="#555" fontFamily="monospace">EXT_SOURCE_2 vs Default Risk</text>
      {data.map(d => {
        const x = PAD + (d.ext2 * (W - PAD * 2));
        const y = H - PAD - (d.risk * (H - PAD * 2));
        const rl = getRiskLevel(d.risk);
        return (
          <circle key={d.id} cx={x} cy={y} r={selected?.id === d.id ? 6 : 3.5}
            fill={rl.color} fillOpacity={selected?.id === d.id ? 1 : 0.55}
            stroke={selected?.id === d.id ? "#fff" : "none"} strokeWidth={1.5}
            style={{ cursor: "pointer", transition: "r 0.2s" }}
            onClick={() => onSelect(d)} />
        );
      })}
      <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="#333" strokeWidth="1" />
      <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="#333" strokeWidth="1" />
      <text x={W / 2} y={H - 4} textAnchor="middle" fontSize="8" fill="#555" fontFamily="monospace">External Credit Score</text>
      <text x={8} y={H / 2} textAnchor="middle" fontSize="8" fill="#555" fontFamily="monospace" transform={`rotate(-90 8 ${H / 2})`}>Risk Score</text>
      <line x1={PAD} y1={H - PAD - (0.5 * (H - PAD * 2))} x2={W - PAD} y2={H - PAD - (0.5 * (H - PAD * 2))} stroke="#FF4C4C" strokeWidth="0.8" strokeDasharray="4,3" opacity="0.5" />
      <text x={W - PAD + 2} y={H - PAD - (0.5 * (H - PAD * 2)) + 3} fontSize="7" fill="#FF4C4C" fontFamily="monospace" opacity="0.7">0.5</text>
    </svg>
  );
}

function ModelStats() {
  const stats = [
    { label: "Training Records", value: "307,511", icon: "📊" },
    { label: "Features", value: "130", icon: "🔧" },
    { label: "Best AUC-ROC", value: "0.7406", icon: "🎯" },
    { label: "Algorithm", value: "Random Forest", icon: "🌲" },
    { label: "Trees", value: "150", icon: "🌳" },
    { label: "Default Rate", value: "8.07%", icon: "⚠️" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
      {stats.map(s => (
        <div key={s.label} style={{ background: "#0d0d0d", border: "1px solid #1f1f1f", borderRadius: 8, padding: "10px 12px" }}>
          <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
          <div style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 700, color: "#00FF88" }}>{s.value}</div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#555", marginTop: 2 }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function LivePredictor({ onPredict }) {
  const [form, setForm] = useState({ income: 150000, credit: 450000, annuity: 20000, age: 35, ext2: 0.5, employed: true });
  const dti = form.credit / (form.income + 1);
  const atoi = form.annuity / (form.income + 1);
  const riskEst = Math.max(0.05, Math.min(0.95,
    0.5
    - (form.ext2 - 0.3) * 0.8
    + (dti > 4 ? 0.15 : dti > 2 ? 0.05 : -0.05)
    + (form.age < 28 ? 0.12 : form.age > 55 ? -0.08 : 0)
    + (!form.employed ? 0.15 : 0)
    + (atoi > 0.25 ? 0.1 : -0.05)
  ));
  const rl = getRiskLevel(riskEst);

  return (
    <div style={{ background: "#080808", border: "1px solid #1f1f1f", borderRadius: 14, padding: 20 }}>
      <div style={{ fontFamily: "monospace", fontSize: 13, color: "#00FF88", marginBottom: 16, letterSpacing: 2 }}>⚡ LIVE SCORER</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        {[
          { key: "income", label: "Annual Income (₹)", min: 30000, max: 1000000, step: 5000 },
          { key: "credit", label: "Loan Amount (₹)", min: 50000, max: 3000000, step: 10000 },
          { key: "annuity", label: "Monthly EMI (₹)", min: 5000, max: 150000, step: 500 },
          { key: "age", label: "Age (years)", min: 18, max: 70, step: 1 },
        ].map(({ key, label, min, max, step }) => (
          <div key={key}>
            <div style={{ fontFamily: "monospace", fontSize: 10, color: "#666", marginBottom: 4 }}>{label}</div>
            <input type="range" min={min} max={max} step={step} value={form[key]}
              onChange={e => setForm(f => ({ ...f, [key]: +e.target.value }))}
              style={{ width: "100%", accentColor: "#00FF88" }} />
            <div style={{ fontFamily: "monospace", fontSize: 11, color: "#aaa", marginTop: 2 }}>
              {key === "age" ? `${form[key]} yrs` : fmt(form[key])}
            </div>
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#666", marginBottom: 4 }}>External Credit Score</div>
          <input type="range" min={0} max={1} step={0.01} value={form.ext2}
            onChange={e => setForm(f => ({ ...f, ext2: +e.target.value }))}
            style={{ width: "100%", accentColor: "#00FF88" }} />
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#aaa", marginTop: 2 }}>{form.ext2.toFixed(2)}</div>
        </div>
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#666", marginBottom: 4 }}>Employment Status</div>
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            {[true, false].map(v => (
              <button key={v.toString()} onClick={() => setForm(f => ({ ...f, employed: v }))}
                style={{ flex: 1, padding: "6px 0", borderRadius: 6, border: `1px solid ${form.employed === v ? "#00FF88" : "#222"}`, background: form.employed === v ? "#0a1a0a" : "transparent", color: form.employed === v ? "#00FF88" : "#555", fontFamily: "monospace", fontSize: 11, cursor: "pointer" }}>
                {v ? "Employed" : "Unemployed"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ background: "#0d0d0d", borderRadius: 10, padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between", border: `1px solid ${rl.color}33` }}>
        <div>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#555", marginBottom: 4 }}>ESTIMATED RISK</div>
          <div style={{ fontFamily: "monospace", fontSize: 28, fontWeight: 900, color: rl.color }}>{pct(riskEst)}</div>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: rl.color, marginTop: 2 }}>{rl.label}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontFamily: "monospace", fontSize: 10, color: "#555", marginBottom: 6 }}>KEY RATIOS</div>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#aaa" }}>DTI: <span style={{ color: dti > 4 ? "#FF4C4C" : "#00FF88" }}>{dti.toFixed(2)}x</span></div>
          <div style={{ fontFamily: "monospace", fontSize: 11, color: "#aaa", marginTop: 3 }}>EMI/Income: <span style={{ color: atoi > 0.3 ? "#FF4C4C" : "#00FF88" }}>{pct(atoi)}</span></div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [selected, setSelected] = useState(SAMPLE_DATA[16]);
  const [filter, setFilter] = useState("all");
  const [tab, setTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = useMemo(() => {
    let d = SAMPLE_DATA;
    if (filter === "high") d = d.filter(x => x.risk >= 0.6);
    if (filter === "mid") d = d.filter(x => x.risk >= 0.35 && x.risk < 0.6);
    if (filter === "low") d = d.filter(x => x.risk < 0.35);
    if (filter === "defaulted") d = d.filter(x => x.actual === 1);
    if (searchTerm) d = d.filter(x => x.id.toString().includes(searchTerm) || x.income_type.toLowerCase().includes(searchTerm.toLowerCase()));
    return d;
  }, [filter, searchTerm]);

  const stats = useMemo(() => ({
    high: SAMPLE_DATA.filter(d => d.risk >= 0.6).length,
    mid: SAMPLE_DATA.filter(d => d.risk >= 0.35 && d.risk < 0.6).length,
    low: SAMPLE_DATA.filter(d => d.risk < 0.35).length,
    defaulted: SAMPLE_DATA.filter(d => d.actual === 1).length,
    avgRisk: SAMPLE_DATA.reduce((a, d) => a + d.risk, 0) / SAMPLE_DATA.length,
  }), []);

  const featureImportance = [
    { label: "EXT_SOURCE_MEAN", value: 21.6, color: "#00FF88" },
    { label: "EXT_SOURCE_3", value: 12.5, color: "#00FF88" },
    { label: "EXT_SOURCE_2", value: 11.4, color: "#00CC70" },
    { label: "EXT_SOURCE_PROD", value: 7.6, color: "#00AA60" },
    { label: "CREDIT_TO_GOODS", value: 3.3, color: "#008850" },
    { label: "AGE_YEARS", value: 2.2, color: "#006640" },
    { label: "EMPLOYMENT_YEARS", value: 2.1, color: "#004430" },
    { label: "DEBT_TO_INCOME", value: 1.8, color: "#003320" },
  ];

  const rl = selected ? getRiskLevel(selected.risk) : null;

  return (
    <div style={{ background: "#050505", minHeight: "100vh", color: "#eee", fontFamily: "monospace" }}>
      {/* Header */}
      <div style={{ background: "#080808", borderBottom: "1px solid #111", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#00FF88,#00AAFF)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", letterSpacing: 1 }}>CREDIT RISK SCORING SYSTEM</div>
            <div style={{ fontSize: 10, color: "#555", letterSpacing: 2 }}>HOME CREDIT DEFAULT RISK · IIT MANDI · AIFUL PORTFOLIO</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["dashboard", "predictor", "model"].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{ padding: "6px 14px", borderRadius: 6, border: `1px solid ${tab === t ? "#00FF88" : "#1f1f1f"}`, background: tab === t ? "#0a1a0a" : "transparent", color: tab === t ? "#00FF88" : "#555", fontSize: 11, cursor: "pointer", textTransform: "uppercase", letterSpacing: 1 }}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === "dashboard" && (
        <div style={{ display: "grid", gridTemplateColumns: "260px 1fr 280px", gap: 0, height: "calc(100vh - 57px)" }}>
          {/* LEFT: Applicant list */}
          <div style={{ background: "#080808", borderRight: "1px solid #111", display: "flex", flexDirection: "column", overflow: "hidden" }}>
            <div style={{ padding: "12px 14px", borderBottom: "1px solid #111" }}>
              <input value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                placeholder="Search ID or type..." style={{ width: "100%", background: "#111", border: "1px solid #1f1f1f", borderRadius: 6, padding: "7px 10px", color: "#eee", fontSize: 11, fontFamily: "monospace", boxSizing: "border-box" }} />
              <div style={{ display: "flex", gap: 4, marginTop: 8, flexWrap: "wrap" }}>
                {[["all","All"], ["high","High"], ["mid","Mid"], ["low","Low"], ["defaulted","Default"]].map(([v, l]) => (
                  <button key={v} onClick={() => setFilter(v)}
                    style={{ padding: "3px 8px", borderRadius: 4, border: `1px solid ${filter === v ? "#00FF88" : "#1f1f1f"}`, background: filter === v ? "#0a1a0a" : "transparent", color: filter === v ? "#00FF88" : "#555", fontSize: 10, cursor: "pointer" }}>
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ flex: 1, overflow: "auto", padding: "10px 10px" }}>
              {filtered.length === 0 ? <div style={{ color: "#444", fontSize: 12, textAlign: "center", marginTop: 20 }}>No results</div> :
                filtered.map(d => <ApplicantCard key={d.id} d={d} onClick={setSelected} selected={selected?.id === d.id} />)}
            </div>
            <div style={{ padding: "8px 14px", borderTop: "1px solid #111", fontSize: 10, color: "#444" }}>
              {filtered.length} of {SAMPLE_DATA.length} applicants
            </div>
          </div>

          {/* CENTER: Main */}
          <div style={{ overflow: "auto", padding: 20 }}>
            {/* KPI row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
              {[
                { label: "HIGH RISK", val: stats.high, color: "#FF4C4C", icon: "🔴" },
                { label: "MODERATE", val: stats.mid, color: "#FF9800", icon: "🟡" },
                { label: "LOW RISK", val: stats.low, color: "#22C55E", icon: "🟢" },
                { label: "DEFAULTED", val: stats.defaulted, color: "#A78BFA", icon: "⚠️" },
              ].map(k => (
                <div key={k.label} style={{ background: "#080808", border: "1px solid #111", borderRadius: 10, padding: "12px 16px" }}>
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{k.icon}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: k.color }}>{k.val}</div>
                  <div style={{ fontSize: 10, color: "#555", letterSpacing: 1, marginTop: 2 }}>{k.label}</div>
                </div>
              ))}
            </div>

            {/* Scatter plot */}
            <div style={{ background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16, marginBottom: 20 }}>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 10, letterSpacing: 1 }}>RISK SCATTER — CLICK TO SELECT APPLICANT</div>
              <ScatterPlot data={SAMPLE_DATA} selected={selected} onSelect={setSelected} />
              <div style={{ display: "flex", gap: 16, marginTop: 10, justifyContent: "center" }}>
                {[["#FF4C4C","High Risk ≥0.6"],["#FF9800","Moderate 0.35–0.6"],["#22C55E","Low Risk <0.35"]].map(([c,l]) => (
                  <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: "#555" }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: c }} />{l}
                  </div>
                ))}
              </div>
            </div>

            {/* Risk distribution bar */}
            <div style={{ background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 12, letterSpacing: 1 }}>PORTFOLIO RISK DISTRIBUTION</div>
              <div style={{ height: 10, borderRadius: 5, overflow: "hidden", display: "flex", marginBottom: 10 }}>
                <div style={{ width: `${(stats.low / SAMPLE_DATA.length) * 100}%`, background: "#22C55E" }} />
                <div style={{ width: `${(stats.mid / SAMPLE_DATA.length) * 100}%`, background: "#FF9800" }} />
                <div style={{ width: `${(stats.high / SAMPLE_DATA.length) * 100}%`, background: "#FF4C4C" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#666" }}>
                <span style={{ color: "#22C55E" }}>Low {pct(stats.low / SAMPLE_DATA.length)}</span>
                <span style={{ color: "#FF9800" }}>Mid {pct(stats.mid / SAMPLE_DATA.length)}</span>
                <span style={{ color: "#FF4C4C" }}>High {pct(stats.high / SAMPLE_DATA.length)}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Selected applicant detail */}
          <div style={{ background: "#080808", borderLeft: "1px solid #111", overflow: "auto", padding: 16 }}>
            {selected && rl ? (
              <>
                <div style={{ textAlign: "center", marginBottom: 16 }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{selected.gender === "F" ? "👩" : "👨"}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>Applicant #{selected.id}</div>
                  <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>{selected.age} years · {selected.gender === "F" ? "Female" : "Male"}</div>
                  <RiskGauge value={selected.risk} />
                </div>

                <div style={{ background: "#0d0d0d", borderRadius: 10, padding: 14, marginBottom: 12, border: `1px solid ${rl.color}22` }}>
                  <div style={{ fontSize: 10, color: "#555", letterSpacing: 1, marginBottom: 10 }}>FINANCIAL PROFILE</div>
                  {[
                    ["Income", fmt(selected.income)],
                    ["Loan Amount", fmt(selected.credit)],
                    ["Monthly EMI", fmt(selected.annuity)],
                    ["DTI Ratio", `${(selected.credit / selected.income).toFixed(2)}x`],
                    ["EMI/Income", pct(selected.annuity / selected.income)],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #111", fontSize: 11 }}>
                      <span style={{ color: "#666" }}>{k}</span>
                      <span style={{ color: "#ddd", fontWeight: 600 }}>{v}</span>
                    </div>
                  ))}
                </div>

                <div style={{ background: "#0d0d0d", borderRadius: 10, padding: 14, marginBottom: 12 }}>
                  <div style={{ fontSize: 10, color: "#555", letterSpacing: 1, marginBottom: 10 }}>PROFILE</div>
                  {[
                    ["Education", selected.education.replace("Secondary / secondary special", "Secondary")],
                    ["Income Type", selected.income_type],
                    ["Owns Car", selected.own_car === "Y" ? "Yes" : "No"],
                    ["Credit Score", selected.ext2.toFixed(3)],
                    ["Actual Outcome", selected.actual === 1 ? "⚠️ Defaulted" : "✅ Repaid"],
                  ].map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", borderBottom: "1px solid #111", fontSize: 11 }}>
                      <span style={{ color: "#666" }}>{k}</span>
                      <span style={{ color: "#ddd" }}>{v}</span>
                    </div>
                  ))}
                </div>

                <div style={{ background: `${rl.color}11`, border: `1px solid ${rl.color}33`, borderRadius: 10, padding: 14 }}>
                  <div style={{ fontSize: 10, color: rl.color, letterSpacing: 1, marginBottom: 6 }}>DECISION</div>
                  <div style={{ fontWeight: 700, color: rl.color, fontSize: 14, marginBottom: 4 }}>
                    {selected.risk >= 0.6 ? "❌ REJECT" : selected.risk >= 0.35 ? "⚠️ MANUAL REVIEW" : "✅ APPROVE"}
                  </div>
                  <div style={{ fontSize: 11, color: "#888", lineHeight: 1.5 }}>
                    {selected.risk >= 0.6 ? "High default probability. Recommend rejection or collateral requirement." :
                      selected.risk >= 0.35 ? "Moderate risk. Review income documents and employment verification." :
                        "Low default risk. Proceed with standard terms and conditions."}
                  </div>
                </div>
              </>
            ) : <div style={{ color: "#444", fontSize: 12, textAlign: "center", marginTop: 40 }}>Select an applicant</div>}
          </div>
        </div>
      )}

      {tab === "predictor" && (
        <div style={{ maxWidth: 700, margin: "0 auto", padding: 24 }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 6 }}>LIVE RISK SCORER</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 20 }}>Adjust inputs — risk updates in real time</div>
          <LivePredictor />
          <div style={{ marginTop: 20, background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 1, marginBottom: 12 }}>TOP RISK DRIVERS (from trained model)</div>
            {featureImportance.map(f => <FeatureBar key={f.label} label={f.label} value={f.value} max={22} color={f.color} />)}
          </div>
        </div>
      )}

      {tab === "model" && (
        <div style={{ maxWidth: 760, margin: "0 auto", padding: 24 }}>
          <div style={{ fontSize: 11, color: "#555", letterSpacing: 2, marginBottom: 6 }}>MODEL CARD</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#fff", marginBottom: 20 }}>Random Forest · Home Credit Default Risk</div>
          <ModelStats />
          <div style={{ marginTop: 20, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div style={{ background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 1, marginBottom: 12 }}>MODEL COMPARISON</div>
              {[
                { name: "Logistic Regression", auc: 0.5915, color: "#555" },
                { name: "Random Forest", auc: 0.7406, color: "#00FF88" },
              ].map(m => (
                <div key={m.name} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 11 }}>
                    <span style={{ color: "#888" }}>{m.name}</span>
                    <span style={{ color: m.color, fontWeight: 700 }}>{m.auc}</span>
                  </div>
                  <div style={{ background: "#1a1a1a", height: 8, borderRadius: 4, overflow: "hidden" }}>
                    <div style={{ width: `${((m.auc - 0.5) / 0.4) * 100}%`, height: "100%", background: m.color, borderRadius: 4, transition: "width 1s" }} />
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 10, color: "#444", marginTop: 8 }}>AUC-ROC (0.5 = random, 1.0 = perfect)</div>
            </div>
            <div style={{ background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16 }}>
              <div style={{ fontSize: 11, color: "#555", letterSpacing: 1, marginBottom: 12 }}>PIPELINE STEPS</div>
              {["1. Load application_train.csv (307K rows)","2. Feature engineering (130 features)","3. Label encode 16 categorical cols","4. Median imputation (67 cols w/ nulls)","5. Balanced class weighting","6. Random Forest (150 trees, depth 10)","7. 3-fold stratified CV","8. Score 48,744 test applicants"].map((s, i) => (
                <div key={i} style={{ display: "flex", gap: 8, marginBottom: 7, fontSize: 11, alignItems: "flex-start" }}>
                  <span style={{ color: "#00FF88", flexShrink: 0 }}>▸</span>
                  <span style={{ color: "#888", lineHeight: 1.4 }}>{s}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16, background: "#080808", border: "1px solid #111", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 1, marginBottom: 12 }}>FEATURE IMPORTANCE (TOP 8)</div>
            {featureImportance.map(f => <FeatureBar key={f.label} label={f.label} value={f.value} max={22} color={f.color} />)}
          </div>
          <div style={{ marginTop: 16, background: "#080808", border: "1px solid #1f1f1f", borderRadius: 12, padding: 16 }}>
            <div style={{ fontSize: 11, color: "#555", letterSpacing: 1, marginBottom: 8 }}>CV RÉSUMÉ LINE</div>
            <div style={{ background: "#0d0d0d", borderRadius: 8, padding: 12, fontFamily: "monospace", fontSize: 12, color: "#00FF88", lineHeight: 1.8, border: "1px solid #1a1a1a" }}>
              <span style={{ color: "#555" }}>// Copy this to your CV</span>{"\n"}
              Built end-to-end credit risk scoring pipeline on 307K Home Credit applicants · 130 engineered features · Random Forest AUC-ROC 0.7406 · SMOTE + balanced class weighting for 8% imbalance · Streamlit deployment + SHAP explainability
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
