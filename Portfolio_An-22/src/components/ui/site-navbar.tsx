"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

/** True once the first section has scrolled under the bar. Measured, because its `svh` height can differ from `innerHeight`. */
const pastFirstScreen = () => (document.querySelector("main > section")?.getBoundingClientRect().bottom ?? Infinity) <= 65;

export function SiteNavbar() {
  const scrolled = useSyncExternalStore(subscribe, pastFirstScreen, () => false);
  const path = usePathname();
  const clear = path === "/" && !scrolled;

  // The scene explorer fills the window and has its own bar.
  if (path === "/xem-canh") return null;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-10 h-16 border-b px-6 transition-colors duration-200 ${
        clear ? "border-transparent text-fuselage" : "border-night/15 bg-fuselage text-night"
      }`}
    >
      <nav aria-label={site.navLabel} className="mx-auto flex h-full max-w-5xl items-center justify-between">
        <Link href="/" className="font-display text-2xl font-bold tracking-wider">
          {site.name}
        </Link>
        <ul className="flex gap-5">
          {site.nav.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={`block py-2 underline-offset-4 hover:underline ${clear ? "" : "text-cobalt"}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
