import { inHold } from "./cargo";
import { holdUi } from "./hold-ui";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef } from "react";
import { clearFade, fadeText, textColumns } from "./fade-text";
import { flypast, glide, progressAt, type Flight, type Point } from "./flight-motion";
import { MOTION, shotAt } from "./framing";

/** Scroll positions at which each chapter rests under the navbar. */
function chapterPoints(navbar: number) {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const points: Point[] = [];
  const restOf = (element: Element) =>
    Math.min(end, element.getBoundingClientRect().top + window.scrollY - navbar);
  // The shot stays through the room left for its text (shots.css).
  const linger = (element: Element, scroll: number, progress: number) => {
    const spare = parseFloat(getComputedStyle(element).marginBottom);
    if (spare > 0) points.push({ scroll: Math.min(end, scroll + spare), progress });
  };
  document.querySelectorAll("main > section").forEach((section, i) => {
    const rest = i === 0 ? 0 : restOf(section);
    const progress = Number((section as HTMLElement).dataset.progress ?? i);
    points.push({ scroll: rest, progress });
    linger(section.querySelector(":scope > [data-hold]") ?? section, rest, progress);
    // Screens and markers inside a chapter say where the flight is when they reach the top.
    const screens = section.querySelectorAll<HTMLElement>("[data-progress]");
    screens.forEach((screen) => {
      points.push({ scroll: restOf(screen), progress: Number(screen.dataset.progress) });
      linger(screen, restOf(screen), Number(screen.dataset.progress));
    });
    // Any other chapter taller than the screen holds its shot until its end comes into view.
    const leaving = Math.min(end, rest + section.getBoundingClientRect().height - (window.innerHeight - navbar));
    if (i > 0 && !screens.length && leaving > rest + 1) points.push({ scroll: leaving, progress });
  });
  return points;
}

/** Writes where the page is into a ref. It never moves the page. `advance` eases the scene there, once a frame. */
export function useScrollFlight() {
  const flight = useRef<Flight>({ target: 0, progress: -1, calm: false, pass: 0, time: 0, shot: shotAt(0) });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const navbar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    let points = chapterPoints(navbar);
    let columns = textColumns();
    const write = () => {
      flight.current.target = progressAt(window.scrollY, points);
      fadeText(columns, navbar);
    };
    // Tab to a faded link brings the page to where its text is whole.
    const reveal = ({ target }: FocusEvent) => {
      const link = target as HTMLElement;
      const rest = columns.find(({ column }) => column.contains(link))?.rest;
      if (rest && link.matches(":focus-visible") && (window.scrollY < rest.from || window.scrollY > rest.to))
        window.scrollTo({ top: rest.from, behavior: "instant" });
    };
    document.addEventListener("focusin", reveal);
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: write,
      onRefresh: () => {
        clearFade(columns);
        points = chapterPoints(navbar);
        columns = textColumns();
        write();
      },
    });
    // Fonts and the live layout change chapter heights without a window resize.
    const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
    observer.observe(document.body);
    // Going live pins the text, without resizing anything.
    const live = new MutationObserver(() => ScrollTrigger.refresh(true));
    live.observe(document.body, { subtree: true, attributeFilter: ["data-live"] });
    write();
    return () => {
      observer.disconnect();
      live.disconnect();
      document.removeEventListener("focusin", reveal);
      trigger.kill();
      clearFade(columns);
    };
  }, []);

  const advance = useCallback((delta: number, calm: boolean) => {
    const state = flight.current;
    const first = state.progress < 0;
    // The first frame jumps there: a reload in mid-page must not replay the flight.
    state.progress = first ? state.target : glide(state.progress, state.target, Math.min(delta, 0.1));
    state.calm = calm;
    // The flypast runs on the clock once the scroll reaches it, and runs back faster when the page does.
    // Loaded past it, the page shows the smoke still hanging.
    const due = !calm && state.progress >= MOTION.pass.at - 1e-3;
    const step = Math.min(delta, 0.05);
    const { seconds } = MOTION.pass;
    state.time += step;
    if (first) state.pass = due ? seconds + 1.5 : 0;
    else if (due) state.pass += step;
    else state.pass = Math.max(0, Math.min(seconds, state.pass) - 3 * step);
    // The closing headline waits for the pass, the camera and the smoke (shots.css).
    document.querySelector("[data-finale]")?.toggleAttribute("data-waiting", !calm && state.pass < MOTION.pass.headline);
    // The glide to an opened crate runs on the clock.
    holdUi.zoom += ((holdUi.open >= 0 ? 1 : 0) - holdUi.zoom) * (1 - Math.exp(-6 * step));
    const shot = flypast(shotAt(state.progress, calm), state.pass, state.time);
    state.shot = inHold(shot, state.progress, state.time, calm, { crate: holdUi.near, amount: holdUi.zoom });
    return state.shot;
  }, []);

  return { flight, advance };
}
