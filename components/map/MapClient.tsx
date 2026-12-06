"use client";
import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { mapPins } from "@/lib/mockData";
import { useStore } from "@/lib/store";
import { supabase } from "@/lib/supabase";
import { Plus, X, ChevronRight, Navigation, Camera, CalendarDays, Store } from "lucide-react";
import { useRouter } from "next/navigation";

interface DbShop {
  id: string; name: string; type: string; lat: number; lng: number;
  address: string; rating: number; review_count: number;
  photo_url: string; partner: boolean; deal: string;
}

type FilterKey = "photo" | "meetup" | "shop" | "scenic" | "partner";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "photo",   label: "Photo Spots"  },
  { key: "meetup",  label: "Meetups"      },
  { key: "shop",    label: "Shops"        },
  { key: "scenic",  label: "Scenic Roads" },
  { key: "partner", label: "Partners"     },
];

const SHOP_LABEL: Record<string, string> = {
  mod: "MOD SHOP", tires: "TIRES", detail: "DETAIL", mechanic: "MECHANIC", gas: "FUEL",
};

// Photo card pin — gold border thumbnail
function photoPin(name: string, cover: string) {
  const short = name.length > 14 ? name.slice(0, 13) + "…" : name;
  return L.divIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:3px;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.7))">
        <div style="width:54px;height:54px;border-radius:8px;overflow:hidden;border:2.5px solid #ffc25c;background:#1c2645">
          <img src="${cover}" style="width:100%;height:100%;object-fit:cover" loading="lazy" />
        </div>
        <div style="background:#ffc25c;padding:2px 6px;border-radius:4px;font-size:9px;font-weight:800;color:#0a0f1f;letter-spacing:0.06em;white-space:nowrap;max-width:90px;overflow:hidden;text-overflow:ellipsis;text-align:center">
          ${short}
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid #ffc25c;margin-top:-2px"></div>
      </div>`,
    className: "leaflet-interactive",
    iconSize: [90, 80],
    iconAnchor: [45, 80],
  });
}

// Event/meetup pin — coral date badge style
function meetupPin(name: string) {
  const short = name.length > 14 ? name.slice(0, 13) + "…" : name;
  return L.divIcon({
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;gap:3px;filter:drop-shadow(0 3px 8px rgba(0,0,0,0.7))">
        <div style="width:44px;height:44px;border-radius:8px;border:2px solid #ff5e57;background:#ff5e57;display:flex;align-items:center;justify-content:center">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a0f1f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        </div>
        <div style="background:#ff5e57;padding:2px 7px;border-radius:4px;font-size:9px;font-weight:800;color:#0a0f1f;letter-spacing:0.05em;white-space:nowrap;max-width:90px;overflow:hidden;text-overflow:ellipsis;text-align:center">
          ${short}
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid #ff5e57;margin-top:-2px"></div>
      </div>`,
    className: "leaflet-interactive",
    iconSize: [90, 74],
    iconAnchor: [45, 74],
  });
}

// Small dot for shops (aqua) / scenic / partners
function dot(color: string) {
  return L.divIcon({
    html: `<div style="width:10px;height:10px;border-radius:50%;background:${color};border:1.5px solid rgba(255,255,255,0.2);box-shadow:0 2px 8px rgba(0,0,0,0.6)"></div>`,
    className: "leaflet-interactive",
    iconSize: [10, 10],
    iconAnchor: [5, 5],
  });
}

interface Detail {
  name: string;
  desc?: string;
  meta?: string;
  badge?: string;
  type: FilterKey;
  linkTo?: string;
}

