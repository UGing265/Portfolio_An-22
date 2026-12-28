import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef } from "react";
import { clearFade, fadeText, textColumns } from "./fade-text";
import { LAST_CHAPTER, progressAt, shotAt, type Flight, type Point } from "./framing";

const EASE = 7; // how quickly the scene catches up with the scroll, per second

/** Scroll positions at which each chapter rests under the navbar. */
function chapterPoints(navbar: number) {
  const end = document.documentElement.scrollHeight - window.innerHeight;
  const points: Point[] = [];
  const restOf = (element: Element) =>
    Math.min(end, element.getBoundingClientRect().top + window.scrollY - navbar);
  document.querySelectorAll("main > section").forEach((section, i) => {
    const rest = i === 0 ? 0 : restOf(section);
    points.push({ scroll: rest, progress: Math.min(i, LAST_CHAPTER) });
    // Screens inside a chapter (the projects) say where the flight is when they rest.
    const screens = section.querySelectorAll<HTMLElement>("[data-progress]");
    screens.forEach((screen) => points.push({ scroll: restOf(screen), progress: Number(screen.dataset.progress) }));
    // Any other chapter taller than the screen holds its shot until its end comes into view.
    const leaving = Math.min(end, rest + section.getBoundingClientRect().height - (window.innerHeight - navbar));
    if (i > 0 && !screens.length && leaving > rest + 1) points.push({ scroll: leaving, progress: Math.min(i, LAST_CHAPTER) });
  });
  return points;
}

/** Writes where the page is into a ref. It never moves the page. `advance` eases the scene there, once a frame. */
export function useScrollFlight() {
  const flight = useRef<Flight>({ target: 0, progress: -1, shot: shotAt(0) });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const navbar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    let points = chapterPoints(navbar);
    let columns = textColumns();
    const write = () => {
      flight.current.target = progressAt(window.scrollY, points);
      fadeText(columns, navbar);
    };
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: write,
      onRefresh: () => {
        points = chapterPoints(navbar);
        columns = textColumns();
        write();
      },
    });
    // Fonts and the live layout change chapter heights without a window resize.
    const observer = new ResizeObserver(() => ScrollTrigger.refresh(true));
    observer.observe(document.body);
    write();
    return () => {
      observer.disconnect();
      trigger.kill();
      clearFade(columns);
    };
  }, []);

  const advance = useCallback((delta: number) => {
    const state = flight.current;
    // The first frame jumps there: a reload in mid-page must not replay the flight.
    const gap = state.target - state.progress;
    const next =
      state.progress < 0 || Math.abs(gap) < 1e-4 ? state.target : state.progress + gap * (1 - Math.exp(-EASE * delta));
    if (next !== state.progress) state.shot = shotAt((state.progress = next));
    return state.shot;
  }, []);

  return { flight, advance };
}
