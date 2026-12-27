import Image from "next/image";
import { flight } from "@/content/flight";

/** A render of the 3D scene: shown first, and kept when 3D cannot or should not run. */
export function StaticFlight({ hidden }: { hidden: boolean }) {
  return (
    <Image
      src="/images/an-22-runway.webp"
      alt={flight.imageAlt}
      fill
      preload
      unoptimized
      className={`object-cover ${hidden ? "invisible" : ""}`}
    />
  );
}
