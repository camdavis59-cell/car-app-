"use client";
import { Bell, PenSquare } from "lucide-react";

const TABS = ["Following", "Nearby", "For you"];

export default function FeedPage() {
  return (
    <div style={{ paddingBottom: "86px", minHeight: "100dvh", background: "#0a0f1f" }}>
      {/* Header */}
      <div style={{ padding: "20px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", letterSpacing: ".12em", color: "#ff8a3d" }}>
              MIAMI · 59 POSTS
            </div>
            <h1 className="display" style={{ fontSize: "48px" }}>Feed</h1>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button style={{ width: "40px", height: "40px", display: "flex", alignItems: "center", justifyContent: "center", background: "#1c2645", border: "1px solid #33406a", borderRadius: "10px", cursor: "pointer" }}>
              <Bell size={17} color="#a3abc9" />
            </button>
            <button style={{ height: "40px", padding: "0 14px", display: "flex", alignItems: "center", gap: "6px", background: "linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", color: "#0a0f1f", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "15px", letterSpacing: ".06em", clipPath: "polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)", border: "none", cursor: "pointer" }}>
              <PenSquare size={14} />POST
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "24px", borderBottom: "1px solid #1f2843" }}>
          {TABS.map((t, i) => (
            <div key={t} style={{ position: "relative", padding: "4px 0 12px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "17px", letterSpacing: ".08em", cursor: "pointer", color: i === 0 ? "#f5f1ea" : "#5d6789" }}>
              {t}
              {i === 0 && (
                <div style={{ position: "absolute", left: 0, right: 0, bottom: "-1px", height: "2px", background: "linear-gradient(90deg,#ff4f6d,#ffc25c)" }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Empty state */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 20px", gap: "16px" }}>
        <div style={{ width: "64px", height: "64px", borderRadius: "18px", background: "#151d35", border: "1px solid #27314f", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PenSquare size={26} color="#5d6789" />
        </div>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "20px", letterSpacing: ".06em", textTransform: "uppercase", color: "#f5f1ea", marginBottom: "6px" }}>
            Nothing here yet
          </p>
          <p style={{ fontSize: "14px", color: "#a3abc9", lineHeight: 1.5 }}>
            Follow people or join clubs to see their posts
          </p>
        </div>
      </div>
    </div>
  );
}
