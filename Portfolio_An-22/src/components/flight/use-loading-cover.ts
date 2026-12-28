import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { COVER_LIMIT } from "./loading-cover";

/** Time for the text columns to take their places behind the cover. */
const SETTLE = 400;
const FADE = 500;

/**
 * Takes the cover down once the scene is live, or the stills are all there will be. A scene that takes too
 * long gives way to the stills (`late`), and changes over under the cover when it does arrive.
 */
export function useLoadingCover(running: boolean, ready: boolean, show: () => void) {
  const [late, setLate] = useState(false);
  const swap = useRef(0);
  const root = () => document.documentElement.dataset;

  // Coming back to the page from another one: the script in <head> does not run again.
  useLayoutEffect(() => () => void delete root().loading, []);

  useEffect(() => {
    if (!running || ready) return;
    const timer = setTimeout(() => setLate(true), COVER_LIMIT * 1000);
    return () => clearTimeout(timer);
  }, [running, ready]);

  useEffect(() => {
    if (late && !ready) delete root().loading;
  }, [late, ready]);

  useEffect(() => {
    if (!ready || root().loading === undefined) return;
    let gone: ReturnType<typeof setTimeout>;
    const lift = setTimeout(() => {
      // Again: going live may have moved what the link points at.
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      document.documentElement.style.setProperty("--loaded", "1");
      root().loading = "out";
      gone = setTimeout(() => delete root().loading, FADE);
    }, SETTLE);
    return () => {
      clearTimeout(lift);
      clearTimeout(gone);
    };
  }, [ready]);

  useEffect(() => () => clearTimeout(swap.current), []);

  /** The scene has drawn: show it at once, or behind a cover that fades in first. */
  const onReady = () => {
    if (!late) return show();
    if (swap.current) return;
    root().loading = "swap";
    swap.current = window.setTimeout(show, 300);
  };

  return { late, onReady };
}
