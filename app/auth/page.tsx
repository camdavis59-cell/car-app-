"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function AuthPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const { signIn, signUp } = useAuth();
  const router = useRouter();

  const submit = async () => {
    if (!email || !password) { setError("Email and password required"); return; }
    if (mode === "signup" && !name.trim()) { setError("Name required"); return; }
    setLoading(true);
    setError("");
    if (mode === "signin") {
      const { error } = await signIn(email, password);
      if (error) { setError(error); setLoading(false); return; }
      router.push("/");
    } else {
      const { error, session } = await signUp(email, password, name.trim());
      if (error) { setError(error); setLoading(false); return; }
      if (session) {
        router.push("/profile");
      } else {
        setSuccess("Check your email to confirm your account, then sign in.");
        setLoading(false);
      }
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    background: "#1c2645",
    border: "1px solid #27314f",
    borderRadius: "12px",
    color: "#f5f1ea",
    fontSize: "15px",
    padding: "14px 16px",
    outline: "none",
    fontFamily: "inherit",
    marginBottom: "12px",
    display: "block",
  };

  return (
    <div style={{ minHeight: "100dvh", background: "radial-gradient(60% 50% at 50% 40%,rgba(255,94,87,.08),rgba(4,6,13,0) 70%),#0a0f1f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px 86px" }}>
      <div style={{ width: "100%", maxWidth: "360px" }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "48px" }}>
          <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontStyle: "italic", fontSize: "64px", lineHeight: ".85", textTransform: "uppercase", marginBottom: "8px" }}>
            Drive<span style={{ background: "linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", paddingRight: ".08em" }}>59</span>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", letterSpacing: ".14em", color: "#5d6789" }}>MIAMI CAR COMMUNITY</div>
        </div>

        {/* Mode toggle */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", padding: "4px", background: "#0f1629", border: "1px solid #1f2843", borderRadius: "12px", marginBottom: "24px" }}>
          {(["signin", "signup"] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); setSuccess(""); }}
              style={{ height: "40px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "9px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".08em", cursor: "pointer", border: "none", background: mode === m ? "#1c2645" : "transparent", color: mode === m ? "#f5f1ea" : "#5d6789" }}>
              {m === "signin" ? "SIGN IN" : "SIGN UP"}
            </button>
          ))}
        </div>

        {success ? (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <p style={{ fontSize: "14px", color: "#4fe3d4", lineHeight: 1.5 }}>{success}</p>
            <button onClick={() => { setSuccess(""); setMode("signin"); }}
              style={{ marginTop: "16px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".08em", color: "#ffc25c", background: "none", border: "none", cursor: "pointer" }}>
              BACK TO SIGN IN
            </button>
          </div>
        ) : (
          <>
            {mode === "signup" && (
              <input type="text" placeholder="Your Name" value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && submit()}
                style={inputStyle}
              />
            )}
            <input type="email" placeholder="Email" value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              style={inputStyle}
            />
            <input type="password" placeholder="Password" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              style={inputStyle}
            />

            {error && (
              <p style={{ fontSize: "13px", color: "#ff5e57", marginBottom: "12px" }}>{error}</p>
            )}

            <button onClick={submit} disabled={loading}
              className="btn-cta"
              style={{ opacity: loading ? 0.6 : 1 }}>
              {loading ? "…" : mode === "signin" ? "SIGN IN" : "CREATE ACCOUNT"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
