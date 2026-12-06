"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { ArrowLeft, Camera, Check } from "lucide-react";
import Image from "next/image";
import Field from "@/components/ui/Field";
import { createClub as dbCreateClub } from "@/lib/db/clubs";
import { uploadImage } from "@/lib/db/images";

const LABEL: React.CSSProperties = { fontSize:"10px", fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:"#4a4a5c", display:"block", marginBottom:"6px" };
const SELECT: React.CSSProperties = { width:"100%", background:"#1e1e2a", border:"1px solid #2c2c3a", borderRadius:"3px", color:"#fff", fontSize:"13px", padding:"10px 12px", outline:"none", fontFamily:"inherit", marginBottom:"16px" };

const TYPES = ["Exotic & Supercar","JDM","American Muscle","Lowrider & Custom","Euro","Truck & Off-Road","Classic & Vintage","Drift","Stance","Mixed"];

export default function NewClubPage() {
  const router = useRouter();
  const { addClub, toggleJoinedClub } = useStore();
  const { user } = useAuth();
  const bannerRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    name: "", type: TYPES[0], location: "Miami, FL",
    description: "", fee: "Free", meetSchedule: "",
    rules: "", tags: "", isPublic: true,
  });
  const [banner, setBanner] = useState("");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  function handleBanner(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setBannerFile(f);
    setBanner(URL.createObjectURL(f));
  }

  async function submit() {
    if (!form.name.trim()) return;
    setSaving(true);

    let bannerUrl = banner;
    if (bannerFile && user) {
      const url = await uploadImage(bannerFile, "club-banners", user.id);
      if (url) bannerUrl = url;
    }

    const clubData = {
      name: form.name, type: form.type, location: form.location,
      description: form.description, banner: bannerUrl,
      public: form.isPublic, fee: form.fee,
      tags: form.tags.split(",").map(t => t.trim()).filter(Boolean),
      rules: form.rules, meetSchedule: form.meetSchedule,
      adminHandle: user?.email?.split("@")[0] ?? "admin",
      members: 1,
    };

    if (user) {
      const saved = await dbCreateClub(clubData, user.id);
      if (saved) {
        addClub(saved);
        toggleJoinedClub(saved.id);
        router.push(`/clubs/${saved.id}`);
        return;
      }
    }

    // Offline fallback
    const newId = "cl-" + Date.now();
    addClub({ ...clubData, id: newId });
    toggleJoinedClub(newId);
    router.push(`/clubs/${newId}`);
  }

  return (
    <div style={{ paddingTop:"56px", paddingBottom:"80px", minHeight:"100dvh", background:"#15151e" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px", borderBottom:"1px solid #2c2c3a" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
          <button onClick={() => router.back()} style={{ width:"32px", height:"32px", borderRadius:"3px", display:"flex", alignItems:"center", justifyContent:"center", background:"#1e1e2a", border:"1px solid #2c2c3a", cursor:"pointer" }}>
            <ArrowLeft size={15} color="#fff" />
          </button>
          <div>
            <p style={{ fontSize:"10px", fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:"#4a4a5c" }}>CLUBS</p>
            <h1 style={{ fontSize:"15px", fontWeight:900, color:"#fff" }}>Start a Club</h1>
          </div>
        </div>
        <button onClick={submit} disabled={saving || !form.name.trim()} style={{ display:"flex", alignItems:"center", gap:"6px", padding:"8px 14px", borderRadius:"3px", background: saving || !form.name.trim() ? "#2c2c3a" : "#e10600", color:"#fff", fontSize:"11px", fontWeight:900, letterSpacing:"0.08em", textTransform:"uppercase", border:"none", cursor: saving ? "not-allowed" : "pointer" }}>
          <Check size={12} /> {saving ? "Saving…" : "Create"}
        </button>
      </div>

      <div style={{ padding:"20px 16px" }}>
        {/* Banner */}
        <label style={LABEL}>Club Banner</label>
        <button onClick={() => bannerRef.current?.click()}
          style={{ width:"100%", height:"130px", borderRadius:"4px", border:"2px dashed #2c2c3a", background:"#1e1e2a", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:"8px", marginBottom:"16px", cursor:"pointer", overflow:"hidden", position:"relative" }}>
          {banner
            ? <Image src={banner} alt="banner" fill style={{ objectFit:"cover" }} unoptimized />
            : <><Camera size={22} color="#2c2c3a" /><span style={{ fontSize:"11px", fontWeight:700, color:"#4a4a5c" }}>Tap to upload banner</span></>}
        </button>
        <input ref={bannerRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleBanner} />

        <Field label="Club Name" value={form.name} onChange={v => set("name", v)} placeholder="305 Exotics" />

        <label style={LABEL}>Type</label>
        <select value={form.type} onChange={e => set("type", e.target.value)} style={SELECT}>
          {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
        </select>

        <Field label="Location" value={form.location} onChange={v => set("location", v)} placeholder="Miami, FL" />
        <Field label="Description" value={form.description} onChange={v => set("description", v)} multiline placeholder="What's this club about?" />
        <Field label="Meet Schedule" value={form.meetSchedule} onChange={v => set("meetSchedule", v)} placeholder="Every Saturday at 7PM" />
        <Field label="Membership Fee" value={form.fee} onChange={v => set("fee", v)} placeholder="Free or $50/year" />
        <Field label="Tags (comma separated)" value={form.tags} onChange={v => set("tags", v)} placeholder="exotic, supercar, luxury" />
        <Field label="Rules" value={form.rules} onChange={v => set("rules", v)} multiline placeholder="Respect the culture…" />

        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 0", borderTop:"1px solid #1e1e2a", marginBottom:"24px" }}>
          <div>
            <p style={{ fontSize:"13px", fontWeight:700, color:"#fff" }}>Public Club</p>
            <p style={{ fontSize:"11px", color:"#4a4a5c" }}>Anyone can find and join</p>
          </div>
          <button onClick={() => set("isPublic", !form.isPublic)} style={{ width:"48px", height:"24px", borderRadius:"12px", background: form.isPublic?"#e10600":"#2c2c3a", border:"none", position:"relative", cursor:"pointer" }}>
            <div style={{ width:"20px", height:"20px", borderRadius:"50%", background:"#fff", position:"absolute", top:"2px", left: form.isPublic?"calc(100% - 22px)":"2px", transition:"left 0.15s" }} />
          </button>
        </div>

        <button onClick={submit} disabled={saving || !form.name.trim()}
          style={{ width:"100%", padding:"14px", borderRadius:"4px", background: saving || !form.name.trim() ? "#2c2c3a" : "#e10600", color:"#fff", fontSize:"12px", fontWeight:900, letterSpacing:"0.1em", textTransform:"uppercase", border:"none", cursor: saving ? "not-allowed" : "pointer" }}>
          {saving ? "CREATING…" : "CREATE CLUB"}
        </button>
      </div>
    </div>
  );
}
