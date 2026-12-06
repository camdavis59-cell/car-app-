import type { Metadata } from "next";
import "./globals.css";
import Nav from "@/components/Nav";
import { AuthProvider } from "@/lib/auth";
import DataProvider from "@/lib/DataProvider";

export const metadata: Metadata = {
  title: "Drive 59",
  description: "The home base for car culture in Miami",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Drive 59",
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;0,800;1,700;1,800&family=Barlow:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" />
        <meta name="theme-color" content="#0a0f1f" />
      </head>
      <body style={{ background: "#04060d", minHeight: "100dvh", display: "flex", justifyContent: "center" }}>
        <AuthProvider>
          <DataProvider>
            <div style={{ width: "100%", maxWidth: "430px", minHeight: "100dvh", background: "#0a0f1f", position: "relative", display: "flex", flexDirection: "column" }}>
              <main style={{ flex: 1, overflowX: "hidden" }}>{children}</main>
              <Nav />
            </div>
          </DataProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
