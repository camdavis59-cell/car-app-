"use client";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useAuth } from "@/lib/auth";
import { fetchEvents } from "@/lib/db/events";
import { fetchRallies } from "@/lib/db/rallies";
import { fetchPhotoLocations } from "@/lib/db/photoLocations";
import { fetchListings } from "@/lib/db/market";
import { fetchGarage } from "@/lib/db/garage";
import { fetchProfile } from "@/lib/db/profile";
import { fetchClubs, fetchUserMemberships } from "@/lib/db/clubs";

export default function DataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { setEvents, setRallies, setPhotoLocations, setMarket, setGarage, setProfile, setClubs, setJoinedClubs } = useStore();

  // Fetch public data (visible to everyone)
  useEffect(() => {
    fetchEvents().then(data => { if (data.length) setEvents(data); });
    fetchRallies().then(data => { if (data.length) setRallies(data); });
    fetchPhotoLocations().then(data => { if (data.length) setPhotoLocations(data); });
    fetchListings().then(data => { if (data.length) setMarket(data); });
    fetchClubs().then(data => { if (data.length) setClubs(data); });
  }, []);

  // Fetch user-specific data when logged in
  useEffect(() => {
    if (!user) return;
    fetchGarage(user.id).then(data => { if (data.length) setGarage(data); });
    fetchProfile(user.id).then(data => { if (data) setProfile(data); });
    fetchUserMemberships(user.id).then(ids => { if (ids.length) setJoinedClubs(ids); });
  }, [user?.id]);

  return <>{children}</>;
}
