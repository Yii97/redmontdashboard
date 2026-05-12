import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, ScatterChart, Scatter, ZAxis, LineChart, Line } from "recharts";

// ─── THEME ───────────────────────────────────────────────
const C = {
  primary: "#00796B", primaryDark: "#00574B", primaryLight: "#E0F2F1",
  dark: "#0F1923", sidebar: "#132030",
  bg: "#F0F4F8", card: "#FFFFFF",
  text: "#1A2332", muted: "#64748B", border: "#E2E8F0",
  green: "#10B981", greenBg: "#ECFDF5", greenText: "#065F46",
  amber: "#F59E0B", amberBg: "#FFFBEB", amberText: "#92400E",
  red: "#EF4444", redBg: "#FEF2F2", redText: "#991B1B",
  blue: "#3B82F6", blueBg: "#EFF6FF",
  chart: ["#00796B","#3B82F6","#F59E0B","#EF4444","#8B5CF6","#EC4899","#06B6D4"],
};

// ─── MOCK DATA ────────────────────────────────────────────
const TODAY = new Date("2026-05-11");

const PROJECTS = [
  { id:"P-2026-001", name:"Pilbara Iron Ore – Finance Review", client:"Fortescue Minerals", pm:"Sarah Chen", status:"Active", type:"Advisory", start:"2026-01-15", estEnd:"2026-06-30", actualEnd:null,
    budRev:185000, scRev:22000, actRev:128000, budCost:112000, scCost:14000, actCost:89000, budMargin:39.5,
    budHrs:820, scHrs:95, actHrs:612, pctComplete:62, risk:"Amber", issue:"Awaiting ops data from client site team", escalation:true },
  { id:"P-2026-002", name:"Cooper Basin Gas – Ops Reporting", client:"Santos Energy", pm:"Mark Thompson", status:"Active", type:"Implementation", start:"2026-02-01", estEnd:"2026-05-15", actualEnd:null,
    budRev:142000, scRev:0, actRev:118000, budCost:88000, scCost:0, actCost:82000, budMargin:38.0,
    budHrs:640, scHrs:0, actHrs:580, pctComplete:78, risk:"Red", issue:"UAT delayed; client IT access not provisioned", escalation:true },
  { id:"P-2026-003", name:"Bowen Basin Coal – Cost Audit", client:"BHP Mitsubishi", pm:"Sarah Chen", status:"Active", type:"Review", start:"2026-03-10", estEnd:"2026-07-31", actualEnd:null,
    budRev:96000, scRev:0, actRev:32000, budCost:58000, scCost:0, actCost:22000, budMargin:39.6,
    budHrs:420, scHrs:0, actHrs:148, pctComplete:30, risk:"Green", issue:"", escalation:false },
  { id:"P-2026-004", name:"Darwin LNG – Regulatory Compliance", client:"Santos Offshore", pm:"Lisa Wang", status:"Active", type:"Advisory", start:"2026-03-01", estEnd:"2026-08-31", actualEnd:null,
    budRev:220000, scRev:45000, actRev:95000, budCost:138000, scCost:28000, actCost:71000, budMargin:37.3,
    budHrs:980, scHrs:180, actHrs:410, pctComplete:35, risk:"Green", issue:"", escalation:false },
  { id:"P-2026-005", name:"Perth Basin – ERP Data Migration", client:"Woodside Energy", pm:"Mark Thompson", status:"Active", type:"Implementation", start:"2026-04-01", estEnd:"2026-09-30", actualEnd:null,
    budRev:165000, scRev:0, actRev:28000, budCost:98000, scCost:0, actCost:19000, budMargin:40.6,
    budHrs:720, scHrs:0, actHrs:142, pctComplete:18, risk:"Amber", issue:"Data quality issues discovered in source ERP", escalation:false },
  { id:"P-2025-018", name:"Gladstone LNG – Finance Process Redesign", client:"GLNG Operations", pm:"Mark Thompson", status:"Completed", type:"Advisory", start:"2025-08-01", estEnd:"2025-12-15", actualEnd:"2026-01-10",
    budRev:210000, scRev:35000, actRev:248000, budCost:130000, scCost:20000, actCost:158000, budMargin:36.2,
    budHrs:960, scHrs:140, actHrs:1085, pctComplete:100, risk:"Green", issue:"", escalation:false },
  { id:"P-2025-015", name:"Newcastle Port – Billing Migration", client:"Port of Newcastle", pm:"Sarah Chen", status:"Completed", type:"Implementation", start:"2025-06-01", estEnd:"2025-11-30", actualEnd:"2025-11-22",
    budRev:175000, scRev:0, actRev:175000, budCost:105000, scCost:0, actCost:98000, budMargin:40.0,
    budHrs:780, scHrs:0, actHrs:742, pctComplete:100, risk:"Green", issue:"", escalation:false },
];

const RESOURCES = [
  { name:"Sarah Chen", type:"Employee", proj:"P-2026-001", planned:280, actual:215, submitted:215, approved:215, available:320, chargeRate:250, costRate:130 },
  { name:"David Lam", type:"Employee", proj:"P-2026-001", planned:320, actual:238, submitted:238, approved:238, available:320, chargeRate:200, costRate:105 },
  { name:"Priya Nair", type:"Consultant", proj:"P-2026-001", planned:220, actual:159, submitted:159, approved:145, available:240, chargeRate:160, costRate:85 },
  { name:"Mark Thompson", type:"Employee", proj:"P-2026-002", planned:200, actual:195, submitted:195, approved:195, available:220, chargeRate:250, costRate:130 },
  { name:"Lisa Wang", type:"Employee", proj:"P-2026-002", planned:260, actual:240, submitted:248, approved:240, available:280, chargeRate:200, costRate:105 },
  { name:"Tom O'Brien", type:"Contractor", proj:"P-2026-002", planned:180, actual:145, submitted:145, approved:145, available:200, chargeRate:175, costRate:110 },
  { name:"Sarah Chen", type:"Employee", proj:"P-2026-003", planned:120, actual:42, submitted:42, approved:42, available:120, chargeRate:250, costRate:130 },
  { name:"James Kelly", type:"Employee", proj:"P-2026-003", planned:180, actual:65, submitted:65, approved:65, available:200, chargeRate:195, costRate:100 },
  { name:"Lisa Wang", type:"Employee", proj:"P-2026-004", planned:340, actual:185, submitted:185, approved:185, available:360, chargeRate:200, costRate:105 },
  { name:"Amy Zhao", type:"Consultant", proj:"P-2026-004", planned:280, actual:140, submitted:150, approved:140, available:300, chargeRate:160, costRate:85 },
  { name:"Mark Thompson", type:"Employee", proj:"P-2026-005", planned:220, actual:48, submitted:48, approved:48, available:240, chargeRate:250, costRate:130 },
  { name:"James Kelly", type:"Employee", proj:"P-2026-005", planned:280, actual:58, submitted:60, approved:58, available:300, chargeRate:195, costRate:100 },
];

const INVOICES = [
  { id:"INV-001", proj:"P-2026-001", date:"2026-02-28", receivedDate:"2026-03-05", due:"2026-03-31", amount:42000, paid:42000, status:"Paid", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-002", proj:"P-2026-001", date:"2026-03-31", receivedDate:"2026-04-04", due:"2026-04-30", amount:45000, paid:45000, status:"Paid", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-003", proj:"P-2026-001", date:"2026-04-30", receivedDate:"2026-05-03", due:"2026-05-31", amount:41000, paid:0, status:"Sent", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-004", proj:"P-2026-002", date:"2026-02-28", receivedDate:"2026-03-06", due:"2026-03-31", amount:48000, paid:48000, status:"Paid", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-005", proj:"P-2026-002", date:"2026-03-31", receivedDate:"2026-04-03", due:"2026-04-30", amount:42000, paid:42000, status:"Paid", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-006", proj:"P-2026-002", date:"2026-04-30", receivedDate:"2026-05-02", due:"2026-05-15", amount:28000, paid:0, status:"Overdue", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-007", proj:"P-2026-003", date:"2026-04-30", receivedDate:"2026-05-04", due:"2026-05-31", amount:32000, paid:0, status:"Sent", pmApproval:"Approved", finApproval:"Approved" },
  { id:"INV-008", proj:"P-2026-004", date:"2026-04-30", receivedDate:null,         due:"2026-05-31", amount:55000, paid:0, status:"Draft", pmApproval:"Pending", finApproval:"Pending" },
  { id:"INV-009", proj:"P-2026-005", date:"2026-04-30", receivedDate:"2026-05-05", due:"2026-05-31", amount:28000, paid:0, status:"Approved", pmApproval:"Approved", finApproval:"Approved" },
];

