import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Activity, CalendarDays, Check, ChevronDown, Plus, Trash2, Trophy, Download, RotateCcw } from "lucide-react";
import "./styles.css";

const GROUPS = [
  { name: "Tarbiyyat", items: [
    { id:"salat-home", name:"Salat – prayer at home", points:1, unit:"prayer" },
    { id:"salat-home-jamaat", name:"Salat – congregational prayer at home", points:2, unit:"prayer" },
    { id:"salat-mosque", name:"Salat – congregational prayer at mosque", points:5, unit:"prayer" },
    { id:"jumma", name:"Friday prayer (Jumma)", points:5, unit:"Jumma prayer" },
    { id:"tahajjud", name:"Monthly Tahajjud prayers", points:10, unit:"monthly completion" },
    { id:"sermon-live", name:"Friday sermon – live", points:5, unit:"sermon" },
    { id:"sermon-recorded", name:"Friday sermon – recorded", points:3, unit:"sermon" },
    { id:"huzoor", name:"This week with Huzoor", points:5, unit:"week" },
    { id:"namaz-huzoor", name:"Namaz behind Huzoor", points:50, unit:"occasion" },
    { id:"quran", name:"Daily Holy Quran recitation", points:10, unit:"day" },
    { id:"zikr", name:"Zikr on Zikr App", points:20, unit:"day" },
  ]},
  { name:"Aitmaad", items:[
    { id:"general-meeting", name:"General meeting", points:10, unit:"meeting" },
  ]},
  { name:"Talim", items:[
    { id:"book-start", name:"Book of the year – started", points:2, unit:"completion" },
    { id:"book-finish", name:"Book of the year – completed", points:5, unit:"completion" },
    { id:"talim-tuesday", name:"Talim class – Tuesday", points:5, unit:"class" },
    { id:"darul-hikm", name:"Friday evening Darul Hikm class", points:5, unit:"class" },
  ]},
  { name:"SeJ", items:[
    { id:"exercise", name:"Exercise session", points:2, unit:"session" },
    { id:"khuddam-prayer", name:"Khuddam session with congregational prayer", points:5, unit:"session" },
  ]},
  { name:"WeA", items:[
    { id:"wea", name:"Participated in WeA session", points:20, unit:"session" },
  ]},
  { name:"KeK", items:[
    { id:"homeless", name:"Homeless feeding", points:50, unit:"session" },
    { id:"blood", name:"Blood donation", points:100, unit:"donation" },
  ]},
  { name:"Qaid's discretion", items:[
    { id:"qaid", name:"Qaid's discretionary award", points:100, unit:"award" },
  ]},
];
const ACTIVITIES = GROUPS.flatMap(g => g.items.map(i => ({...i, group:g.name})));
const STORAGE_KEY = "tarbiyyat-points-entries-v1";
const today = () => new Date().toISOString().slice(0,10);
const formatDate = value => new Date(value + "T12:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"});

