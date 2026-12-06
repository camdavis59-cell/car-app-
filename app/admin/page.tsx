"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, CheckCircle, AlertCircle, Loader } from "lucide-react";

export default function AdminPage() {
  const router = useRouter();
  const [serviceKey, setServiceKey] = useState("");
  const [status, setStatus] = useState<"idle"|"loading"|"done"|"error">("idle");
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [error, setError] = useState("");

  async function importShops() {
    if (!serviceKey.trim()) { setError("Service role key required"); return; }
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/import-shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceRoleKey: serviceKey }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Import failed"); setStatus("error"); return; }
      setResult(data);
      setStatus("done");
    } catch (e) {
      setError(String(e));
      setStatus("error");
    }
  }

  const input: React.CSSProperties = {
    width: "100%", background: "#1e1e2a", border: "1px solid #2c2c3a",
    borderRadius: "3px", color: "#fff", fontSize: "13px", padding: "10px 12px",
    outline: "none", fontFamily: "inherit",
  };

  return (
    <div style={{ paddingTop: "56px", paddingBottom: "80px", minHeight: "100dvh", background: "#15151e" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px", borderBottom: "1px solid #2c2c3a" }}>
        <button onClick={() => router.back()} style={{ width: "32px", height: "32px", borderRadius: "3px", display: "flex", alignItems: "center", justifyContent: "center", background: "#1e1e2a", border: "1px solid #2c2c3a", cursor: "pointer" }}>
          <ArrowLeft size={15} color="#fff" />
        </button>
        <div>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#4a4a5c" }}>DRIVE 59</p>
          <h1 style={{ fontSize: "15px", fontWeight: 900, color: "#fff" }}>Admin</h1>
        </div>
      </div>

      <div style={{ padding: "24px 16px" }}>
        <div style={{ background: "#1e1e2a", border: "1px solid #2c2c3a", borderRadius: "4px", padding: "20px", marginBottom: "20px" }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#4a4a5c", marginBottom: "6px" }}>SHOP IMPORTER</p>
          <h2 style={{ fontSize: "16px", fontWeight: 900, color: "#fff", marginBottom: "8px" }}>Import Miami Shops</h2>
          <p style={{ fontSize: "12px", color: "#8888a0", lineHeight: 1.5, marginBottom: "16px" }}>
            Pulls tire shops, mechanics, detailers, dealers, and mod shops from Google Places within 25km of Miami.
            Filters to 4.2+ stars and 30+ reviews. Run once — duplicates are skipped automatically.
          </p>

          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: "#4a4a5c", marginBottom: "6px" }}>
            Supabase Service Role Key
          </p>
          <input
            type="password"
            placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6Ikp..."
            value={serviceKey}
            onChange={e => setServiceKey(e.target.value)}
            style={{ ...input, marginBottom: "12px" }}
          />
          <p style={{ fontSize: "11px", color: "#4a4a5c", marginBottom: "16px" }}>
            Found in Supabase → Settings → API → Service role key. Not stored anywhere.
          </p>

          {error && <p style={{ fontSize: "12px", color: "#e10600", marginBottom: "12px" }}>{error}</p>}

          {status === "done" && result && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <CheckCircle size={16} color="#00d2be" />
              <p style={{ fontSize: "13px", color: "#00d2be", fontWeight: 700 }}>
                {result.imported} shops imported · {result.skipped} skipped (below quality threshold)
              </p>
            </div>
          )}

          {status === "error" && (
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
              <AlertCircle size={16} color="#e10600" />
              <p style={{ fontSize: "13px", color: "#e10600" }}>Import failed — check the key and try again</p>
            </div>
          )}

          <button onClick={importShops} disabled={status === "loading"}
            style={{ display: "flex", alignItems: "center", gap: "8px", padding: "11px 20px", borderRadius: "3px", background: status === "loading" ? "#2c2c3a" : "#e10600", color: "#fff", fontSize: "12px", fontWeight: 900, letterSpacing: "0.08em", textTransform: "uppercase", border: "none", cursor: status === "loading" ? "not-allowed" : "pointer" }}>
            {status === "loading"
              ? <><Loader size={14} /> Importing…</>
              : <><Download size={14} /> Run Import</>
            }
          </button>
        </div>

        <p style={{ fontSize: "11px", color: "#2c2c3a", textAlign: "center" }}>
          /admin — owner only
        </p>
      </div>
    </div>
  );
}
