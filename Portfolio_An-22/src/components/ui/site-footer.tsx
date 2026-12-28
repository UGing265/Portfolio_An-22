"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";

const linkClass = "text-cobalt underline underline-offset-4";

export function SiteFooter() {
  const { intro, model, license } = site.credit;

  // /xem-canh carries the credit in its own bar.
  if (usePathname() === "/xem-canh") return null;

  return (
    <footer className="bg-fuselage px-6 py-10">
      <nav aria-label={site.footerNavLabel} className="mx-auto mb-4 max-w-5xl">
        <ul className="flex flex-wrap gap-x-5">
          {site.reading.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={`block py-1 ${linkClass}`}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mx-auto max-w-5xl">
        {intro}{" "}
        <a href={model.href} className={linkClass}>
          {model.label}
        </a>
        ,{" "}
        <a href={license.href} className={linkClass}>
          {license.label}
        </a>
        .
      </p>
    </footer>
  );
}
