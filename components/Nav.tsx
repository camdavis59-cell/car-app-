"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Map, CalendarDays, Rss, ShoppingBag, User } from "lucide-react";

const NAV = [
  { href: "/",        label: "MAP",     icon: Map          },
  { href: "/events",  label: "EVENTS",  icon: CalendarDays },
  { href: "/feed",    label: "FEED",    icon: Rss          },
  { href: "/market",  label: "MARKET",  icon: ShoppingBag  },
  { href: "/profile", label: "PROFILE", icon: User         },
];

const EVENTS_PATHS  = ["/events", "/rally", "/clubs"];
const PROFILE_PATHS = ["/profile", "/garage", "/messages", "/auth"];

export default function Nav() {
  const path = usePathname();

  function isActive(href: string) {
    if (href === "/") return path === "/";
    if (href === "/events")  return EVENTS_PATHS.some(p => path === p || path.startsWith(p + "/"));
    if (href === "/market")  return path === "/market" || path.startsWith("/market/");
    if (href === "/profile") return PROFILE_PATHS.some(p => path === p || path.startsWith(p + "/"));
    if (href === "/feed")    return path === "/feed" || path.startsWith("/feed/");
    return false;
  }

  return (
    <nav
      className="sticky bottom-0 z-50 flex"
      style={{
        height: "86px",
        background: "rgba(10,15,31,0.96)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderTop: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      {NAV.map(({ href, label, icon: Icon }) => {
        const on = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            className="flex-1 flex flex-col items-center justify-center gap-1.5 relative pt-2"
            style={{ textDecoration: "none" }}
          >
            {/* Active bar on top */}
            {on && (
              <div
                className="absolute top-0 rounded-b-full"
                style={{
                  width: "28px",
                  height: "3px",
                  background: "linear-gradient(100deg,#ff4f6d,#ff7a3d 55%,#ffc25c)",
                }}
              />
            )}
            <Icon
              size={20}
              strokeWidth={on ? 2.2 : 1.6}
              style={{ color: on ? "#f5f1ea" : "#5d6789" }}
            />
            <span
              style={{
                fontFamily: "'Barlow Condensed', sans-serif",
                fontWeight: 700,
                fontSize: "10px",
                letterSpacing: "0.1em",
                color: on ? "#f5f1ea" : "#5d6789",
              }}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
