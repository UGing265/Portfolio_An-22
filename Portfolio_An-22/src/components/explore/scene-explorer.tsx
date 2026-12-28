"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { explore, type ViewId } from "@/content/explore";
import { site } from "@/content/site";
import { FailureBoundary, hasWebgl, REDUCED_MOTION, subscribeReducedMotion } from "../flight/flight-stage";
import { lookForHour, type LookName } from "../flight/look-hours";
import { LOOKS } from "../flight/looks";
import { StaticFlight } from "../flight/static-flight";

const ExploreCanvas = dynamic(() => import("./explore-canvas"), { ssr: false });

const reducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
const never = () => () => {};

type LookChoice = LookName | "hour";

/** ?look= picks a look; otherwise the page follows the hour. */
function choiceFromAddress(): LookChoice {
  const name = new URLSearchParams(window.location.search).get("look");
  return name && Object.hasOwn(LOOKS, name) ? (name as LookName) : "hour";
}

// The ring is light because the pressed button's own colour is dark, like the bar behind it.
const button = "press min-h-11 rounded px-3 text-sm focus-visible:outline-fuselage";

type ChoiceProps<T extends string> = {
  label: string;
  options: readonly { id: T; label: string }[];
  current: string;
  onPick: (id: T) => void;
};

function Choice<T extends string>({ label, options, current, onPick }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap justify-center gap-1">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === current}
          onClick={() => onPick(option.id)}
          className={`${button} ${option.id === current ? "bg-sky text-night" : "bg-fuselage/10"}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SceneExplorer() {
  // null until the browser answers, so the server never renders the "no 3D" message.
  const webgl = useSyncExternalStore(never, hasWebgl, () => null);
  const still = useSyncExternalStore(subscribeReducedMotion, reducedMotion, () => false);
  const fromAddress = useSyncExternalStore(never, choiceFromAddress, () => "hour" as const);
  const [picked, setLook] = useState<LookChoice | null>(null);
  // Read once: the look does not change while the page is open.
  const [hour] = useState(() => new Date().getHours());
  const [view, setView] = useState<{ id: ViewId }>({ id: "all" });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);

  const choice = picked ?? fromAddress;
  const look = choice === "hour" ? lookForHour(hour) : choice;
  // The still picture follows <html data-look>; give it back so the landing keeps the hour's look.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.dataset.look;
    root.dataset.look = look;
    return () => {
      root.dataset.look = before;
    };
  }, [look]);

  const running = webgl === true && !failed;
  const unavailable = webgl === false || failed;

  return (
    <div className="fixed inset-0 overflow-hidden bg-night text-fuselage">
      <h1 className="sr-only">{explore.title}</h1>
      <StaticFlight hidden={running && ready} />
      {running && (
        <FailureBoundary onFail={onFail}>
          <div className={`absolute inset-0 cursor-grab active:cursor-grabbing ${ready ? "" : "opacity-0"}`}>
            <ExploreCanvas look={LOOKS[look]} view={view} still={still} onReady={onReady} onFail={onFail} />
          </div>
        </FailureBoundary>
      )}
      <section
        aria-label={explore.barLabel}
        className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-night/80 p-3 text-center short:gap-1 short:p-1"
      >
        {unavailable && <p role="status">{explore.noWebgl}</p>}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {running && (
            <>
              <Choice label={explore.lookLabel} options={explore.looks} current={choice} onPick={setLook} />
              <Choice
                label={explore.viewLabel}
                options={explore.views}
                current={view.id}
                onPick={(id) => setView({ id })}
              />
            </>
          )}
          <Link href="/" className={`${button} flex items-center underline underline-offset-4`}>
            {explore.back}
          </Link>
        </div>
        {/* About the mouse, so left out on touch screens. */}
        {running && <p className="text-sm leading-snug pointer-coarse:hidden">{explore.hint}</p>}
        {/* The model's licence asks for credit wherever it is shown. */}
        <p className="text-xs leading-snug">
          {site.credit.intro}{" "}
          <a href={site.credit.model.href} className="underline">
            {site.credit.model.label}
          </a>
          ,{" "}
          <a href={site.credit.license.href} className="underline">
            {site.credit.license.label}
          </a>
          .
        </p>
      </section>
    </div>
  );
}