function App() {
  const [entries,setEntries] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
  });
  const [activityId,setActivityId] = useState(ACTIVITIES[0].id);
  const [date,setDate] = useState(today());
  const [quantity,setQuantity] = useState(1);
  const [note,setNote] = useState("");
  const [filter,setFilter] = useState("all");
  const [period,setPeriod] = useState("all");
  const [showForm,setShowForm] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY,JSON.stringify(entries)),[entries]);
  const selected = ACTIVITIES.find(a => a.id === activityId) || ACTIVITIES[0];
  const filtered = useMemo(() => entries.filter(e => {
    const matchesGroup = filter === "all" || e.group === filter;
    const d = new Date(e.date + "T12:00:00");
    const now = new Date();
    const matchesPeriod = period === "all" ||
      (period === "month" && d.getFullYear()===now.getFullYear() && d.getMonth()===now.getMonth()) ||
      (period === "week" && (() => { const start = new Date(now); start.setHours(0,0,0,0); start.setDate(start.getDate()-((start.getDay()+6)%7)); return d>=start && d<=now; })());
    return matchesGroup && matchesPeriod;
  }).sort((a,b)=>b.date.localeCompare(a.date) || b.createdAt-a.createdAt),[entries,filter,period]);
  const total = filtered.reduce((sum,e)=>sum+e.points,0);
  const allTotal = entries.reduce((sum,e)=>sum+e.points,0);

  function addEntry(event) {
    event.preventDefault();
    const qty = Math.max(1,Math.floor(Number(quantity)||1));
    const entry = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      activityId:selected.id, activity:selected.name, group:selected.group,
      points:selected.points*qty, unit:selected.unit, quantity:qty,
      date, note:note.trim(), createdAt:Date.now()
    };
    setEntries(prev=>[entry,...prev]);
    setQuantity(1); setNote(""); setShowForm(false);
  }
  function removeEntry(id) {
    if (window.confirm("Delete this activity entry?")) setEntries(prev=>prev.filter(e=>e.id!==id));
  }
  function exportCsv() {
    const rows = [["Date","Category","Activity","Quantity","Points","Note"],...filtered.map(e=>[e.date,e.group,e.activity,e.quantity,e.points,e.note])];
    const csv = rows.map(row=>row.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");
    const blob = new Blob([csv],{type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob); const a=document.createElement("a");
    a.href=url; a.download="tarbiyyat-activity-log.csv"; a.click(); URL.revokeObjectURL(url);
  }

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">T</div><div><div className="eyebrow">PERSONAL DEVELOPMENT</div><h1>Tarbiyyat Tracker</h1></div></div>
      <div className="top-actions"><span className="saved"><span/> Saved on this device</span><button className="icon-button" onClick={exportCsv} title="Export CSV"><Download size={18}/></button></div>
    </header>

    <section className="hero">
      <div><div className="eyebrow light">YOUR ACTIVITY, YOUR PROGRESS</div><h2>Small steps.<br/><em>Consistent progress.</em></h2><p>Record your activities and keep track of your Tarbiyyat points.</p></div>
      <div className="hero-art"><div className="ring ring-one"/><div className="ring ring-two"/><Trophy size={58} strokeWidth={1.2}/></div>
    </section>

    <section className="stats">
      <div className="stat-card primary"><div className="stat-label"><Trophy size={16}/> Points in view</div><div className="stat-number">{total.toLocaleString()}</div><div className="stat-foot">{period==="all"?"All recorded activities":period==="month"?"This calendar month":"This week"}{filter!=="all" ? ` · ${filter}` : ""}</div></div>
      <div className="stat-card"><div className="stat-label"><Activity size={16}/> All-time points</div><div className="stat-number">{allTotal.toLocaleString()}</div><div className="stat-foot">Across all recorded activities</div></div>
      <div className="stat-card"><div className="stat-label"><CalendarDays size={16}/> Activities logged</div><div className="stat-number">{entries.length}</div><div className="stat-foot">Individual entries saved</div></div>
    </section>

    <div className="section-heading"><div><div className="eyebrow">ACTIVITY LOG</div><h2>Your progress</h2></div><button className="primary-button" onClick={()=>setShowForm(v=>!v)}><Plus size={17}/>{showForm?"Close":"Log activity"}</button></div>

    {showForm && <form className="entry-form" onSubmit={addEntry}>
      <div className="form-heading"><div><span className="eyebrow">NEW ENTRY</span><h3>What have you completed?</h3></div><span className="points-preview">{selected.points* Math.max(1,Number(quantity)||1)} pts</span></div>
      <label>Activity<select value={activityId} onChange={e=>setActivityId(e.target.value)}>{GROUPS.map(group=><optgroup key={group.name} label={group.name}>{group.items.map(item=><option key={item.id} value={item.id}>{item.name} · {item.points} pts/{item.unit}</option>)}</optgroup>)}</select></label>
      <div className="form-row"><label>Date<input type="date" value={date} max={today()} onChange={e=>setDate(e.target.value)} required/></label><label>Number completed<input type="number" min="1" max="1000" step="1" value={quantity} onChange={e=>setQuantity(e.target.value)} required/></label></div>
      <label>Note <span className="optional">(optional)</span><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Add a short note…"/></label>
      <div className="form-bottom"><span>{selected.points} points × {Math.max(1,Number(quantity)||1)} = <b>{selected.points*Math.max(1,Number(quantity)||1)} points</b></span><button className="primary-button" type="submit"><Check size={17}/> Save activity</button></div>
    </form>}

    <section className="filters">
      <div className="filter-group"><label>Category</label><div className="select-wrap"><select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All categories</option>{GROUPS.map(g=><option key={g.name}>{g.name}</option>)}</select><ChevronDown size={15}/></div></div>
      <div className="filter-group"><label>Time period</label><div className="select-wrap"><select value={period} onChange={e=>setPeriod(e.target.value)}><option value="all">All time</option><option value="month">This month</option><option value="week">This week</option></select><ChevronDown size={15}/></div></div>
      <div className="filter-summary">{filtered.length} {filtered.length===1?"entry":"entries"} · {total.toLocaleString()} points</div>
    </section>

    <section className="log-list">
      {filtered.length===0 ? <div className="empty"><div className="empty-icon"><CalendarDays size={25}/></div><h3>No activities to show</h3><p>Log your first activity to start building your record.</p><button className="text-button" onClick={()=>setShowForm(true)}>Add an activity <span>→</span></button></div> :
      filtered.map(entry=><article className="log-entry" key={entry.id}>
        <div className="entry-date"><b>{new Date(entry.date+"T12:00:00").toLocaleDateString(undefined,{day:"2-digit"})}</b><span>{new Date(entry.date+"T12:00:00").toLocaleDateString(undefined,{month:"short"})}</span></div>
        <div className="entry-info"><h3>{entry.activity}</h3><div className="entry-meta"><span>{entry.group}</span><span>·</span><span>{formatDate(entry.date)}</span>{entry.quantity>1&&<><span>·</span><span>× {entry.quantity}</span></>}</div>{entry.note&&<p className="note">{entry.note}</p>}</div>
        <div className="entry-points"><b>+{entry.points}</b><span>points</span></div>
        <button className="delete-button" onClick={()=>removeEntry(entry.id)} title="Delete entry"><Trash2 size={16}/></button>
      </article>)}
      }
    </section>
    <footer><span> T A R B I Y Y A T&nbsp; · &nbsp;P O I N T S&nbsp; T R A C K E R</span><button onClick={()=>{if(window.confirm("This will permanently clear all entries stored on this device. Continue?"))setEntries([])}}><RotateCcw size={13}/> Reset all data</button></footer>
  </main>;
}

createRoot(document.getElementById("root")).render(<App/>);