const SCOPE_CHANGES = [
  { id:"SC-001", proj:"P-2026-001", desc:"Environmental compliance module added", value:22000, hrs:95, status:"Approved", approvalDate:"2026-02-20", workStarted:true },
  { id:"SC-002", proj:"P-2026-002", desc:"Additional training sessions for client team", value:8500, hrs:32, status:"Pending", approvalDate:null, workStarted:false },
  { id:"SC-003", proj:"P-2026-004", desc:"Regulatory gap analysis — extended scope", value:28000, hrs:110, status:"Approved", approvalDate:"2026-03-15", workStarted:true },
  { id:"SC-004", proj:"P-2026-004", desc:"Executive reporting pack add-on", value:17000, hrs:70, status:"Pending", approvalDate:null, workStarted:true },
  { id:"SC-005", proj:"P-2025-018", desc:"Tax reporting module extension", value:35000, hrs:140, status:"Approved", approvalDate:"2025-10-01", workStarted:true },
];

const DELIVERABLES = [
  { id:"D-001", proj:"P-2026-001", name:"Phase 2 Report", due:"2026-04-30", completed:"2026-04-28", status:"Completed", delay:0, owner:"Sarah Chen" },
  { id:"D-002", proj:"P-2026-001", name:"Stakeholder Workshop", due:"2026-05-15", completed:null, status:"In Progress", delay:0, owner:"Sarah Chen" },
  { id:"D-003", proj:"P-2026-002", name:"UAT Sign-off", due:"2026-05-06", completed:null, status:"Delayed", delay:5, owner:"Mark Thompson" },
  { id:"D-004", proj:"P-2026-002", name:"Go-live Preparation", due:"2026-05-13", completed:null, status:"Delayed", delay:3, owner:"Mark Thompson" },
  { id:"D-005", proj:"P-2026-003", name:"Site Data Collection", due:"2026-05-20", completed:null, status:"In Progress", delay:0, owner:"James Kelly" },
  { id:"D-006", proj:"P-2026-004", name:"Regulatory Gap Analysis", due:"2026-05-30", completed:null, status:"In Progress", delay:0, owner:"Lisa Wang" },
  { id:"D-007", proj:"P-2026-005", name:"Data Discovery Report", due:"2026-05-08", completed:null, status:"Delayed", delay:3, owner:"Mark Thompson" },
];

// ─── COMPUTED ─────────────────────────────────────────────
const enrich = p => {
  const totBudRev = p.budRev + p.scRev;
  const totBudCost = p.budCost + p.scCost;
  const totBudHrs = p.budHrs + p.scHrs;
  const margin = p.actRev > 0 ? ((p.actRev - p.actCost) / p.actRev) * 100 : 0;
  const hrsBurn = totBudHrs > 0 ? (p.actHrs / totBudHrs) * 100 : 0;
  const hrsGap = hrsBurn - p.pctComplete;
  const costVar = p.actCost - totBudCost;
  const revVar = p.actRev - totBudRev;
  const schedDays = p.actualEnd ? Math.round((new Date(p.actualEnd) - new Date(p.estEnd)) / 86400000) : null;
  return { ...p, totBudRev, totBudCost, totBudHrs, margin, hrsBurn, hrsGap, costVar, revVar, schedDays };
};
const EP = PROJECTS.map(enrich);
const active = EP.filter(p => p.status === "Active");
const closed = EP.filter(p => p.status === "Completed");

const rag = color => color === "Green" ? "green" : color === "Amber" ? "amber" : "red";

// ─── FORMAT ───────────────────────────────────────────────
const $k = n => n == null ? "—" : `$${(n/1000).toFixed(0)}k`;
const $f = n => n == null ? "—" : `$${n.toLocaleString()}`;
const pct = n => n == null ? "—" : `${n.toFixed(1)}%`;
const num = n => n == null ? "—" : n.toLocaleString();
const daysOut = due => Math.round((TODAY - new Date(due)) / 86400000);

// ─── SHARED UI ────────────────────────────────────────────
const RAG = ({ v, label }) => {
  const col = v === "green" ? {bg:C.greenBg,text:C.greenText,dot:C.green} : v === "amber" ? {bg:C.amberBg,text:C.amberText,dot:C.amber} : {bg:C.redBg,text:C.redText,dot:C.red};
  return <span style={{ display:"inline-flex", alignItems:"center", gap:5, padding:"2px 9px", borderRadius:4, fontSize:10, fontWeight:700, letterSpacing:0.4, background:col.bg, color:col.text }}>
    <span style={{ width:6, height:6, borderRadius:"50%", background:col.dot, display:"inline-block" }} />
    {label || v.charAt(0).toUpperCase()+v.slice(1)}
  </span>;
};

const KPI = ({ label, value, sub, accent, icon, wide }) => (
  <div style={{ background:C.card, borderRadius:10, padding:"16px 20px", border:`1px solid ${C.border}`, borderTop:`3px solid ${accent||C.primary}`, flex:`1 1 ${wide?"180px":"130px"}`, minWidth:wide?180:130 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"start" }}>
      <div style={{ fontSize:10, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.8, lineHeight:1.3 }}>{label}</div>
      {icon && <span style={{ fontSize:16 }}>{icon}</span>}
    </div>
    <div style={{ fontSize:24, fontWeight:800, color:C.text, marginTop:6, fontFamily:"'IBM Plex Sans', sans-serif" }}>{value}</div>
    {sub && <div style={{ fontSize:10, color:C.muted, marginTop:3 }}>{sub}</div>}
  </div>
);

const Tbl = ({ cols, rows, onRow, compact }) => (
  <div style={{ overflowX:"auto", borderRadius:8, border:`1px solid ${C.border}` }}>
    <table style={{ width:"100%", borderCollapse:"collapse", fontSize:compact?11:12 }}>
      <thead><tr style={{ background:"#F8FAFC" }}>
        {cols.map((c,i) => <th key={i} style={{ padding:compact?"7px 10px":"9px 12px", textAlign:c.align||"left", color:C.muted, fontWeight:700, fontSize:10, textTransform:"uppercase", letterSpacing:0.5, borderBottom:`2px solid ${C.border}`, whiteSpace:"nowrap" }}>{c.h}</th>)}
      </tr></thead>
      <tbody>
        {rows.map((r,ri) => <tr key={ri} onClick={()=>onRow?.(r)} style={{ cursor:onRow?"pointer":"default", borderBottom:`1px solid #F1F5F9` }}
          onMouseEnter={e=>{ if(onRow) e.currentTarget.style.background="#F8FAFC"; }}
          onMouseLeave={e=>{ e.currentTarget.style.background=""; }}>
          {cols.map((c,ci) => <td key={ci} style={{ padding:compact?"7px 10px":"9px 12px", textAlign:c.align||"left", color:C.text, verticalAlign:"top", maxWidth:c.mw||"none", whiteSpace:c.nw?"nowrap":"normal" }}>
            {c.r ? c.r(r) : r[c.k]}
          </td>)}
        </tr>)}
      </tbody>
    </table>
  </div>
);

const Sec = ({ children, mt }) => <div style={{ fontSize:11, fontWeight:800, color:C.primary, textTransform:"uppercase", letterSpacing:1.2, marginTop:mt||24, marginBottom:12, display:"flex", alignItems:"center", gap:8 }}>
  <div style={{ flex:1, height:2, background:`linear-gradient(90deg, ${C.primary}33, transparent)` }} />
  {children}
  <div style={{ flex:4, height:2, background:`linear-gradient(90deg, transparent, ${C.primary}11)` }} />
