import { textOpacity, WIDE_QUERY } from "./framing";

type TextColumn = { column: HTMLElement; restTop: number };

/** The columns without a background of their own, and where each one's top is when its chapter is at rest. */
export function textColumns(navbar: number): TextColumn[] {
  return [...document.querySelectorAll<HTMLElement>('main > section [data-column=""]')].map((column) => {
    const section = column.closest("section")!;
    const restTop = column.getBoundingClientRect().top - section.getBoundingClientRect().top;
    return { column, restTop: section.matches("[data-first]") ? restTop : restTop + navbar };
  });
}

/** globals.css applies `--fade` on narrow screens only. A fading link cannot be clicked or focused. */
export function fadeText(columns: TextColumn[]) {
  const wide = window.matchMedia(WIDE_QUERY).matches;
  const { innerWidth: width, innerHeight: height } = window;
  for (const { column, restTop } of columns) {
    const opacity = wide
      ? 1
      : textOpacity(column.getBoundingClientRect().top / height, restTop / height, width / height);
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
