"use client";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { useRouter } from "next/navigation";
import { Search, Plus, Tag, MapPin } from "lucide-react";
import Image from "next/image";

const CATS = ["ALL","CARS","WHEELS","ENGINE","INTERIOR","EXHAUST","SUSPENSION","BRAKES","TIRES","AERO"];

export default function MarketPage() {
  const { market } = useStore();
  const router = useRouter();
  const [cat, setCat] = useState("ALL");
  const [query, setQuery] = useState("");

  const filtered = market.filter(l =>
    (cat === "ALL" || l.category.toUpperCase() === cat) &&
    (!query || l.title.toLowerCase().includes(query.toLowerCase()) || l.compatibleWith.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div style={{ paddingBottom: "86px", minHeight: "100dvh", background: "radial-gradient(120% 45% at 0% 0%,rgba(255,194,92,.12),rgba(10,15,31,0) 60%),#0a0f1f" }}>
      <div style={{ padding: "20px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", letterSpacing: ".12em", color: "#ffc25c" }}>
              CLASSIFIEDS · {market.length} LISTED
            </div>
            <h1 className="display" style={{ fontSize: "48px" }}>Market</h1>
          </div>
          <button
            onClick={() => router.push("/market/new")}
            style={{ height: "40px", padding: "0 18px", display: "flex", alignItems: "center", gap: "6px", background: "linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", color: "#0a0f1f", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "15px", letterSpacing: ".06em", clipPath: "polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)", border: "none", cursor: "pointer" }}>
            <Plus size={16} /> ADD LISTING
          </button>
        </div>

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "0 14px", height: "48px", borderRadius: "12px", background: "#1c2645", border: "1px solid #27314f" }}>
          <Search size={17} color="#a3abc9" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search parts, wheels, exhausts…"
            style={{ background: "transparent", border: "none", outline: "none", fontSize: "15px", color: "#f5f1ea", width: "100%", fontFamily: "inherit" }}
          />
        </div>

        {/* Category chips */}
        <div className="no-scroll" style={{ display: "flex", gap: "8px", overflowX: "auto", marginRight: "-20px" }}>
          {CATS.map(c => {
            const on = cat === c;
            return (
              <button key={c} onClick={() => setCat(c)}
                style={{ flexShrink: 0, height: "32px", padding: "0 13px", borderRadius: "8px", fontWeight: 700, fontSize: "11px", letterSpacing: ".12em", border: `1px solid ${on ? "transparent" : "#27314f"}`, background: on ? "#f5f1ea" : "transparent", color: on ? "#0a0f1f" : "#a3abc9", cursor: "pointer" }}>
                {c}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured (first item) */}
      {filtered.length > 0 && (
        <div style={{ padding: "16px 20px 0" }}>
          <div
            onClick={() => router.push(`/market/${filtered[0].id}`)}
            style={{ position: "relative", height: "240px", borderRadius: "18px", overflow: "hidden", background: "#1c2546", border: "1px solid rgba(255,194,92,.3)", boxShadow: "0 24px 48px -24px rgba(0,0,0,.8)", cursor: "pointer" }}>
            <Image src={filtered[0].image} alt={filtered[0].title} fill style={{ objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(10,15,31,0) 30%,rgba(10,15,31,.96))" }} />
            <div style={{ position: "absolute", top: "14px", left: "14px", padding: "4px 9px", border: "1px solid rgba(255,194,92,.5)", color: "#ffc25c", background: "rgba(10,15,31,.5)", fontWeight: 700, fontSize: "10px", letterSpacing: ".12em", borderRadius: "6px" }}>
              FEATURED
            </div>
            <div style={{ position: "absolute", left: "16px", right: "16px", bottom: "14px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "30px", lineHeight: ".9", textTransform: "uppercase" }}>{filtered[0].title}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: "20px", color: "#ffc25c" }}>${filtered[0].price.toLocaleString()}</div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#a3abc9" }}>{filtered[0].condition.toUpperCase()}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", padding: "12px 20px 0" }}>
        {filtered.slice(1).map(item => (
          <div key={item.id}
            onClick={() => router.push(`/market/${item.id}`)}
            style={{ borderRadius: "16px", overflow: "hidden", background: "linear-gradient(180deg,#18213b,#111830)", border: "1px solid rgba(255,255,255,.06)", cursor: "pointer" }}>
            <div style={{ position: "relative", aspectRatio: "1", background: "#1c2546" }}>
              <Image src={item.image} alt={item.title} fill style={{ objectFit: "cover" }} />
              <div style={{ position: "absolute", top: "10px", left: "10px", padding: "3px 7px", background: "rgba(10,15,31,.6)", borderRadius: "5px", fontWeight: 700, fontSize: "9.5px", letterSpacing: ".12em", color: "#a3abc9" }}>
                {item.condition.toUpperCase()}
              </div>
            </div>
            <div style={{ padding: "10px 12px 12px", display: "flex", flexDirection: "column", gap: "4px" }}>
              <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: "15px", color: "#ffc25c" }}>
                ${item.price.toLocaleString()}
              </div>
              <div style={{ fontWeight: 600, fontSize: "14px", lineHeight: 1.25 }}>{item.title}</div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "12px", color: "#a3abc9" }}>
                <MapPin size={10} /> {item.location}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "64px 16px", gap: "12px" }}>
          <Tag size={28} color="#27314f" />
          <p style={{ fontSize: "13px", color: "#5d6789" }}>No listings found</p>
        </div>
      )}
    </div>
  );
}