</div>;

const Bar2 = ({ pct: p, color }) => <div style={{ display:"flex", alignItems:"center", gap:6, minWidth:90 }}>
  <div style={{ flex:1, height:5, background:"#E2E8F0", borderRadius:3, overflow:"hidden" }}>
    <div style={{ height:"100%", width:`${Math.min(p,100)}%`, background:p>100?C.red:p>80?C.amber:color||C.primary, borderRadius:3, transition:"width 0.3s" }} />
  </div>
  <span style={{ fontSize:11, fontWeight:600, color:C.text, minWidth:36 }}>{p.toFixed(0)}%</span>
</div>;

// ─── DATE HELPERS ─────────────────────────────────────────
const getDateRange = (gran, base = TODAY) => {
  const d = new Date(base);
  if (gran === "Week") {
    const day = d.getDay(); // 0=Sun, 1=Mon ...
    const mon = new Date(d); mon.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
    const sun = new Date(mon); sun.setDate(mon.getDate() + 6);
    return { startDate: mon.toISOString().slice(0,10), endDate: sun.toISOString().slice(0,10) };
  }
  if (gran === "Month") {
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end   = new Date(d.getFullYear(), d.getMonth()+1, 0);
    return { startDate: start.toISOString().slice(0,10), endDate: end.toISOString().slice(0,10) };
  }
  if (gran === "Quarter") {
    const q = Math.floor(d.getMonth() / 3);
    const start = new Date(d.getFullYear(), q*3, 1);
    const end   = new Date(d.getFullYear(), q*3+3, 0);
    return { startDate: start.toISOString().slice(0,10), endDate: end.toISOString().slice(0,10) };
  }
  // Year
  return { startDate: `${d.getFullYear()}-01-01`, endDate: `${d.getFullYear()}-12-31` };
};

const LabeledFilter = ({ label, children }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:3 }}>
    <span style={{ fontSize:9, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:0.7 }}>{label}</span>
    {children}
  </div>
);

const FilterBar = ({ filters, setFilters }) => {
  const statusOpts = ["All","Active","On Hold","Completed","Closed"];
  const riskOpts   = ["All","Green","Amber","Red"];
  const invOpts    = ["All","Not Issued","Draft","Approved","Sent","Paid","Overdue"];
  const granOpts   = ["Week","Month","Quarter","Year"];
  const pmOpts     = ["All","Sarah Chen","Mark Thompson","Lisa Wang"];

  const selectStyle = { padding:"5px 10px", fontSize:11, border:`1px solid ${C.border}`, borderRadius:5, fontFamily:"inherit", color:C.text, background:"#fff", cursor:"pointer" };

  const handleGran = g => {
    const range = getDateRange(g);
    setFilters(f => ({ ...f, gran:g, ...range }));
  };

  return <div style={{ background:C.card, borderBottom:`1px solid ${C.border}`, padding:"10px 24px" }}>
    <div style={{ display:"flex", alignItems:"flex-end", gap:14, flexWrap:"wrap" }}>

      <LabeledFilter label="View by">
        <div style={{ display:"flex", borderRadius:5, overflow:"hidden", border:`1px solid ${C.border}` }}>
          {granOpts.map((g,i) => (
            <button key={g} onClick={() => handleGran(g)}
              style={{ padding:"5px 12px", fontSize:11, fontWeight:filters.gran===g?700:400,
                background:filters.gran===g?C.primary:"#FAFAFA",
                color:filters.gran===g?"#fff":C.muted, border:"none",
                borderRight:i<granOpts.length-1?`1px solid ${C.border}`:"none",
                cursor:"pointer", fontFamily:"inherit" }}>{g}</button>
          ))}
        </div>
      </LabeledFilter>

      <LabeledFilter label="Start Date">
        <input type="date" value={filters.startDate}
          onChange={e => setFilters(f => ({ ...f, startDate:e.target.value }))}
          style={{ ...selectStyle, padding:"4px 8px" }} />
      </LabeledFilter>

      <LabeledFilter label="End Date">
        <input type="date" value={filters.endDate}
          onChange={e => setFilters(f => ({ ...f, endDate:e.target.value }))}
          style={{ ...selectStyle, padding:"4px 8px" }} />
      </LabeledFilter>

      <div style={{ width:1, height:36, background:C.border, alignSelf:"flex-end" }} />

      <LabeledFilter label="Project Status">
        <select value={filters.status} onChange={e => setFilters(f=>({...f,status:e.target.value}))} style={selectStyle}>
          {statusOpts.map(o=><option key={o}>{o}</option>)}
        </select>
      </LabeledFilter>

      <LabeledFilter label="Risk Status">
        <select value={filters.risk} onChange={e => setFilters(f=>({...f,risk:e.target.value}))} style={selectStyle}>
          {riskOpts.map(o=><option key={o}>{o}</option>)}
        </select>
      </LabeledFilter>

      <LabeledFilter label="Invoice Status">
        <select value={filters.invoice} onChange={e => setFilters(f=>({...f,invoice:e.target.value}))} style={selectStyle}>
          {invOpts.map(o=><option key={o}>{o}</option>)}
        </select>
      </LabeledFilter>

      <LabeledFilter label="PM Name">
        <select value={filters.pm} onChange={e => setFilters(f=>({...f,pm:e.target.value}))} style={selectStyle}>
          {pmOpts.map(o=><option key={o}>{o}</option>)}
        </select>
      </LabeledFilter>

      <button
        onClick={() => { const range = getDateRange("Month"); setFilters({ gran:"Month", ...range, status:"All", risk:"All", invoice:"All", pm:"All" }); }}
        style={{ padding:"5px 12px", fontSize:11, background:"#F1F5F9", border:`1px solid ${C.border}`, borderRadius:5, cursor:"pointer", fontFamily:"inherit", color:C.muted, alignSelf:"flex-end" }}>
        Reset
      </button>
    </div>
  </div>;
};

