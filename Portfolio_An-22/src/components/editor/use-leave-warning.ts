import { useEffect, type RefObject } from "react";

const QUESTION = "Bài có thay đổi chưa lưu. Rời trang và bỏ các thay đổi?";

/** Asks before unsaved writing is lost by closing, reloading or following a link. */
export function useLeaveWarning(dirty: RefObject<boolean>) {
  useEffect(() => {
    const unload = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    // Next's links do not unload the page, so catch the click before they see it.
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      if (!link || !dirty.current || link.closest(".ProseMirror") || link.getAttribute("href")!.startsWith("#")) return;
      if (!window.confirm(QUESTION)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);
}
