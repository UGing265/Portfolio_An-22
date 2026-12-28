"use client";

/** The row of strips. With more than fit, it scrolls sideways; a strip that widens under the keyboard stays in view. */
export function LotRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <ul
      aria-label={label}
      className="lots"
      onTransitionEnd={({ target, propertyName }) => {
        const lot = target as Element;
        if (propertyName === "flex-basis" && lot.matches(":has(:focus-visible)")) {
          lot.scrollIntoView({ block: "nearest", inline: "nearest" });
        }
      }}
    >
      {children}
    </ul>
  );
}