// ─── PAGE 1: PORTFOLIO OVERVIEW ───────────────────────────
const Page1 = ({ filters }) => {
  const proj = useMemo(() => {
    let p = EP.filter(x => x.status !== "Completed" && x.status !== "Closed"); // live projects by default
    if (filters.status !== "All") p = EP.filter(x => x.status === filters.status);
    if (filters.risk !== "All") p = p.filter(x => x.risk === filters.risk);
    if (filters.pm !== "All") p = p.filter(x => x.pm === filters.pm);
    return p;
  }, [filters]);

  const totBudRev = proj.reduce((s,p)=>s+p.totBudRev,0);
  const totActRev = proj.reduce((s,p)=>s+p.actRev,0);
  const totCost = proj.reduce((s,p)=>s+p.actCost,0);
  const totMargin = totActRev > 0 ? ((totActRev-totCost)/totActRev)*100 : 0;
  const totBudHrs = proj.reduce((s,p)=>s+p.totBudHrs,0);
  const totActHrs = proj.reduce((s,p)=>s+p.actHrs,0);
  const hrsBurn = totBudHrs > 0 ? (totActHrs/totBudHrs)*100 : 0;
  const atRisk = proj.filter(p=>p.risk==="Red"||p.risk==="Amber").length;
  const outstanding = INVOICES.filter(i=>i.status!=="Paid").reduce((s,i)=>s+i.amount-i.paid,0);

  const ragDist = [
    { name:"Green", value:proj.filter(p=>p.risk==="Green").length, color:C.green },
    { name:"Amber", value:proj.filter(p=>p.risk==="Amber").length, color:C.amber },
    { name:"Red", value:proj.filter(p=>p.risk==="Red").length, color:C.red },
  ];

  const revCostData = proj.map(p=>({ name:p.id.replace("P-2026-","P-"), budRev:p.totBudRev/1000, actRev:p.actRev/1000, cost:p.actCost/1000 }));
  const scatterData = proj.map(p=>({ x:p.hrsBurn, y:p.pctComplete, z:p.totBudRev/1000, name:p.id }));

  const invStatusColor = { Paid:C.green, Sent:C.blue, Draft:C.muted, Approved:C.primary, Overdue:C.red, "Not Issued":"#94A3B8" };

  return <div>
    {/* KPI Cards */}
    <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20 }}>
      <KPI label="Live Projects" value={proj.length} icon="📁" />
      <KPI label="Budgeted Revenue" value={$k(totBudRev)} sub="Incl. scope changes" accent={C.blue} />
      <KPI label="Actual Revenue" value={$k(totActRev)} sub={pct(totActRev/totBudRev*100)+" of budget"} accent={C.primary} />
      <KPI label="Total Cost" value={$k(totCost)} accent="#6366F1" />
      <KPI label="Gross Margin" value={pct(totMargin)} sub={totMargin>=35?"Above target":"Below target"} accent={totMargin>=35?C.green:C.amber} />
      <KPI label="Budgeted Hours" value={num(totBudHrs)} accent="#06B6D4" />
      <KPI label="Actual Hours" value={num(totActHrs)} sub={`Burn: ${pct(hrsBurn)}`} accent={hrsBurn>100?C.red:C.primary} />
      <KPI label="Projects at Risk" value={atRisk} sub={`${proj.filter(p=>p.risk==="Red").length} Red · ${proj.filter(p=>p.risk==="Amber").length} Amber`} accent={atRisk>0?C.red:C.green} icon={atRisk>0?"⚠️":""} />
      <KPI label="Outstanding Payments" value={$k(outstanding)} sub="Invoiced not paid" accent={outstanding>50000?C.red:C.amber} />
    </div>

    {/* Charts row */}
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, marginBottom:20 }}>
      {/* RAG Donut */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Risk Distribution</div>
        <ResponsiveContainer width="100%" height={160}>
          <PieChart>
            <Pie data={ragDist} dataKey="value" cx="40%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3}>
              {ragDist.map((e,i)=><Cell key={i} fill={e.color} />)}
            </Pie>
            <Tooltip formatter={(v,n)=>[v+" projects",n]} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize:11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Revenue vs Cost */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Revenue vs Cost ($k)</div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={revCostData} barSize={10}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="name" tick={{ fontSize:9 }} />
            <YAxis tick={{ fontSize:9 }} />
            <Tooltip formatter={v=>`$${v}k`} />
            <Legend iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Bar dataKey="budRev" name="Budget Rev" fill={C.primary} opacity={0.4} />
            <Bar dataKey="actRev" name="Actual Rev" fill={C.primary} />
            <Bar dataKey="cost" name="Cost" fill={C.red} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Scatter: Hours Burn vs % Complete */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:2 }}>Hours Burn vs % Complete</div>
        <div style={{ fontSize:10, color:C.muted, marginBottom:8 }}>Dots above diagonal = burning hours fast</div>
        <ResponsiveContainer width="100%" height={152}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis type="number" dataKey="x" name="Hours Burn %" domain={[0,120]} tick={{ fontSize:9 }} label={{ value:"Burn%", position:"insideBottom", offset:-2, fontSize:9 }} />
            <YAxis type="number" dataKey="y" name="% Complete" domain={[0,100]} tick={{ fontSize:9 }} label={{ value:"%Done", angle:-90, position:"insideLeft", fontSize:9 }} />
            <ZAxis type="number" dataKey="z" range={[60,200]} />
            <Tooltip cursor={{ strokeDasharray:"3 3" }} content={({ payload }) => payload?.length ? <div style={{ background:"#fff", border:`1px solid ${C.border}`, borderRadius:6, padding:"6px 10px", fontSize:11 }}>{payload[0]?.payload?.name}<br/>Burn: {payload[0]?.payload?.x?.toFixed(0)}% · Done: {payload[0]?.payload?.y}%</div> : null} />
            <Scatter data={scatterData} fill={C.primary} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* Main Table */}
    <Sec>Live Project Summary</Sec>
    <Tbl
      cols={[
        { h:"Project ID", r:r=><div><div style={{ fontWeight:700, color:C.primary, fontSize:11 }}>{r.id}</div><div style={{ fontSize:10, color:C.muted }}>{r.name.slice(0,30)}{r.name.length>30?"…":""}</div></div>, mw:200 },
        { h:"Client", k:"client", nw:true },
        { h:"PM", k:"pm", nw:true },
        { h:"Bud Rev", r:r=>$k(r.totBudRev), align:"right", nw:true },
        { h:"Act Rev", r:r=>$k(r.actRev), align:"right", nw:true },
        { h:"Cost", r:r=>$k(r.actCost), align:"right", nw:true },
        { h:"Margin", r:r=><RAG v={r.margin>=r.budMargin?"green":r.margin>=r.budMargin-5?"amber":"red"} label={pct(r.margin)} />, align:"center" },
        { h:"Hrs Bud/Act", r:r=><span style={{ fontSize:11 }}>{num(r.totBudHrs)}/{num(r.actHrs)}</span>, align:"right", nw:true },
        { h:"Burn%", r:r=><Bar2 pct={r.hrsBurn} />, align:"center" },
        { h:"Progress", r:r=><Bar2 pct={r.pctComplete} color={C.blue} />, align:"center" },
        { h:"Risk", r:r=><RAG v={rag(r.risk)} />, align:"center" },
        { h:"Inv Status", r:r=>{
          const inv = INVOICES.filter(i=>i.proj===r.id).at(-1);
          const s = inv?.status||"Not Issued";
          return <span style={{ fontSize:10, fontWeight:700, color:invStatusColor[s]||C.muted }}>{s}</span>;
        }, align:"center" },
        { h:"Esc", r:r=>r.escalation?<span style={{ color:C.red, fontWeight:700, fontSize:12 }}>⚠</span>:"—", align:"center" },
      ]}
      rows={proj}
    />
  </div>;
};

