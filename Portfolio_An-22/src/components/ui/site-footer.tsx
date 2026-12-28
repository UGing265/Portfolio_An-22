"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

export function SiteFooter() {
  // /xem-canh carries the credit in its own bar.
  if (usePathname() === "/xem-canh") return null;

  return (
    <footer className="bg-fuselage px-6 py-6">
      <nav aria-label={site.footerNavLabel} className="mx-auto max-w-5xl">
        <ul className="flex flex-wrap items-center gap-x-5">
          {site.reading.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className="block py-1 text-cobalt underline-offset-4 hover:underline">
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a href={site.contact.href} className="block py-1 text-cobalt underline-offset-4 hover:underline">
              {site.contact.label}
            </a>
          </li>
          {/* The model's licence asks for credit: keep this link on every page that shows the aircraft. */}
          <li className="ml-auto">
            <Link href={site.credit.href} className="block py-1 text-sm text-steel underline-offset-4 hover:underline">
              {site.credit.label}
            </Link>
          </li>
        </ul>
      </nav>
    </footer>
  );
}
