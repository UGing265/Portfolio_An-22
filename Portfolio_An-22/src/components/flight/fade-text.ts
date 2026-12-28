import { textOpacity, WIDE_QUERY } from "./framing";

type TextColumn = { column: HTMLElement; screen: Element };

/** The columns without a background of their own, and the screen each one rests in. */
export function textColumns(): TextColumn[] {
  return [...document.querySelectorAll<HTMLElement>('main > section [data-column=""]')].map((column) => ({
    column,
    screen: column.closest("[data-slide], section")!,
  }));
}

/** globals.css applies `--fade` on narrow screens only. A fading link cannot be clicked or focused. */
export function fadeText(columns: TextColumn[], navbar: number) {
  const wide = window.matchMedia(WIDE_QUERY).matches;
  const { innerWidth: width, innerHeight: height } = window;
  for (const { column, screen } of columns) {
    let opacity = 1;
    if (!wide) {
      // Read each time: going live moves the text within its screen without resizing anything.
      const { top } = column.getBoundingClientRect();
      const offset = top - screen.getBoundingClientRect().top;
      const restTop = screen.matches("[data-first]") ? offset : offset + navbar;
      opacity = textOpacity(top / height, restTop / height, width / height);
    }
    column.style.setProperty("--fade", String(opacity));
    for (const link of column.querySelectorAll("a")) link.inert = opacity < 0.99;
  }
}

export function clearFade(columns: TextColumn[]) {
  for (const { column } of columns) {
    column.style.removeProperty("--fade");
    for (const link of column.querySelectorAll("a")) link.inert = false;
  }
}
