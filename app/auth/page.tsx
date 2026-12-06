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

  const input: React.CSSProperties = {
    width: "100%", background: "#1e1e2a", border: "1px solid #2c2c3a",
    borderRadius: "3px", color: "#fff", fontSize: "14px", padding: "12px 14px",
    outline: "none", fontFamily: "inherit", marginBottom: "12px", display: "block",
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6"
      style={{ background: "#0e0e16", paddingBottom: "80px" }}>

      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-black tracking-tight text-white">DRIVE<span style={{ color: "#e10600" }}>59</span></h1>
          <p className="text-xs font-bold tracking-widest mt-1" style={{ color: "#4a4a5c" }}>MIAMI CAR COMMUNITY</p>
        </div>

        {/* Tab toggle */}
        <div className="flex mb-6" style={{ border: "1px solid #2c2c3a", borderRadius: "3px" }}>
          {(["signin", "signup"] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); setSuccess(""); }}
              className="flex-1 py-2.5 text-xs font-black tracking-widest uppercase transition-all"
              style={{
                background: mode === m ? "#e10600" : "transparent",
                color: mode === m ? "#fff" : "#4a4a5c",
              }}>
              {m === "signin" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        {success ? (
          <div className="text-center py-6">
            <p className="text-sm" style={{ color: "#00d2be" }}>{success}</p>
            <button onClick={() => { setSuccess(""); setMode("signin"); }}
              className="mt-4 text-xs font-bold tracking-widest uppercase" style={{ color: "#e10600" }}>
              Back to Sign In
            </button>
          </div>
        ) : (
          <>
            {mode === "signup" && (
              <input
                type="text" placeholder="Your Name" value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && submit()}
                style={input}
              />
            )}
            <input
              type="email" placeholder="Email" value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              style={input}
            />
            <input
              type="password" placeholder="Password" value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && submit()}
              style={input}
            />

            {error && (
              <p className="text-xs mb-4" style={{ color: "#e10600" }}>{error}</p>
            )}

            <button onClick={submit} disabled={loading}
              className="w-full py-3.5 text-xs font-black tracking-widest uppercase text-white rounded-sm"
              style={{ background: loading ? "#2c2c3a" : "#e10600", transition: "background 0.15s" }}>
              {loading ? "..." : mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