// ─── PAGE 2: PROJECT DETAIL ───────────────────────────────
const Page2 = ({ filters }) => {
  const [pid, setPid] = useState("P-2026-001");
  const p = EP.find(x=>x.id===pid);
  if (!p) return null;

  const projInvoices = INVOICES.filter(i=>i.proj===pid);
  const projScope = SCOPE_CHANGES.filter(s=>s.proj===pid);
  const projDels = DELIVERABLES.filter(d=>d.proj===pid);

  const healthRag = p.hrsBurn - p.pctComplete > 20 ? "red" : p.hrsBurn - p.pctComplete > 10 ? "amber" : "green";
  const marginRag = p.margin >= p.budMargin ? "green" : p.margin >= p.budMargin-5 ? "amber" : "red";

  const barData = [
    { name:"Revenue", Budget:p.budRev/1000, "Scope Change":p.scRev/1000, Actual:p.actRev/1000 },
    { name:"Cost", Budget:p.budCost/1000, "Scope Change":p.scCost/1000, Actual:p.actCost/1000 },
  ];
  const hrsBar = [{ name:"Hours", Budgeted:p.budHrs, "Scope Change":p.scHrs, Actual:p.actHrs }];

  return <div>
    {/* Project selector */}
    <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
      <label style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase" }}>Project</label>
      <select value={pid} onChange={e=>setPid(e.target.value)} style={{ padding:"7px 12px", fontSize:12, border:`1px solid ${C.border}`, borderRadius:6, fontFamily:"inherit", color:C.text, background:"#fff", fontWeight:600 }}>
        {EP.map(p=><option key={p.id} value={p.id}>{p.id} — {p.name}</option>)}
      </select>
      <RAG v={rag(p.risk)} label={p.risk} />
      {p.escalation && <span style={{ fontSize:11, color:C.red, fontWeight:700 }}>⚠ Escalation Required</span>}
    </div>

    {/* Section 1: Project Info */}
    <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:20, marginBottom:16 }}>
      <div style={{ fontSize:13, fontWeight:800, color:C.text, marginBottom:4 }}>{p.id} — {p.name}</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginTop:12 }}>
        {[["Client",p.client],["PM",p.pm],["Status",p.status],["Type",p.type],["Start",p.start],["Est. Completion",p.estEnd],["Actual Completion",p.actualEnd||"—"],["Issue",p.issue||"None"]].map(([l,v])=>(
          <div key={l}><div style={{ fontSize:10, fontWeight:700, color:C.muted, textTransform:"uppercase" }}>{l}</div><div style={{ fontSize:12, color:C.text, marginTop:2 }}>{v}</div></div>
        ))}
      </div>
    </div>

    {/* Section 2 & 3: Commercial + Hours */}
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:16 }}>
      {/* Commercial */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:800, color:C.text, marginBottom:12 }}>Commercial Health</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
          {[
            ["Orig. Bud. Revenue",$f(p.budRev),C.primary],
            ["Scope Change Rev",$f(p.scRev),C.amber],
            ["Revised Budget",$f(p.totBudRev),C.primary],
            ["Actual Revenue",$f(p.actRev),C.primary],
            ["Total Cost",$f(p.actCost),C.red],
            ["Margin%",pct(p.margin),marginRag==="green"?C.green:marginRag==="amber"?C.amber:C.red],
          ].map(([l,v,a])=><div key={l} style={{ padding:"10px 12px", background:"#F8FAFC", borderRadius:7, borderLeft:`3px solid ${a}` }}>
            <div style={{ fontSize:9, fontWeight:700, color:C.muted, textTransform:"uppercase" }}>{l}</div>
            <div style={{ fontSize:16, fontWeight:700, color:C.text, marginTop:2 }}>{v}</div>
          </div>)}
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={barData} barSize={22}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="name" tick={{ fontSize:10 }} />
            <YAxis tick={{ fontSize:9 }} />
            <Tooltip formatter={v=>`$${v}k`} />
            <Bar dataKey="Budget" fill={C.primary} opacity={0.4} stackId="a" />
            <Bar dataKey="Scope Change" fill={C.amber} stackId="a" />
            <Bar dataKey="Actual" fill={C.blue} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Hours & Progress */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:800, color:C.text, marginBottom:12 }}>Hours & Progress</div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
          {[
            ["Budgeted Hours",num(p.totBudHrs),C.primary],
            ["Actual Hours",num(p.actHrs),C.blue],
            ["Hours Remaining",num(p.totBudHrs-p.actHrs),p.actHrs>p.totBudHrs?C.red:C.green],
            ["Hours Burn%",pct(p.hrsBurn),p.hrsBurn>100?C.red:p.hrsBurn>80?C.amber:C.green],
            ["% Complete",pct(p.pctComplete),C.blue],
            ["Hrs vs Progress Gap",`${(p.hrsBurn-p.pctComplete).toFixed(0)}pp`,healthRag==="green"?C.green:healthRag==="amber"?C.amber:C.red],
          ].map(([l,v,a])=><div key={l} style={{ padding:"10px 12px", background:"#F8FAFC", borderRadius:7, borderLeft:`3px solid ${a}` }}>
            <div style={{ fontSize:9, fontWeight:700, color:C.muted, textTransform:"uppercase" }}>{l}</div>
            <div style={{ fontSize:16, fontWeight:700, color:C.text, marginTop:2 }}>{v}</div>
          </div>)}
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={hrsBar} barSize={30}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="name" tick={{ fontSize:10 }} />
            <YAxis tick={{ fontSize:9 }} />
            <Tooltip />
            <Bar dataKey="Budgeted" fill={C.primary} opacity={0.4} />
            <Bar dataKey="Scope Change" fill={C.amber} />
            <Bar dataKey="Actual" fill={C.blue} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    {/* RAG summary */}
    <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16, marginBottom:16 }}>
      <div style={{ fontSize:12, fontWeight:800, color:C.text, marginBottom:12 }}>Project Health Status</div>
      <div style={{ display:"flex", gap:12 }}>
        {[
          ["Overall", rag(p.risk)],
          ["Hours vs Progress", healthRag],
          ["Margin", marginRag],
          ["Delivery", p.actualEnd&&p.actualEnd>p.estEnd?"red":p.pctComplete<50&&p.hrsBurn>60?"amber":"green"],
          ["Scope", projScope.some(s=>s.workStarted&&s.status==="Pending")?"red":projScope.some(s=>s.status==="Pending")?"amber":"green"],
        ].map(([l,r])=><div key={l} style={{ flex:1, textAlign:"center", padding:"12px 0", background:r==="green"?C.greenBg:r==="amber"?C.amberBg:C.redBg, borderRadius:8 }}>
          <div style={{ fontSize:20 }}>{r==="green"?"✅":r==="amber"?"⚠️":"🔴"}</div>
          <div style={{ fontSize:10, fontWeight:700, color:C.muted, marginTop:4 }}>{l}</div>
          <RAG v={r} />
        </div>)}
      </div>
    </div>

    {/* Scope & Deliverables */}
    {projScope.length > 0 && <>
      <Sec>Scope Changes</Sec>
      <Tbl compact cols={[
        { h:"ID",k:"id",nw:true },{ h:"Description",k:"desc" },
        { h:"Status",r:r=><RAG v={r.status==="Approved"?"green":r.status==="Pending"?"amber":"red"} label={r.status} />,align:"center" },
        { h:"Value",r:r=>$f(r.value),align:"right" },{ h:"Hours",r:r=>`+${r.hrs}`,align:"right" },
        { h:"Work Started",r:r=>r.workStarted?<span style={{ color:r.status==="Pending"?C.red:C.green, fontWeight:700 }}>Yes</span>:"No",align:"center" },
      ]} rows={projScope} />
    </>}
    <Sec>Deliverables</Sec>
    <Tbl compact cols={[
      { h:"Deliverable",k:"name" },{ h:"Due",k:"due",nw:true },{ h:"Completed",r:r=>r.completed||"—",nw:true },
      { h:"Status",r:r=><RAG v={r.status==="Completed"?"green":r.status==="Delayed"?"red":"amber"} label={r.status} />,align:"center" },
      { h:"Days Delayed",r:r=>r.delay>0?<span style={{ color:C.red, fontWeight:700 }}>+{r.delay}d</span>:"—",align:"center" },
      { h:"Owner",k:"owner",nw:true },
    ]} rows={projDels} />
  </div>;
};

