"use client";
import { useStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { Plus, CalendarDays, MapPin, Users, ChevronRight, Flame, Flag } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

const TYPE_LABEL: Record<string,string> = { meetup:"MEET", competition:"COMPETITION", cruise:"CRUISE", show:"SHOW", rally:"RALLY" };
const TYPE_FILTERS = ["ALL","MEET","CRUISE","SHOW","COMPETITION","RALLY"];
const DATE_FILTERS = ["UPCOMING","TODAY","THIS WEEK","THIS MONTH"];

function fmt(d: string) { return new Date(d).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}).toUpperCase(); }

function inDateRange(dateStr: string, range: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (range === "TODAY") return d >= today && d < new Date(today.getTime() + 86400000);
  if (range === "THIS WEEK") { const end = new Date(today.getTime() + 7 * 86400000); return d >= today && d < end; }
  if (range === "THIS MONTH") { const end = new Date(today.getFullYear(), today.getMonth()+1, 1); return d >= today && d < end; }
  return d >= today;
}

export default function EventsPage() {
  const { events, rallies, rsvpdEvents, toggleRsvp } = useStore();
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [dateFilter, setDateFilter] = useState("UPCOMING");
  const [showCreate, setShowCreate] = useState(false);

  type Item = { kind: "event"; id: string; date: string } | { kind: "rally"; id: string; date: string };

  const allItems: Item[] = [
    ...events.map(e => ({ kind: "event" as const, id: e.id, date: e.date })),
    ...rallies.map(r => ({ kind: "rally" as const, id: r.id, date: r.date })),
  ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const filtered = allItems.filter(item => {
    if (!inDateRange(item.date, dateFilter)) return false;
    if (typeFilter === "ALL") return true;
    if (typeFilter === "RALLY") return item.kind === "rally";
    if (item.kind === "rally") return false;
    const ev = events.find(e => e.id === item.id);
    return ev && TYPE_LABEL[ev.type] === typeFilter;
  });

  return (
    <div style={{ paddingBottom:"86px", minHeight:"100dvh", background:"radial-gradient(120% 50% at 100% 0%,rgba(255,94,87,.16),rgba(10,15,31,0) 60%),#0a0f1f" }} onClick={() => showCreate && setShowCreate(false)}>
      {/* Header */}
      <div style={{ padding:"20px 20px 0" }}>
        <div style={{ display:"flex", alignItems:"flex-end", justifyContent:"space-between", marginBottom:"18px" }}>
          <div style={{ display:"flex", flexDirection:"column", gap:"4px" }}>
            <div style={{ fontFamily:"'JetBrains Mono'", fontSize:"11px", letterSpacing:".12em", color:"#ff8a3d" }}>
              OCT 2026 · {events.length + rallies.length} THIS MONTH
            </div>
            <h1 className="display" style={{ fontSize:"48px" }}>Events</h1>
          </div>
          <div style={{ display:"flex", gap:"8px", position:"relative" }}>
            <button onClick={() => router.push("/clubs")}
              style={{ height:"40px", padding:"0 14px", display:"flex", alignItems:"center", gap:"6px", background:"#1c2645", border:"1px solid #33406a", borderRadius:"10px", fontFamily:"'Barlow Condensed'", fontWeight:700, fontSize:"15px", letterSpacing:".06em", color:"#f5f1ea", cursor:"pointer" }}>
              <Users size={15} /> CLUBS
            </button>
            <button onClick={e => { e.stopPropagation(); setShowCreate(v => !v); }}
              style={{ height:"40px", padding:"0 14px", display:"flex", alignItems:"center", gap:"6px", background:"#1c2645", border:"1px solid #33406a", borderRadius:"10px", fontFamily:"'Barlow Condensed'", fontWeight:700, fontSize:"15px", letterSpacing:".06em", color:"#f5f1ea", cursor:"pointer" }}>
              <Plus size={16} /> CREATE
            </button>
            {showCreate && (
              <div style={{ position:"absolute", top:"calc(100% + 6px)", right:0, background:"#0f1629", border:"1px solid #33406a", borderRadius:"12px", minWidth:"160px", zIndex:100, overflow:"hidden" }} onClick={e => e.stopPropagation()}>
                <button onClick={() => { setShowCreate(false); router.push("/events/new"); }}
                  style={{ width:"100%", padding:"12px 16px", textAlign:"left", background:"none", border:"none", color:"#f5f1ea", fontSize:"13px", fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:"8px", borderBottom:"1px solid #1f2843" }}>
                  <CalendarDays size={14} color="#ff5e57" /> Host Event
                </button>
                <button onClick={() => { setShowCreate(false); router.push("/rally/new"); }}
                  style={{ width:"100%", padding:"12px 16px", textAlign:"left", background:"none", border:"none", color:"#f5f1ea", fontSize:"13px", fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:"8px" }}>
                  <Flag size={14} color="#ffc25c" /> Plan Rally
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date filter — segmented */}
      <div style={{ padding:"0 20px 0", marginBottom:"12px" }}>
        <div style={{ display:"grid", gridTemplateColumns:`repeat(${DATE_FILTERS.length},1fr)`, padding:"4px", background:"#0f1629", border:"1px solid #1f2843", borderRadius:"12px" }}>
          {DATE_FILTERS.map(f => {
            const on = dateFilter === f;
            return (
              <button key={f} onClick={() => setDateFilter(f)}
                style={{ height:"34px", display:"flex", alignItems:"center", justifyContent:"center", borderRadius:"9px", fontWeight:600, fontSize:"11px", letterSpacing:".06em", cursor:"pointer", border:"none", background: on ? "#1c2645" : "transparent", color: on ? "#f5f1ea" : "#5d6789" }}>
                {f.split(" ")[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Type filter — chips */}
      <div className="no-scroll" style={{ display:"flex", gap:"8px", padding:"0 20px 16px", overflowX:"auto" }}>
        {TYPE_FILTERS.map(f => {
          const on = typeFilter === f;
          return (
            <button key={f} onClick={() => setTypeFilter(f)}
              style={{ flexShrink:0, height:"32px", padding:"0 13px", borderRadius:"8px", fontWeight:700, fontSize:"11px", letterSpacing:".12em", textTransform:"uppercase" as const, border:`1px solid ${on?"transparent":"#27314f"}`, background: on ? "#f5f1ea" : "transparent", color: on ? "#0a0f1f" : "#a3abc9", cursor:"pointer" }}>
              {f}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div style={{ padding:"48px 16px", textAlign:"center" }}>
          <p style={{ fontSize:"13px", color:"#4a4a5c" }}>No events match this filter</p>
        </div>
      )}

      <div style={{ display:"flex", flexDirection:"column", gap:"12px", padding:"0 20px" }}>
        {filtered.map((item) => {
          if (item.kind === "rally") {
            const rally = rallies.find(r => r.id === item.id)!;
            return (
              <article key={item.id} onClick={() => router.push(`/rally/${rally.id}`)}
                className="card" style={{ cursor:"pointer" }}>
                <div style={{ height:"150px", position:"relative", background:"#1c2546" }}>
                  <Image src={rally.banner} alt={rally.name} fill style={{ objectFit:"cover" }} unoptimized={rally.banner.startsWith("data:")} />
                  <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,rgba(10,15,31,0) 20%,rgba(10,15,31,.95))" }} />
                  <div style={{ position:"absolute", top:"14px", right:"14px", padding:"4px 9px", background:"rgba(10,15,31,.55)", border:"1px solid rgba(255,255,255,.2)", borderRadius:"6px", fontWeight:700, fontSize:"10px", letterSpacing:".12em", display:"flex", gap:"6px", alignItems:"center", color:"#f5f1ea" }}>
                    RALLY · {rally.members.length}/{rally.maxCars} CARS
                  </div>
                  <div style={{ position:"absolute", left:"16px", right:"16px", bottom:"12px" }}>
                    <h2 className="display" style={{ fontSize:"26px" }}>{rally.name}</h2>
                  </div>
                </div>
                <div style={{ padding:"14px 16px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", flexDirection:"column", gap:"3px" }}>
                    <div style={{ fontFamily:"'JetBrains Mono'", fontSize:"12px" }}>{fmt(rally.date)}</div>
                    <div style={{ fontSize:"12px", color:"#a3abc9" }}>{rally.startLocation} → {rally.endLocation}</div>
                  </div>
                  <ChevronRight size={18} color="#5d6789" />
                </div>
              </article>
            );
          }

          const ev = events.find(e => e.id === item.id)!;
          const going = rsvpdEvents.includes(ev.id);
          const pct = Math.round((ev.rsvp / ev.max) * 100);
          const filling = pct >= 75;
          return (
            <article key={item.id} onClick={() => router.push(`/events/${ev.id}`)}
              className="card" style={{ cursor:"pointer" }}>
              <div style={{ height:"210px", position:"relative", background:"#1c2546" }}>
                <Image src={ev.banner} alt={ev.title} fill style={{ objectFit:"cover" }} unoptimized={ev.banner.startsWith("data:")} />
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg,rgba(10,15,31,0) 30%,rgba(10,15,31,.95))" }} />
                <div style={{ position:"absolute", left:"16px", right:"16px", bottom:"14px", display:"flex", flexDirection:"column", gap:"8px" }}>
                  <div style={{ alignSelf:"flex-start", padding:"4px 9px", background:"#ff5e57", color:"#0a0f1f", fontWeight:700, fontSize:"10px", letterSpacing:".12em", clipPath:"polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%)" }}>
                    {TYPE_LABEL[ev.type]}{ev.private ? " · PRIVATE" : ""}
                    {filling && " · FILLING"}
                  </div>
                  <h2 className="display" style={{ fontSize:"30px" }}>{ev.title}</h2>
                </div>
              </div>
              <div style={{ padding:"14px 16px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex", flexDirection:"column", gap:"3px" }}>
                  <div style={{ fontFamily:"'JetBrains Mono'", fontSize:"12px" }}>{ev.time} · {ev.location}</div>
                  <div style={{ fontSize:"12px", color:"#a3abc9" }}>
                    <b style={{ color: filling?"#ff8a3d":"#f5f1ea" }}>{ev.rsvp}</b>/{ev.max} going
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); toggleRsvp(ev.id); }}
                  style={{ height:"36px", padding:"0 16px", borderRadius:"10px", fontSize:"13px", fontFamily:"'Barlow Condensed'", fontWeight:700, letterSpacing:".06em", textTransform:"uppercase" as const, background: going?"transparent":"linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", color: going?"#a3abc9":"#0a0f1f", border: going?"1px solid #33406a":"none", cursor:"pointer" }}>
                  {going ? "✓ Going" : "RSVP"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
