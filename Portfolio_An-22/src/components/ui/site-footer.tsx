"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

// On a page with a dark ground (the same test as the header) the footer is dark too.
const link = "block py-1 text-cobalt underline-offset-4 hover:underline [body:has(>main>.bg-night)_&]:text-sky";

export function SiteFooter() {
  // /xem-canh carries the credit in its own bar.
  if (usePathname() === "/xem-canh") return null;

  return (
    // relative: else the 3D scene, inside an isolated main, is painted over it on the landing.
    <footer className="relative bg-fuselage px-6 py-6 [body:has(>main>.bg-night)_&]:border-t [body:has(>main>.bg-night)_&]:border-fuselage/25 [body:has(>main>.bg-night)_&]:bg-night">
      <nav aria-label={site.footerNavLabel} className="mx-auto max-w-5xl">
        <ul className="flex flex-wrap items-center gap-x-5">
          {site.reading.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={link}>
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a href={site.contact.href} className={link}>
              {site.contact.label}
            </a>
          </li>
          {/* The model's licence asks for credit: keep this link on every page that shows the aircraft. */}
          <li className="ml-auto">
            <Link href={site.credit.href} className="block py-1 text-sm text-steel underline-offset-4 hover:underline [body:has(>main>.bg-night)_&]:text-sky">
              {site.credit.label}
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
  );
}