// ─── PAGE 3: RESOURCE TRACKING ────────────────────────────
const Page3 = ({ filters }) => {
  const res = useMemo(()=>RESOURCES.map(r=>({
    ...r,
    unapproved: r.submitted - r.approved,
    hrsVar: r.actual - r.planned,
    hrsBurn: r.planned > 0 ? (r.actual/r.planned)*100 : 0,
    allocPct: r.available > 0 ? (r.planned/r.available)*100 : 0,
    labourCost: r.actual * r.costRate,
    billRev: r.approved * r.chargeRate,
    projName: EP.find(p=>p.id===r.proj)?.name||r.proj,
  })),[]);

  const byProj = useMemo(()=>EP.filter(p=>p.status==="Active").map(p=>({
    name:p.id, planned:RESOURCES.filter(r=>r.proj===p.id).reduce((s,r)=>s+r.planned,0),
    actual:RESOURCES.filter(r=>r.proj===p.id).reduce((s,r)=>s+r.actual,0),
  })),[]);

  const byPerson = useMemo(()=>{
    const names = [...new Set(RESOURCES.map(r=>r.name))];
    return names.map(n=>({ name:n.split(" ")[0], planned:RESOURCES.filter(r=>r.name===n).reduce((s,r)=>s+r.planned,0), actual:RESOURCES.filter(r=>r.name===n).reduce((s,r)=>s+r.actual,0) }));
  },[]);

  return <div>
    <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20 }}>
      <KPI label="Total Planned Hours" value={num(res.reduce((s,r)=>s+r.planned,0))} />
      <KPI label="Total Actual Hours" value={num(res.reduce((s,r)=>s+r.actual,0))} accent={C.blue} />
      <KPI label="Unapproved Hours" value={num(res.reduce((s,r)=>s+r.unapproved,0))} accent={res.reduce((s,r)=>s+r.unapproved,0)>0?C.amber:C.green} />
      <KPI label="Total Labour Cost" value={$k(res.reduce((s,r)=>s+r.labourCost,0))} accent={C.red} />
      <KPI label="Total Billable Rev" value={$k(res.reduce((s,r)=>s+r.billRev,0))} accent={C.primary} />
    </div>

    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Hours by Project</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={byProj} barSize={14} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize:9 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize:9 }} width={60} />
            <Tooltip />
            <Legend iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Bar dataKey="planned" name="Planned" fill={C.primary} opacity={0.5} />
            <Bar dataKey="actual" name="Actual" fill={C.blue} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Hours by Consultant</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={byPerson} barSize={14} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize:9 }} />
            <YAxis type="category" dataKey="name" tick={{ fontSize:9 }} width={55} />
            <Tooltip />
            <Legend iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Bar dataKey="planned" name="Planned" fill={C.primary} opacity={0.5} />
            <Bar dataKey="actual" name="Actual" fill={C.blue} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    <Sec>Resource Detail</Sec>
    <Tbl compact cols={[
      { h:"Name",k:"name",nw:true },{ h:"Type",k:"type",nw:true },
      { h:"Project",r:r=><div><div style={{ fontSize:10, fontWeight:700, color:C.primary }}>{r.proj}</div><div style={{ fontSize:10, color:C.muted }}>{r.projName?.slice(0,25)}…</div></div>,mw:180 },
      { h:"Planned",r:r=>num(r.planned),align:"right",nw:true },
      { h:"Actual",r:r=>num(r.actual),align:"right",nw:true },
      { h:"Unapproved",r:r=>r.unapproved>0?<span style={{ color:C.amber,fontWeight:700 }}>{r.unapproved}h</span>:"—",align:"right",nw:true },
      { h:"Variance",r:r=><span style={{ color:r.hrsVar>0?C.red:C.green,fontWeight:600 }}>{r.hrsVar>0?"+":""}{r.hrsVar}h</span>,align:"right",nw:true },
      { h:"Burn%",r:r=><RAG v={r.hrsBurn>100?"red":r.hrsBurn>80?"amber":"green"} label={pct(r.hrsBurn)} />,align:"center" },
      { h:"Alloc%",r:r=><RAG v={r.allocPct>100?"red":r.allocPct<50?"amber":"green"} label={pct(r.allocPct)} />,align:"center" },
      { h:"Labour Cost",r:r=>$k(r.labourCost),align:"right",nw:true },
      { h:"Bill Rev",r:r=>$k(r.billRev),align:"right",nw:true },
      { h:"Margin",r:r=>{const m=(r.billRev-r.labourCost)/r.billRev*100; return <span style={{ color:m>=30?C.green:m>=15?C.amber:C.red,fontWeight:600 }}>{pct(m)}</span>;},align:"right",nw:true },
      { h:"Timesheet",r:r=><RAG v={r.unapproved===0?"green":r.unapproved<10?"amber":"red"} label={r.unapproved===0?"Approved":"Pending"} />,align:"center" },
    ]} rows={res} />
  </div>;
};