export default function MapClient() {
  const [active, setActive] = useState<Set<FilterKey>>(new Set(["photo", "meetup", "shop", "partner"]));
  const [detail, setDetail] = useState<Detail | null>(null);
  const [mounted, setMounted] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);
  const [dbShops, setDbShops] = useState<DbShop[]>([]);
  const router = useRouter();
  const { photoLocations, events: storeEvents } = useStore();

  useEffect(() => {
    setMounted(true);
    // Fetch real shops from Supabase
    supabase.from("shops").select("id,name,type,lat,lng,address,rating,review_count,photo_url,partner,deal")
      .then(({ data }) => { if (data?.length) setDbShops(data as DbShop[]); });
  }, []);

  const toggle = (k: FilterKey) =>
    setActive(p => { const n = new Set(p); n.has(k) ? n.delete(k) : n.add(k); return n; });

  if (!mounted) return (
    <div className="w-full h-full flex items-center justify-center" style={{ background: "#04060d" }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: "#ff5e57", borderTopColor: "transparent" }} />
        <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", letterSpacing: ".14em", color: "#a3abc9" }}>LOADING MIAMI</span>
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-full">
      {/* Top gradient + search/filters */}
      <div className="absolute top-0 inset-x-0 z-[1000]"
        style={{ background: "linear-gradient(180deg,rgba(10,15,31,.95) 0%,rgba(10,15,31,0) 60%)", pointerEvents: "none" }}>
        <div style={{ height: "16px" }} />
      </div>

      {/* Search bar + filters */}
      <div className="absolute top-4 inset-x-4 z-[1000] flex flex-col gap-3">
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <div style={{ flex: 1, height: "48px", borderRadius: "14px", background: "rgba(21,29,53,.82)", backdropFilter: "blur(14px)", border: "1px solid rgba(255,255,255,.08)", display: "flex", alignItems: "center", gap: "10px", padding: "0 14px", color: "#a3abc9", fontSize: "15px" }}>
            <Navigation size={18} />
            Search Miami spots, events, shops
          </div>
          <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "rgba(21,29,53,.82)", backdropFilter: "blur(14px)", border: "1px solid rgba(255,255,255,.08)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontStyle: "italic", fontSize: "20px", color: "#ffc25c" }}>
            59
          </div>
        </div>
        <div className="no-scroll flex gap-2 overflow-x-auto">
          {FILTERS.map(f => {
            const on = active.has(f.key);
            return (
              <button key={f.key} onClick={() => toggle(f.key)}
                style={{ flexShrink: 0, height: "34px", padding: "0 12px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "7px", fontWeight: 700, fontSize: "13px", cursor: "pointer", backdropFilter: "blur(12px)", background: on ? "#f5f1ea" : "rgba(21,29,53,.82)", border: `1px solid ${on ? "transparent" : "rgba(255,255,255,.08)"}`, color: on ? "#0a0f1f" : "#a3abc9" }}>
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* FAB */}
      <div className="absolute z-[1000]" style={{ right: "16px", bottom: "290px", display: "flex", flexDirection: "column", gap: "10px", alignItems: "flex-end" }}>
        {fabOpen && (
          <>
            <button onClick={() => { setFabOpen(false); router.push("/photo-locations/new"); }}
              style={{ height: "42px", padding: "0 16px 0 12px", borderRadius: "12px", background: "#1c2645", border: "1px solid #33406a", display: "flex", alignItems: "center", gap: "10px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".06em", boxShadow: "0 12px 30px rgba(0,0,0,.5)", cursor: "pointer" }}>
              <Camera size={17} color="#ffc25c" /> PHOTO SPOT
            </button>
            <button onClick={() => { setFabOpen(false); router.push("/events/new"); }}
              style={{ height: "42px", padding: "0 16px 0 12px", borderRadius: "12px", background: "#1c2645", border: "1px solid #33406a", display: "flex", alignItems: "center", gap: "10px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".06em", boxShadow: "0 12px 30px rgba(0,0,0,.5)", cursor: "pointer" }}>
              <CalendarDays size={17} color="#ff5e57" /> EVENT
            </button>
            <button onClick={() => { setFabOpen(false); router.push("/market/new"); }}
              style={{ height: "42px", padding: "0 16px 0 12px", borderRadius: "12px", background: "#1c2645", border: "1px solid #33406a", display: "flex", alignItems: "center", gap: "10px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".06em", boxShadow: "0 12px 30px rgba(0,0,0,.5)", cursor: "pointer" }}>
              <Store size={17} color="#4fe3d4" /> BUSINESS
            </button>
          </>
        )}
        <button onClick={() => setFabOpen(v => !v)}
          style={{ width: "58px", height: "58px", borderRadius: "18px", background: "linear-gradient(135deg,#ff4f6d,#ff7a3d 60%,#ffc25c)", color: "#0a0f1f", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", boxShadow: "0 14px 34px rgba(255,94,87,.5)", cursor: "pointer", border: "none" }}>
          {fabOpen ? <X size={22} /> : <Plus size={22} />}
        </button>
      </div>

      <MapContainer center={[25.7617, -80.1918]} zoom={12}
        style={{ width: "100%", height: "100%", background: "#0e0e16" }} zoomControl={false}>
        <TileLayer
          url={`https://basemaps.cartocdn.com/rastertiles/dark_matter/{z}/{x}/{y}.png?key=${process.env.NEXT_PUBLIC_CARTO_API_KEY}`}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        />

        {active.has("photo") && photoLocations.map(p =>
          <Marker key={p.id} position={[p.lat, p.lng]} icon={photoPin(p.name, p.cover)}
            eventHandlers={{ click: () => router.push(`/photo-locations/${p.id}`) }} />
        )}

        {active.has("meetup") && mapPins.meetupSpots.map(p =>
          <Marker key={p.id} position={[p.lat, p.lng]} icon={meetupPin(p.name)}
            eventHandlers={{ click: () => setDetail({
              name: p.name, desc: p.description, meta: `~${p.regulars} regulars`,
              badge: "MEETUP", type: "meetup",
            }) }} />
        )}

        {active.has("meetup") && storeEvents.filter(e => e.lat).map(e =>
          <Marker key={`ev-${e.id}`} position={[e.lat, e.lng]} icon={meetupPin(e.title)}
            eventHandlers={{ click: () => router.push(`/events/${e.id}`) }} />
        )}

        {active.has("shop") && (dbShops.length > 0 ? dbShops : mapPins.shops).map(p =>
          <Marker key={p.id} position={[p.lat, p.lng]} icon={dot(p.partner ? "#ffc25c" : "#4fe3d4")}
            eventHandlers={{ click: () => setDetail({
              name: p.name,
              desc: "address" in p ? (p as DbShop).address : (p as typeof mapPins.shops[0]).description,
              meta: `${p.rating} / 5.0${p.partner ? "  ·  Partner" : ""}`,
              badge: SHOP_LABEL[p.type] || "SHOP", type: "shop",
            }) }} />
        )}

        {active.has("scenic") && mapPins.scenicRoads.map(p =>
          <Marker key={p.id} position={[p.lat, p.lng]} icon={dot("#4a4a5c")}
            eventHandlers={{ click: () => setDetail({
              name: p.name, desc: p.description,
              badge: "SCENIC ROAD", type: "scenic",
            }) }} />
        )}

        {active.has("partner") && mapPins.partners.map(p =>
          <Marker key={p.id} position={[p.lat, p.lng]} icon={dot("#e10600")}
            eventHandlers={{ click: () => setDetail({
              name: p.name, desc: p.description, meta: p.deal,
              badge: "PARTNER", type: "partner",
            }) }} />
        )}
      </MapContainer>

      {/* Detail panel */}
      {detail && (
        <div className="absolute inset-x-3 z-[1000]"
          style={{ bottom: "16px", borderRadius: "24px", background: "rgba(15,22,41,.93)", backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,.08)", padding: "16px", boxShadow: "0 24px 48px -12px rgba(0,0,0,.7)" }}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              {detail.badge && (
                <span style={{ fontFamily: "'JetBrains Mono'", fontSize: "10px", fontWeight: 700, letterSpacing: ".12em", color: "#ff8a3d", textTransform: "uppercase" as const, display: "block", marginBottom: "6px" }}>
                  {detail.badge}
                </span>
              )}
              <h3 style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "22px", letterSpacing: ".04em", textTransform: "uppercase" as const, lineHeight: ".95" }}>{detail.name}</h3>
              {detail.desc && <p style={{ fontSize: "13px", marginTop: "6px", lineHeight: 1.4, color: "#a3abc9" }}>{detail.desc}</p>}
              {detail.meta && <p style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", marginTop: "6px", color: "#ffc25c" }}>{detail.meta}</p>}
            </div>
            <button onClick={() => setDetail(null)}
              style={{ width: "30px", height: "30px", borderRadius: "8px", background: "#1c2645", border: "none", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer" }}>
              <X size={14} color="#a3abc9" />
            </button>
          </div>
          <button
            onClick={() => { if (detail.linkTo) { setDetail(null); router.push(detail.linkTo); } }}
            className="btn-cta"
            style={{ marginTop: "14px", fontSize: "15px" }}>
            {detail.linkTo?.startsWith("/events") ? "VIEW EVENT" : detail.type === "shop" ? "VIEW SHOP" : detail.type === "scenic" ? "OPEN ROUTE" : "DETAILS"}
            <ChevronRight size={16} style={{ marginLeft: "6px" }} />
          </button>
        </div>
      )}
    </div>
  );
}
