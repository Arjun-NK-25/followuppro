'use client';

import { FormEvent, useEffect, useState } from "react";
import { CalendarDays, Download, KanbanSquare, LayoutDashboard, Plus, Users } from "lucide-react";

const STAGES = ["New", "Contacted", "Interested", "Proposal Sent", "Converted"];
const SOURCES = ["WhatsApp", "Phone", "Website", "Instagram", "Referral", "Walk-in", "Email"];
const VIEWS = [["Dashboard", LayoutDashboard], ["Pipeline", KanbanSquare], ["Calendar", CalendarDays], ["Leads", Users]] as const;
type Lead = { id: number; name: string; company: string; source: string; stage: string; value: number; date: string; time: string };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const money = (n: number) => "₹" + n.toLocaleString("en-IN");
const total = (list: Lead[]) => list.reduce((s, l) => s + l.value, 0);

function demo(): Lead[] {
  const rows: [string, string, string, number, number, number, string][] = [
    ["Arun Kumar", "AK Traders", "WhatsApp", 2, 28000, 0, "15:30"],
    ["Priya Sharma", "Bright Academy", "Website", 0, 15000, 0, "17:00"],
    ["Mohammed Faisal", "Faisal Motors", "Referral", 3, 62000, 1, "11:00"],
    ["Divya R", "Divya Interiors", "Instagram", 1, 19500, 2, "10:00"],
    ["Karthik S", "KS Distributors", "Phone", 4, 42000, -3, "12:00"],
  ];
  return rows.map(([name, company, source, stage, value, days, time], i) => {
    const d = new Date(); d.setDate(d.getDate() + days);
    return { id: i + 1, name, company, source, stage: STAGES[stage], value, date: iso(d), time };
  });
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [view, setView] = useState("Dashboard");
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [month, setMonth] = useState(0);

  useEffect(() => {
    let saved: unknown = null;
    try { saved = JSON.parse(localStorage.getItem("fup-leads-v2") || "null"); } catch {}
    setLeads(Array.isArray(saved) ? saved : demo());
  }, []);
  useEffect(() => {
    if (leads) try { localStorage.setItem("fup-leads-v2", JSON.stringify(leads)); } catch {}
  }, [leads]);

  if (!leads) return <main className="loading">Loading FollowUpPro…</main>;

  const now = new Date();
  const today = iso(now);
  const open = leads.filter(l => l.stage !== "Converted");
  const due = open.filter(l => l.date && l.date <= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const first = new Date(now.getFullYear(), now.getMonth() + month, 1);
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const move = (id: number, stage: string) => setLeads(leads.map(l => l.id === id ? { ...l, stage } : l));
  const stageSelect = (l: Lead) => <select aria-label={`Stage for ${l.name}`} value={l.stage} onChange={e => move(l.id, e.target.value)}>{STAGES.map(s => <option key={s}>{s}</option>)}</select>;
  const bar = (label: string, shown: string, part: number) => <div className="bar" key={label}><div><span>{label}</span><b>{shown}</b></div><i><em style={{ width: `${part * 100}%` }} /></i></div>;
  const max = Math.max(1, ...STAGES.map(s => total(leads.filter(l => l.stage === s))));

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) || "").trim();
    if (!get("name")) return;
    setLeads([{ id: Date.now(), name: get("name"), company: get("company"), source: get("source"), stage: "New", value: Math.max(0, Number(get("value")) || 0), date: get("date"), time: get("time") }, ...leads!]);
    setAdding(false);
  }

  function exportCsv() {
    const cell = (v: string | number) => `"${String(v).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`;
    const rows = [["Name", "Company", "Source", "Stage", "Value", "Date", "Time"], ...leads!.map(l => [l.name, l.company, l.source, l.stage, l.value, l.date, l.time])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.map(r => r.map(cell).join(",")).join("\n")], { type: "text/csv" }));
    a.download = "followuppro-leads.csv"; a.click();
    URL.revokeObjectURL(a.href);
  }

  return <div className="shell">
    <nav>
      <strong>FollowUpPro</strong>
      {VIEWS.map(([name, Icon]) => <button key={name} className={view === name ? "on" : ""} onClick={() => setView(name)}><Icon size={18} />{name}</button>)}
      <small>Demo: data stays in this browser</small>
    </nav>
    <main>
      <header><h1>{view}</h1><button className="primary" onClick={() => setAdding(true)}><Plus size={16} />Add a lead</button></header>

      {view === "Dashboard" && <>
        <section className="stats">
          {[["Total leads", leads.length], ["Follow-ups due", due.length], ["Converted", leads.length - open.length], ["Open pipeline", money(total(open))]].map(([k, v]) => <div className="card" key={k}><span>{k}</span><b>{v}</b></div>)}
        </section>
        <section className="two">
          <div className="card"><h2>Value by stage</h2>{STAGES.map(s => { const v = total(leads.filter(l => l.stage === s)); return bar(s, money(v), v / max); })}</div>
          <div className="card"><h2>Where leads come from</h2>{SOURCES.map(s => { const n = leads.filter(l => l.source === s).length; return n > 0 && bar(s, String(n), n / leads.length); })}</div>
        </section>
        <div className="card"><h2>Due today or overdue</h2>
          {due.map(l => <div className="line" key={l.id}><b>{l.name}</b><span>{l.company}</span><span>{l.date === today ? "Today" : l.date} {l.time}</span>{stageSelect(l)}</div>)}
          {!due.length && <p>Nothing due. Add a follow-up date to a lead to see it here.</p>}
        </div>
      </>}

      {view === "Pipeline" && <section className="board">
        {STAGES.map(s => <div className="column" key={s}><h2>{s}</h2>
          {leads.filter(l => l.stage === s).map(l => <div className="card" key={l.id}><b>{l.name}</b><span>{l.company}</span><strong>{money(l.value)}</strong>{stageSelect(l)}</div>)}
        </div>)}
      </section>}

      {view === "Calendar" && <>
        <div className="monthbar"><button onClick={() => setMonth(month - 1)} aria-label="Previous month">‹</button><h2>{first.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2><button onClick={() => setMonth(month + 1)} aria-label="Next month">›</button></div>
        <div className="scroll"><div className="calendar">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(d => <b key={d}>{d}</b>)}
          {Array.from({ length: first.getDay() }, (_, i) => <div key={"gap" + i} />)}
          {Array.from({ length: days }, (_, i) => {
            const date = iso(new Date(first.getFullYear(), first.getMonth(), i + 1));
            return <div key={date} className={date === today ? "today" : ""}>{i + 1}{leads.filter(l => l.date === date).map(l => <span className={"event s" + STAGES.indexOf(l.stage)} key={l.id}>{l.time} {l.name}</span>)}</div>;
          })}
        </div></div>
      </>}

      {view === "Leads" && <div className="card">
        <div className="tools"><input aria-label="Search leads" placeholder="Search leads" value={query} onChange={e => setQuery(e.target.value)} /><button onClick={exportCsv}><Download size={15} />Export CSV</button></div>
        {leads.filter(l => (l.name + l.company + l.source + l.stage).toLowerCase().includes(query.toLowerCase())).map(l => <div className="line" key={l.id}><b>{l.name}</b><span>{l.company}</span><span>{money(l.value)}</span>{stageSelect(l)}</div>)}
      </div>}
    </main>

    {adding && <div className="backdrop"><form className="modal" onSubmit={add}>
      <h2>Add a lead</h2>
      <label>Name<input name="name" required autoFocus /></label>
      <label>Company<input name="company" /></label>
      <label>Source<select name="source">{SOURCES.map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Deal value (₹)<input name="value" type="number" min="0" /></label>
      <label>Follow-up date<input name="date" type="date" /></label>
      <label>Time<input name="time" type="time" /></label>
      <div className="tools"><button type="button" onClick={() => setAdding(false)}>Cancel</button><button className="primary">Save lead</button></div>
    </form></div>}
  </div>;
}
