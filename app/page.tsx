"use client";
import dynamic from "next/dynamic";

const MapClient = dynamic(() => import("@/components/map/MapClient"), { ssr: false });

export default function MapPage() {
  return (
    <div style={{ position: "fixed", inset: 0, bottom: "86px" }}>
      <MapClient />
    </div>
  );
}
