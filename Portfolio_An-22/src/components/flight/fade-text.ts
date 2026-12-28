import { textOpacity } from "./flight-motion";
import { WIDE_QUERY } from "./framing";

/** `rest` is set while the column holds its place on screen: the scroll range its shot rests in. */
type TextColumn = { column: HTMLElement; screen: HTMLElement; rest?: { from: number; to: number } };

/** Screen heights of scroll the fade takes: a quick one in, a slow one out. */
const [FADE_IN, FADE_OUT] = [0.2, 0.4];

/** The columns without a background of their own, and the screen each one rests in. */
export function textColumns(): TextColumn[] {
  return [...document.querySelectorAll<HTMLElement>('main > section [data-column=""]')].map((column) => ({
    column,
    screen: column.closest<HTMLElement>("[data-slide], div[data-progress], section")!,
  }));
}

/** Fixes the column where it sits when its screen rests; its parent keeps the room it took. */
function pin(text: TextColumn, navbar: number) {
  const { column, screen } = text;
  const box = column.getBoundingClientRect();
  const base = screen.matches("[data-slide]") ? screen.firstElementChild! : screen;
  const offset = box.top - base.getBoundingClientRect().top;
  const { top, height } = screen.getBoundingClientRect();
  const from = Math.max(0, top + window.scrollY - navbar);
  // The room shots.css leaves after the screen: a whole screen of scroll fully visible, then the fade.
  const spare = parseFloat(getComputedStyle(screen).marginBottom);
  text.rest = { from, to: from + Math.max(0, height - (window.innerHeight - navbar), spare - FADE_OUT * window.innerHeight) };
  column.parentElement!.style.height = `${box.height}px`;
  column.dataset.pinned = "";
  Object.assign(column.style, { position: "fixed", margin: "0", left: `${box.left}px`, width: `${box.width}px` });
  column.style.top = `${top + window.scrollY - from + offset}px`;
}

function unpin(text: TextColumn) {
  const { column } = text;
  delete text.rest;
  delete column.dataset.pinned;
  column.parentElement!.style.removeProperty("height");
  for (const name of ["position", "margin", "left", "width", "top", "pointer-events"]) column.style.removeProperty(name);
}

/**
 * Wide screens with the live scene: the text fades where it stands. Narrow ones: it scrolls and fades out
 * before the aircraft (stills.css), and a fading link cannot be clicked or focused.
 */
export function fadeText(columns: TextColumn[], navbar: number) {
  const wide = window.matchMedia(WIDE_QUERY).matches;
  const still = !document.querySelector("[data-live]") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const { innerWidth: width, innerHeight: height, scrollY } = window;
  const placed: HTMLElement[] = [];
  for (const text of columns) {
    const { column, screen } = text;
    let opacity = 1;
    if (wide && !still) {
      if (!text.rest) {
        // Taking its place is not a fade: with the transition on, every chapter would flash over the first one.
        column.style.transition = "none";
        placed.push(column);
        pin(text, navbar);
      }
      const { from, to } = text.rest!;
      opacity = Math.max(0, 1 - Math.max((from - scrollY) / FADE_IN, (scrollY - to) / FADE_OUT, 0) / height);
      // Faded text cannot be clicked. Tab still reaches it (use-scroll-flight.ts brings it back).
      column.style.pointerEvents = opacity < 0.5 ? "none" : "";
    } else {
      if (text.rest) unpin(text);
      if (!wide) {
        // Read each time: going live moves the text within its screen without resizing anything.
        const { top } = column.getBoundingClientRect();
        const offset = top - screen.getBoundingClientRect().top;
        const restTop = screen.matches("[data-first]") ? offset : offset + navbar;
        opacity = textOpacity(top / height, restTop / height, width / height);
      }
    }
    column.style.setProperty("--fade", String(opacity));
    for (const link of column.querySelectorAll("a")) link.inert = !text.rest && opacity < 0.99;
  }
  for (const column of placed) {
    // Reading it makes the browser take the value in before the transition is back.
    void getComputedStyle(column).opacity;
    column.style.removeProperty("transition");
  }
}

export function clearFade(columns: TextColumn[]) {
  for (const text of columns) {
    if (text.rest) unpin(text);
    text.column.style.removeProperty("--fade");
    for (const link of text.column.querySelectorAll("a")) link.inert = false;
  }
}
