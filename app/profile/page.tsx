"use client";
import { useState, useRef } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Camera, Plus, Pencil, Check, X, ChevronRight, Settings, MessageCircle } from "lucide-react";
import Image from "next/image";
import Field from "@/components/ui/Field";
import { updateProfile as dbUpdateProfile } from "@/lib/db/profile";
import { uploadImage } from "@/lib/db/images";
import { joinClub, leaveClub } from "@/lib/db/clubs";

const TABS = [
  { key: "garage",   label: "Garage"   },
  { key: "events",   label: "Events"   },
  { key: "about",    label: "About"    },
] as const;

const ACTIVITY = [
  { cat: "EVENT",  text: "RSVPd — Wynwood Car Meet",          time: "2h ago",      pts: 10  },
  { cat: "PHOTO",  text: "3 photos at Brickell City Centre",  time: "Yesterday",   pts: 150 },
  { cat: "SHOP",   text: "Checked in — Miami Motorsport",     time: "2 days ago",  pts: 25  },
  { cat: "RALLY",  text: "Completed Keys Run checkpoint",     time: "1 week ago",  pts: 150 },
];

export default function ProfilePage() {
  const router = useRouter();
  const { profile, garage, clubs, conversations, updateProfile, joinedClubs, toggleJoinedClub } = useStore();
  const { user } = useAuth();
  const [tab, setTab] = useState<"garage"|"events"|"about">("garage");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const avatarRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  async function handleAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const preview = URL.createObjectURL(f);
    updateProfile({ avatar: preview });
    if (user) {
      const url = await uploadImage(f, "avatars", user.id);
      if (url) { updateProfile({ avatar: url }); dbUpdateProfile(user.id, { avatar: url }); }
    }
  }

  async function handleBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    const preview = URL.createObjectURL(f);
    updateProfile({ banner: preview });
    if (user) {
      const url = await uploadImage(f, "banners", user.id);
      if (url) { updateProfile({ banner: url }); dbUpdateProfile(user.id, { banner: url }); }
    }
  }

  async function save() {
    updateProfile(draft);
    setEditing(false);
    if (user) dbUpdateProfile(user.id, draft);
  }

  async function toggleClub(id: string) {
    const isMember = joinedClubs.includes(id);
    toggleJoinedClub(id);
    if (user) {
      if (isMember) await leaveClub(id, user.id);
      else await joinClub(id, user.id);
    }
  }

  const initials = profile.name.split(" ").map(n => n[0]).join("").slice(0, 2);

  return (
    <div style={{ paddingBottom: "86px", minHeight: "100dvh", background: "#0a0f1f" }}>
      {/* Banner */}
      <div style={{ position: "relative", height: "250px", background: "#1c2546", overflow: "hidden" }}>
        {(profile.banner || true) && (
          <Image
            src={profile.banner || "https://images.unsplash.com/photo-1530686577637-0ccce382b327?w=900&q=70&auto=format&fit=crop"}
            alt=""
            fill
            style={{ objectFit: "cover" }}
            unoptimized
          />
        )}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(255,79,109,.28),rgba(255,138,61,.12) 45%,#0a0f1f)" }} />

        {/* Top right actions */}
        <div style={{ position: "absolute", top: "16px", right: "16px", display: "flex", gap: "8px" }}>
          <button
            onClick={() => router.push("/messages")}
            style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(10,15,31,.55)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
            <MessageCircle size={18} color="#f5f1ea" />
          </button>
          {editing ? (
            <>
              <button onClick={save} style={{ height: "40px", padding: "0 16px", borderRadius: "12px", background: "linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", color: "#0a0f1f", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "15px", letterSpacing: ".08em", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
                <Check size={14} /> SAVE
              </button>
              <button onClick={() => { setDraft(profile); setEditing(false); }} style={{ width: "40px", height: "40px", borderRadius: "12px", background: "rgba(10,15,31,.55)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <X size={16} color="#f5f1ea" />
              </button>
            </>
          ) : (
            <button onClick={() => { setDraft(profile); setEditing(true); }} style={{ height: "40px", padding: "0 16px", borderRadius: "12px", background: "rgba(10,15,31,.55)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".08em", color: "#f5f1ea", cursor: "pointer" }}>
              EDIT
            </button>
          )}
        </div>

        <button onClick={() => bannerRef.current?.click()} style={{ position: "absolute", bottom: "60px", right: "16px", width: "32px", height: "32px", borderRadius: "8px", background: "rgba(10,15,31,.55)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <Camera size={14} color="#f5f1ea" />
        </button>
        <input ref={bannerRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleBanner} />
      </div>

      {/* Avatar + name */}
      <div style={{ padding: "0 20px", marginTop: "-64px", position: "relative", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: "16px" }}>
          <div style={{ width: "96px", height: "96px", borderRadius: "28px", padding: "3px", background: "linear-gradient(135deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", boxSizing: "border-box", flexShrink: 0, position: "relative", cursor: "pointer" }} onClick={() => avatarRef.current?.click()}>
            <div style={{ width: "100%", height: "100%", borderRadius: "25px", background: "#1c2546", border: "3px solid #0a0f1f", boxSizing: "border-box", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "26px", fontWeight: 900, position: "relative" }}>
              {profile.avatar
                ? <Image src={profile.avatar} alt="avatar" fill style={{ objectFit: "cover", borderRadius: "22px" }} unoptimized={profile.avatar.startsWith("blob:")} />
                : initials}
            </div>
            <div style={{ position: "absolute", bottom: "2px", right: "2px", width: "22px", height: "22px", borderRadius: "6px", background: "#1c2645", border: "2px solid #0a0f1f", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Camera size={10} color="#a3abc9" />
            </div>
          </div>
          <input ref={avatarRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatar} />

          {editing ? (
            <div style={{ flex: 1, paddingBottom: "6px" }}>
              <Field label="Name" value={draft.name} onChange={v => setDraft(d => ({ ...d, name: v }))} />
              <Field label="Handle" value={draft.handle} onChange={v => setDraft(d => ({ ...d, handle: v }))} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "2px", paddingBottom: "6px" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontStyle: "italic", fontSize: "34px", lineHeight: ".9", textTransform: "uppercase" }}>{profile.name}</div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "12px", color: "#a3abc9" }}>{profile.handle} · {profile.location}</div>
            </div>
          )}
        </div>

        {editing ? (
          <div>
            <Field label="Location" value={draft.location} onChange={v => setDraft(d => ({ ...d, location: v }))} />
            <Field label="Bio" value={draft.bio} onChange={v => setDraft(d => ({ ...d, bio: v }))} multiline />
          </div>
        ) : (
          profile.bio && (
            <div style={{ fontSize: "14px", lineHeight: 1.5, color: "#a3abc9" }}>{profile.bio}</div>
          )
        )}

        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", borderTop: "1px solid #1f2843", borderBottom: "1px solid #1f2843" }}>
          {[
            { val: garage.length,            label: "IN GARAGE" },
            { val: profile.eventsAttended,   label: "EVENTS"    },
            { val: profile.followers,        label: "FOLLOWERS" },
          ].map((s, i) => (
            <div key={s.label} style={{ padding: "14px 0 14px", display: "flex", flexDirection: "column", gap: "2px", paddingLeft: i > 0 ? "16px" : 0, borderLeft: i > 0 ? "1px solid #1f2843" : "none" }}>
              <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: "22px", color: i === 0 ? "#ffc25c" : "#f5f1ea" }}>{s.val}</div>
              <div style={{ fontWeight: 700, fontSize: "10px", letterSpacing: ".14em", color: "#a3abc9" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "28px", borderBottom: "1px solid #1f2843" }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              style={{ position: "relative", padding: "4px 0 12px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "17px", letterSpacing: ".08em", cursor: "pointer", color: tab === t.key ? "#f5f1ea" : "#5d6789", background: "transparent", border: "none" }}>
              {t.label}
              {tab === t.key && (
                <div style={{ position: "absolute", left: 0, right: 0, bottom: "-1px", height: "2px", background: "linear-gradient(90deg,#ff4f6d,#ffc25c)" }} />
              )}
            </button>
          ))}
        </div>

        {/* GARAGE TAB */}
        {tab === "garage" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {garage.map(car => (
              <button key={car.id} onClick={() => router.push(`/garage/${car.id}`)}
                style={{ width: "100%", position: "relative", height: "220px", borderRadius: "18px", overflow: "hidden", background: "#1c2546", border: `1px solid rgba(255,194,92,${car.id === garage[0]?.id ? ".25" : ".08"})`, cursor: "pointer" }}>
                {car.photos[0] && <Image src={car.photos[0]} alt={car.model} fill style={{ objectFit: "cover" }} unoptimized={car.photos[0].startsWith("data:")} />}
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(10,15,31,0) 35%,rgba(10,15,31,.95))" }} />
                {car.id === garage[0]?.id && (
                  <div style={{ position: "absolute", top: "12px", left: "12px", padding: "4px 9px", border: "1px solid rgba(255,194,92,.5)", color: "#ffc25c", background: "rgba(10,15,31,.5)", fontWeight: 700, fontSize: "10px", letterSpacing: ".12em", borderRadius: "6px" }}>
                    DAILY HERO
                  </div>
                )}
                <div style={{ position: "absolute", left: "16px", right: "16px", bottom: "14px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#ffc25c" }}>{car.year} {car.make.toUpperCase()}</div>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontStyle: "italic", fontSize: "32px", lineHeight: ".85", textTransform: "uppercase" }}>{car.model}</div>
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "12px", textAlign: "right", lineHeight: 1.5 }}>
                    {car.horsepower} HP<br /><span style={{ color: "#a3abc9" }}>{car.mods?.length ?? 0} MODS</span>
                  </div>
                </div>
              </button>
            ))}
            <button onClick={() => router.push("/garage/new")}
              style={{ width: "100%", height: "52px", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", borderRadius: "12px", background: "transparent", border: "1px dashed #27314f", color: "#a3abc9", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".06em", cursor: "pointer" }}>
              <Plus size={16} /> ADD CAR
            </button>
          </div>
        )}

        {/* EVENTS TAB */}
        {tab === "events" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {ACTIVITY.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px", borderRadius: "12px", background: "linear-gradient(180deg,#18213b,#111830)", border: "1px solid rgba(255,255,255,.06)" }}>
                <span style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "11px", letterSpacing: ".14em", color: "#a3abc9", width: "50px", flexShrink: 0 }}>{a.cat}</span>
                <p style={{ flex: 1, fontSize: "13px", fontWeight: 600 }}>{a.text}</p>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "13px", fontWeight: 700, color: "#4fe3d4" }}>+{a.pts}</div>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "10px", color: "#5d6789" }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ABOUT TAB */}
        {tab === "about" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ padding: "16px", borderRadius: "12px", background: "linear-gradient(180deg,#18213b,#111830)", border: "1px solid rgba(255,255,255,.06)" }}>
              <div style={{ fontWeight: 700, fontSize: "10px", letterSpacing: ".14em", color: "#a3abc9", marginBottom: "12px" }}>GARAGE POINTS</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "10px" }}>
                <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "24px", textTransform: "uppercase" }}>{profile.points.toLocaleString()}</div>
                <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "12px", color: "#ffc25c" }}>PTS</div>
              </div>
              <div style={{ height: "3px", background: "#1f2843", borderRadius: "2px", overflow: "hidden" }}>
                <div style={{ height: "100%", width: "62%", background: "linear-gradient(90deg,#ff4f6d,#ffc25c)" }} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              {[
                { label: "FOLLOWERS",  val: profile.followers  },
                { label: "FOLLOWING",  val: profile.following  },
                { label: "EVENTS",     val: profile.eventsAttended },
                { label: "PHOTOS",     val: profile.photosUploaded },
              ].map(s => (
                <div key={s.label} style={{ padding: "14px", borderRadius: "12px", background: "#151d35", border: "1px solid #27314f", display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ fontFamily: "'JetBrains Mono'", fontWeight: 700, fontSize: "24px" }}>{s.val}</div>
                  <div style={{ fontWeight: 700, fontSize: "10px", letterSpacing: ".14em", color: "#a3abc9" }}>{s.label}</div>
                </div>
              ))}
            </div>
            <button onClick={() => router.push("/auth")} style={{ marginTop: "8px", width: "100%", height: "52px", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "17px", letterSpacing: ".06em", background: "transparent", border: "1px solid #33406a", borderRadius: "12px", color: "#a3abc9", cursor: "pointer" }}>
              SIGN OUT
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
