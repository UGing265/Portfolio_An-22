"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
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
const atTop = () => window.scrollY < 8;

const pastFirstScreen = () => (document.querySelector("main > section")?.getBoundingClientRect().bottom ?? Infinity) <= 65;

export function SiteNavbar() {
  const scrolled = useSyncExternalStore(subscribe, pastFirstScreen, () => false);
  const top = useSyncExternalStore(subscribe, atTop, () => true);
  const path = usePathname();
  const clear = path === "/" && !scrolled;

  // A jump to a #hash by the browser leaves a history entry without the router's state, and "back" to it
  // would then keep the other page on screen. Copy the state over, for every such link.
  useEffect(() => {
    const keepState = (event: MouseEvent) => {
      if (!(event.target as Element).closest('a[href^="#"]')) return;
      const { state } = window.history;
      // After the jump, which the browser does as the click's default action.
      setTimeout(() => window.history.replaceState(state, ""));
    };
    document.addEventListener("click", keepState);
    return () => document.removeEventListener("click", keepState);
  }, []);

  // The scene explorer fills the window and has its own bar.
  if (path === "/xem-canh") return null;

  return (
    // Over the live scene, stills.css makes the bar dark, and clear only while `data-top`.
    <header
      data-top={top || undefined}
      className={`fixed inset-x-0 top-0 z-10 h-16 border-b px-6 transition-colors duration-200 ${
        clear ? "border-transparent text-fuselage" : "border-night/15 bg-fuselage text-night"
      }`}
    >
      <nav aria-label={site.navLabel} className="mx-auto flex h-full max-w-5xl flex-col justify-center sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          onClick={() => path === "/" && window.scrollTo(0, 0)}
          className="self-start font-display text-2xl font-bold leading-7 tracking-wider sm:self-auto"
        >
          {site.name}
        </Link>
        {/* Phones: a second row, so all four links fit. */}
        <ul className="flex justify-between gap-3 text-sm sm:gap-5 sm:text-[17px]">
          {site.nav.map(({ href, label }) => {
            // Next's router ignores a jump to a hash on the current page (same hash again, or a query in the
            // address) and keeps it pending, so the next page does not scroll either. The browser does it right.
            const Anchor = path === "/" && href.startsWith("/#") ? "a" : Link;
            return (
              <li key={href}>
                <Anchor
                  href={Anchor === "a" ? href.slice(1) : href}
                  className={`block whitespace-nowrap py-1 underline-offset-4 sm:py-2 hover:underline ${clear ? "" : "text-cobalt"}`}
                >
                  {label}
                </Anchor>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
