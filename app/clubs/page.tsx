"use client";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Users, MapPin, Plus, ChevronRight, Search } from "lucide-react";
import Image from "next/image";
import { joinClub, leaveClub } from "@/lib/db/clubs";

export default function ClubsPage() {
  const { clubs, joinedClubs, toggleJoinedClub } = useStore();
  const { user } = useAuth();
  const router = useRouter();

  const myClubs = clubs.filter(c => joinedClubs.includes(c.id));
  const discover = clubs.filter(c => !joinedClubs.includes(c.id));

  async function handleToggle(clubId: string) {
    const isMember = joinedClubs.includes(clubId);
    toggleJoinedClub(clubId);
    if (user) {
      if (isMember) await leaveClub(clubId, user.id);
      else await joinClub(clubId, user.id);
    }
  }

  return (
    <div style={{ paddingBottom: "86px", minHeight: "100dvh", background: "radial-gradient(120% 50% at 100% 0%,rgba(255,138,61,.14),rgba(10,15,31,0) 60%),#0a0f1f" }}>
      <div style={{ padding: "20px 20px 0", display: "flex", flexDirection: "column", gap: "18px" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", letterSpacing: ".12em", color: "#ff8a3d" }}>
              {clubs.length} CLUBS IN MIAMI-DADE
            </div>
            <h1 className="display" style={{ fontSize: "48px" }}>Clubs</h1>
          </div>
          <button
            onClick={() => router.push("/clubs/new")}
            style={{ height: "40px", padding: "0 14px", display: "flex", alignItems: "center", gap: "6px", background: "#1c2645", border: "1px solid #33406a", borderRadius: "10px", fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "15px", letterSpacing: ".06em", color: "#f5f1ea", cursor: "pointer" }}>
            <Plus size={16} /> START A CLUB
          </button>
        </div>

        {/* Search */}
        <div style={{ height: "48px", borderRadius: "12px", background: "#1c2645", border: "1px solid #27314f", display: "flex", alignItems: "center", gap: "10px", padding: "0 14px", color: "#5d6789", fontSize: "15px" }}>
          <Search size={17} color="#a3abc9" />
          <span>Search by make, scene or area</span>
        </div>

        {/* My clubs */}
        {myClubs.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "19px", letterSpacing: ".06em", textTransform: "uppercase" }}>Your clubs</div>
              <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "12px", color: "#a3abc9" }}>{myClubs.length}</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px" }}>
              {myClubs.map(club => (
                <div key={club.id} onClick={() => router.push(`/clubs/${club.id}`)} style={{ display: "flex", flexDirection: "column", gap: "8px", cursor: "pointer" }}>
                  <div style={{ position: "relative", aspectRatio: "1", borderRadius: "16px", background: "#1c2546", border: "1px solid rgba(255,194,92,.35)", overflow: "hidden" }}>
                    {club.banner && <Image src={club.banner} alt={club.name} fill style={{ objectFit: "cover" }} unoptimized={club.banner.startsWith("blob:")} />}
                  </div>
                  <div style={{ fontWeight: 600, fontSize: "13px", lineHeight: 1.2 }}>{club.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Discover */}
        {discover.length > 0 && (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 700, fontSize: "19px", letterSpacing: ".06em", textTransform: "uppercase" }}>Discover</div>
            {discover.map(club => {
              const isMember = joinedClubs.includes(club.id);
              return (
                <div key={club.id} style={{ display: "flex", gap: "12px", padding: "10px", borderRadius: "16px", background: "linear-gradient(180deg,#18213b,#111830)", border: "1px solid rgba(255,255,255,.06)" }}>
                  <div style={{ width: "76px", height: "76px", flexShrink: 0, borderRadius: "12px", background: "#1c2546", overflow: "hidden", position: "relative" }}
                    onClick={() => router.push(`/clubs/${club.id}`)}>
                    {club.banner && <Image src={club.banner} alt={club.name} fill style={{ objectFit: "cover" }} unoptimized={club.banner.startsWith("blob:")} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "5px", justifyContent: "center" }} onClick={() => router.push(`/clubs/${club.id}`)}>
                    <div style={{ fontFamily: "'Barlow Condensed'", fontWeight: 800, fontSize: "21px", lineHeight: 1, textTransform: "uppercase" }}>{club.name}</div>
                    <div style={{ fontFamily: "'JetBrains Mono'", fontSize: "11px", color: "#a3abc9" }}>
                      {club.members} MEMBERS · {club.type}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "11px", color: "#a3abc9" }}>
                      <MapPin size={10} /> {club.location}
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                    <button onClick={() => handleToggle(club.id)}
                      style={{ width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #33406a", display: "flex", alignItems: "center", justifyContent: "center", background: "transparent", cursor: "pointer" }}>
                      {isMember
                        ? <Users size={16} color="#ffc25c" />
                        : <Plus size={16} color="#a3abc9" />}
                    </button>
                    <ChevronRight size={18} color="#5d6789" onClick={() => router.push(`/clubs/${club.id}`)} style={{ cursor: "pointer" }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {clubs.length === 0 && (
          <div style={{ padding: "48px 0", textAlign: "center", color: "#5d6789", fontSize: "14px" }}>
            No clubs yet — start one!
          </div>
        )}
      </div>
    </div>
  );
}