// ─── PAGE 4: PROGRESS, RISK & SCOPE ───────────────────────
const Page4 = () => {
  const openScope = SCOPE_CHANGES.filter(s=>s.status==="Pending").length;
  const oosFlag = SCOPE_CHANGES.filter(s=>s.status==="Pending"&&s.workStarted).length;
  const delayed = DELIVERABLES.filter(d=>d.status==="Delayed").length;
  const escalations = active.filter(p=>p.escalation).length;

  const scatterData = active.map(p=>({ x:p.hrsBurn, y:p.pctComplete, name:p.id, rag:rag(p.risk) }));

  return <div>
    <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20 }}>
      <KPI label="Delayed Deliverables" value={delayed} accent={delayed>0?C.red:C.green} icon={delayed>0?"🚨":""} />
      <KPI label="Open Scope Changes" value={openScope} accent={C.amber} />
      <KPI label="Out-of-Scope Work" value={oosFlag} sub="Work started without approval" accent={oosFlag>0?C.red:C.green} icon={oosFlag>0?"⚠️":""} />
      <KPI label="Escalations Required" value={escalations} accent={escalations>0?C.red:C.green} icon={escalations>0?"🔴":""} />
      <KPI label="Approved Scope Value" value={$k(SCOPE_CHANGES.filter(s=>s.status==="Approved").reduce((x,s)=>x+s.value,0))} accent={C.primary} />
    </div>

    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
      {/* Risk Matrix */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Hours Burn vs % Complete</div>
        <ResponsiveContainer width="100%" height={180}>
          <ScatterChart>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis type="number" dataKey="x" name="Burn%" domain={[0,120]} tick={{ fontSize:9 }} label={{ value:"Hours Burn%", position:"insideBottom", offset:-3, fontSize:9 }} />
            <YAxis type="number" dataKey="y" name="Complete%" domain={[0,100]} tick={{ fontSize:9 }} label={{ value:"%Complete", angle:-90, position:"insideLeft", fontSize:9 }} />
            <Tooltip content={({ payload })=>payload?.length?<div style={{ background:"#fff",border:`1px solid ${C.border}`,borderRadius:6,padding:"6px 10px",fontSize:11 }}>{payload[0]?.payload?.name}<br/>Burn:{payload[0]?.payload?.x?.toFixed(0)}% · Done:{payload[0]?.payload?.y}%</div>:null} />
            <Scatter data={scatterData} fill={C.primary}>
              {scatterData.map((e,i)=><Cell key={i} fill={e.rag==="green"?C.green:e.rag==="amber"?C.amber:C.red} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* Scope Change Value */}
      <div style={{ background:C.card, borderRadius:10, border:`1px solid ${C.border}`, padding:16 }}>
        <div style={{ fontSize:12, fontWeight:700, color:C.text, marginBottom:12 }}>Scope Change by Project ($k)</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={EP.filter(p=>p.scRev>0).map(p=>({ name:p.id.slice(-3), approved:p.scRev/1000, cost:p.scCost/1000 }))} barSize={20}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="name" tick={{ fontSize:10 }} />
            <YAxis tick={{ fontSize:9 }} />
            <Tooltip formatter={v=>`$${v}k`} />
            <Legend iconSize={8} wrapperStyle={{ fontSize:10 }} />
            <Bar dataKey="approved" name="Scope Rev" fill={C.primary} />
            <Bar dataKey="cost" name="Scope Cost" fill={C.amber} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>

    <Sec>Risk & Scope Detail</Sec>
    <Tbl cols={[
      { h:"Project ID", r:r=><div><div style={{ fontWeight:700,color:C.primary,fontSize:11 }}>{r.id}</div><div style={{ fontSize:10,color:C.muted }}>{r.name.slice(0,28)}…</div></div>, mw:200 },
      { h:"PM", k:"pm", nw:true },
      { h:"%Complete", r:r=><Bar2 pct={r.pctComplete} color={C.blue} />, align:"center" },
      { h:"Burn%", r:r=><Bar2 pct={r.hrsBurn} />, align:"center" },
      { h:"Gap", r:r=>{ const g=r.hrsBurn-r.pctComplete; return <span style={{ color:g>20?C.red:g>10?C.amber:C.green,fontWeight:700 }}>{g>0?"+":""}{g.toFixed(0)}pp</span>; }, align:"center",nw:true },
      { h:"Delayed", r:r=>{ const d=DELIVERABLES.filter(x=>x.proj===r.id&&x.status==="Delayed").length; return d>0?<span style={{ color:C.red,fontWeight:700 }}>{d}</span>:"—"; }, align:"center",nw:true },
      { h:"Risk", r:r=><RAG v={rag(r.risk)} />, align:"center" },
      { h:"Issue", r:r=>r.issue||"—", mw:200 },
      { h:"Open SC", r:r=>{ const n=SCOPE_CHANGES.filter(s=>s.proj===r.id&&s.status==="Pending").length; return n>0?<span style={{ color:C.amber,fontWeight:700 }}>{n}</span>:"—"; }, align:"center",nw:true },
      { h:"OOS Work", r:r=>{ const f=SCOPE_CHANGES.find(s=>s.proj===r.id&&s.status==="Pending"&&s.workStarted); return f?<span style={{ color:C.red,fontWeight:700 }}>⚠ Yes</span>:"—"; }, align:"center" },
      { h:"Escalate", r:r=>r.escalation?<RAG v="red" label="Yes" />:<RAG v="green" label="No" />, align:"center" },
    ]} rows={active} />

    <Sec>Deliverables Tracker</Sec>
    <Tbl compact cols={[
      { h:"Del. ID",k:"id",nw:true },
      { h:"Project",k:"proj",nw:true },
      { h:"Deliverable",k:"name" },
      { h:"Due",k:"due",nw:true },
      { h:"Completed",r:r=>r.completed||"—",nw:true },
      { h:"Status",r:r=><RAG v={r.status==="Completed"?"green":r.status==="Delayed"?"red":"amber"} label={r.status} />,align:"center" },
      { h:"Days Delayed",r:r=>r.delay>0?<span style={{ color:C.red,fontWeight:700 }}>+{r.delay}d</span>:"—",align:"center",nw:true },
      { h:"Owner",k:"owner",nw:true },
    ]} rows={DELIVERABLES} />
  </div>;
};

// ─── PAGE 5: INVOICE, PAYMENT & CLOSE-OUT ─────────────────
const Page5 = () => {
  // Default date range: covers all invoice data (2026-01-01 to today)
  const [projId, setProjId] = useState("All");
  const [invId,  setInvId]  = useState("All");
  const [startD, setStartD] = useState("2026-01-01");
  const [endD,   setEndD]   = useState("2026-05-11");

  const selectStyle = { padding:"5px 10px", fontSize:11, border:`1px solid ${C.border}`, borderRadius:5, fontFamily:"inherit", color:C.text, background:"#fff", cursor:"pointer" };
  const inputStyle  = { padding:"4px 8px",  fontSize:11, border:`1px solid ${C.border}`, borderRadius:5, fontFamily:"inherit", color:C.text, background:"#fff", width:130 };

  const projOpts = ["All", ...EP.map(p => p.id)];

  // Use Date object comparisons — more reliable than string comparison
  const inDateRange = (dateStr, s, e) => {
    const d = new Date(dateStr);
    const start = s ? new Date(s) : null;
    const end   = e ? new Date(e) : null;
    if (start && d < start) return false;
    if (end   && d > end)   return false;
    return true;
  };

  const filteredInvoices = useMemo(() => {
    let inv = [...INVOICES];
    if (projId !== "All") inv = inv.filter(i => i.proj === projId);
    if (invId  !== "All") inv = inv.filter(i => i.id   === invId);
    inv = inv.filter(i => inDateRange(i.date, startD, endD));
    return inv;
  }, [projId, invId, startD, endD]);

  // Invoice ID options — scoped to selected project
  const scopedInvOpts = ["All", ...(projId === "All" ? INVOICES : INVOICES.filter(i => i.proj === projId)).map(i => i.id)];

  const totalInv    = filteredInvoices.reduce((s,i) => s + i.amount, 0);
  const totalPaid   = filteredInvoices.reduce((s,i) => s + i.paid,   0);
  const outstanding = totalInv - totalPaid;
  const overdue     = filteredInvoices.filter(i => i.status === "Overdue").reduce((s,i) => s + i.amount - i.paid, 0);

  const invStatusColor = { Paid:C.green, Sent:C.blue, Draft:C.muted, Approved:C.primary, Overdue:C.red, "Not Issued":"#94A3B8" };

  const scoreProject = p => {
    let fin = 0, del = 0, res = 0;
    const m = p.margin, bm = p.budMargin;
    fin += m >= bm ? 40 : m >= bm-5 ? 28 : m >= bm-10 ? 18 : 8;
    del += p.schedDays <= 0 ? 30 : p.schedDays <= 7 ? 20 : p.schedDays <= 14 ? 12 : 5;
    const hv = Math.abs((p.actHrs - p.totBudHrs) / p.totBudHrs) * 100;
    res += hv <= 5 ? 20 : hv <= 15 ? 14 : hv <= 25 ? 8 : 3;
    const total = fin + del + res;
    return { score:total, rating:total>=80?"Successful":total>=60?"Mixed":"Underperformed" };
  };

  return <div>

    {/* Filter bar */}
    <div style={{ background:C.card, borderRadius:8, border:`1px solid ${C.border}`, padding:"12px 16px", marginBottom:16 }}>
      <div style={{ display:"flex", alignItems:"flex-end", gap:14, flexWrap:"wrap" }}>
        <LabeledFilter label="Project ID">
          <select value={projId} onChange={e => { setProjId(e.target.value); setInvId("All"); }} style={selectStyle}>
            {projOpts.map(o => <option key={o}>{o}</option>)}
          </select>
        </LabeledFilter>

        <LabeledFilter label="Invoice ID">
          <select value={invId} onChange={e => setInvId(e.target.value)} style={selectStyle}>
            {scopedInvOpts.map(o => <option key={o}>{o}</option>)}
          </select>
        </LabeledFilter>

        <div style={{ width:1, height:32, background:C.border, alignSelf:"flex-end" }} />

        <LabeledFilter label="Invoice Date From">
          <input type="date" value={startD} min="2025-01-01" max="2027-12-31"
            onChange={e => setStartD(e.target.value)} style={inputStyle} />
        </LabeledFilter>

        <LabeledFilter label="Invoice Date To">
          <input type="date" value={endD} min="2025-01-01" max="2027-12-31"
            onChange={e => setEndD(e.target.value)} style={inputStyle} />
        </LabeledFilter>

        <button onClick={() => { setProjId("All"); setInvId("All"); setStartD("2026-01-01"); setEndD("2026-05-11"); }}
          style={{ padding:"5px 12px", fontSize:11, background:"#F1F5F9", border:`1px solid ${C.border}`, borderRadius:5, cursor:"pointer", fontFamily:"inherit", color:C.muted, alignSelf:"flex-end" }}>
          Reset
        </button>
      </div>

      {/* Active filter summary */}
      <div style={{ marginTop:10, display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
        <span style={{ fontSize:10, color:C.muted, fontWeight:600 }}>ACTIVE FILTERS:</span>
        <span style={{ fontSize:11, background:C.primaryLight, color:C.primary, padding:"2px 9px", borderRadius:4, fontWeight:600 }}>
          Invoice Date: {startD} → {endD}
        </span>
        {projId !== "All" && <span style={{ fontSize:11, background:C.blueBg, color:C.blue, padding:"2px 9px", borderRadius:4, fontWeight:600 }}>Project: {projId}</span>}
        {invId  !== "All" && <span style={{ fontSize:11, background:C.amberBg, color:C.amberText, padding:"2px 9px", borderRadius:4, fontWeight:600 }}>Invoice: {invId}</span>}
        <span style={{ fontSize:11, color:C.muted }}>— {filteredInvoices.length} invoice{filteredInvoices.length!==1?"s":""} shown</span>
      </div>
    </div>

    {/* Invoice KPI cards */}
    <div style={{ display:"flex", gap:10, flexWrap:"wrap", marginBottom:20 }}>
      <KPI label="Total Invoiced"      value={$k(totalInv)}    sub={`${filteredInvoices.length} invoice${filteredInvoices.length!==1?"s":""}`} accent={C.primary} />
      <KPI label="Total Paid"          value={$k(totalPaid)}   accent={C.green} />
      <KPI label="Outstanding"         value={$k(outstanding)} sub="Invoiced, not yet paid" accent={outstanding>0?C.amber:C.green} />
      <KPI label="Overdue"             value={$k(overdue)}     sub="Past due date, unpaid"  accent={overdue>0?C.red:C.green} icon={overdue>0?"🔴":""} />
      <KPI label="Pending PM Approval" value={filteredInvoices.filter(i=>i.pmApproval==="Pending").length} accent={C.amber} />
    </div>

    {/* Invoice table */}
    <Sec>Invoice & Payment Tracker</Sec>
    {filteredInvoices.length === 0
      ? <div style={{ padding:"24px", textAlign:"center", color:C.muted, fontSize:12, background:C.card, borderRadius:8, border:`1px solid ${C.border}` }}>
          No invoices found for the selected filters — try adjusting the date range or resetting filters
        </div>
      : <Tbl cols={[
          { h:"Invoice ID",        k:"id",   nw:true },
          { h:"Project ID",        k:"proj", nw:true },
          { h:"Invoice Date",      k:"date", nw:true },
          { h:"Invoice Received",  r:r=>r.receivedDate||<span style={{ color:C.muted }}>—</span>, nw:true },
          { h:"Due Date",          k:"due",  nw:true },
          { h:"Amount",          r:r=>$f(r.amount), align:"right", nw:true },
          { h:"Paid",            r:r=>$f(r.paid),   align:"right", nw:true },
          { h:"Outstanding",     r:r=>{ const o=r.amount-r.paid; return o>0?<span style={{ color:C.red,fontWeight:700 }}>{$f(o)}</span>:"—"; }, align:"right", nw:true },
          { h:"Status",          r:r=><span style={{ fontSize:11,fontWeight:700,color:invStatusColor[r.status]||C.muted }}>{r.status}</span>, align:"center" },
          { h:"Days Overdue",    r:r=>r.status==="Overdue"?<span style={{ color:C.red,fontWeight:700 }}>+{daysOut(r.due)}d</span>:"—", align:"center", nw:true },
          { h:"PM Approval",     r:r=><RAG v={r.pmApproval==="Approved"?"green":r.pmApproval==="Rejected"?"red":"amber"} label={r.pmApproval} />, align:"center" },
          { h:"Finance Approval",r:r=><RAG v={r.finApproval==="Approved"?"green":r.finApproval==="Rejected"?"red":"amber"} label={r.finApproval} />, align:"center" },
        ]} rows={filteredInvoices} />
    }

    {/* Close-out summary — all completed projects, no filter */}
    <Sec>Project Close-Out Summary</Sec>
    <Tbl cols={[
      { h:"Project ID",   r:r=><span style={{ fontWeight:700,color:C.primary }}>{r.id}</span>, nw:true },
      { h:"Project Name", k:"name", mw:220 },
      { h:"Client",       k:"client", nw:true },
      { h:"PM",           k:"pm",    nw:true },
      { h:"Completed",    k:"actualEnd", nw:true },
      { h:"On Time",      r:r=>r.schedDays<=0
          ? <span style={{ color:C.green,fontWeight:700 }}>Yes ({Math.abs(r.schedDays)}d early)</span>
          : <span style={{ color:C.red,fontWeight:700 }}>No (+{r.schedDays}d)</span>, nw:true },
      { h:"Bud Hrs",      r:r=>num(r.totBudHrs), align:"right", nw:true },
      { h:"Act Hrs",      r:r=>num(r.actHrs),    align:"right", nw:true },
      { h:"Hrs Var",      r:r=><span style={{ color:r.actHrs>r.totBudHrs?C.red:C.green,fontWeight:700 }}>{r.actHrs>r.totBudHrs?"+":""}{r.actHrs-r.totBudHrs}h</span>, align:"right", nw:true },
      { h:"Act Cost",     r:r=>$f(r.actCost),   align:"right", nw:true },
      { h:"Final Margin", r:r=><RAG v={r.margin>=r.budMargin?"green":r.margin>=r.budMargin-5?"amber":"red"} label={pct(r.margin)} />, align:"center" },
      { h:"SC Value",     r:r=>r.scRev>0?$f(r.scRev):"—", align:"right", nw:true },
      { h:"Score",        r:r=>{ const{score,rating}=scoreProject(r); return <div style={{ display:"flex",alignItems:"center",gap:6 }}><span style={{ fontWeight:800,fontSize:14,color:rating==="Successful"?C.green:rating==="Mixed"?C.amber:C.red }}>{score}</span><RAG v={rating==="Successful"?"green":rating==="Mixed"?"amber":"red"} label={rating} /></div>; }, align:"center" },
    ]} rows={closed} />

  </div>;
};

// ─── ROOT ─────────────────────────────────────────────────
const PAGES = [
  { id:1, label:"Portfolio Overview", icon:"📊" },
  { id:2, label:"Project Detail", icon:"🔍" },
  { id:3, label:"Resource Tracking", icon:"👥" },
  { id:4, label:"Progress, Risk & Scope", icon:"⚡" },
  { id:5, label:"Invoice & Close-out", icon:"💰" },
];

export default function App() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(() => {
    const range = getDateRange("Month"); // derives from TODAY = 2026-05-11
    return { gran:"Month", ...range, status:"All", risk:"All", invoice:"All", pm:"All" };
  });

  const showFilter = page <= 4;

  return (
    <div style={{ display:"flex", minHeight:"100vh", fontFamily:"'IBM Plex Sans','Segoe UI',sans-serif", background:C.bg }}>
      {/* Sidebar */}
      <div style={{ width:210, background:C.sidebar, display:"flex", flexDirection:"column", flexShrink:0 }}>
        <div style={{ padding:"20px 16px 14px", borderBottom:"1px solid #ffffff15" }}>
          <div style={{ fontSize:13, fontWeight:800, color:"#fff", lineHeight:1.2 }}>Redmont Energy<br/>Advisory</div>
          <div style={{ fontSize:10, color:"#ffffff55", marginTop:4, letterSpacing:0.5 }}>PROJECT DASHBOARD</div>
        </div>
        <nav style={{ padding:"12px 0", flex:1 }}>
          {PAGES.map(p=>(
            <button key={p.id} onClick={()=>setPage(p.id)}
              style={{
                display:"flex", alignItems:"center", gap:10, width:"100%",
                padding:"10px 16px", border:"none", background:page===p.id?"#ffffff18":"transparent",
                borderLeft:page===p.id?`3px solid ${C.primary}`:"3px solid transparent",
                color:page===p.id?"#fff":"#ffffff70", cursor:"pointer", fontFamily:"inherit",
                fontSize:11, fontWeight:page===p.id?700:400, textAlign:"left",
                transition:"all 0.15s",
              }}>
              <span style={{ fontSize:14 }}>{p.icon}</span>{p.label}
            </button>
          ))}
        </nav>
        <div style={{ padding:"12px 16px", borderTop:"1px solid #ffffff15", fontSize:9, color:"#ffffff40" }}>
          As at: 11 May 2026 · Mockup
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"auto" }}>
        {/* Top bar */}
        <div style={{ background:C.card, borderBottom:`1px solid ${C.border}`, padding:"14px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:16, fontWeight:800, color:C.text }}>{PAGES.find(p=>p.id===page)?.label}</div>
            <div style={{ fontSize:11, color:C.muted, marginTop:1 }}>Redmont Energy Advisory · Project Performance & Commercial Control</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            {active.filter(p=>p.escalation).map(p=>(
              <div key={p.id} style={{ background:C.redBg, border:`1px solid ${C.red}20`, borderRadius:6, padding:"4px 10px", fontSize:10, color:C.red, fontWeight:700 }}>⚠ {p.id}</div>
            ))}
          </div>
        </div>

        {/* Filter bar */}
        {showFilter && <FilterBar filters={filters} setFilters={setFilters} />}

        {/* Page content */}
        <div style={{ padding:"20px 24px", flex:1 }}>
          {page===1 && <Page1 filters={filters} />}
          {page===2 && <Page2 filters={filters} />}
          {page===3 && <Page3 filters={filters} />}
          {page===4 && <Page4 />}
          {page===5 && <Page5 />}
        </div>
      </div>
    </div>
  );
}
