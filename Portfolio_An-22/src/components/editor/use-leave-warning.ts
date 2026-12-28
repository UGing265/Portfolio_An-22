import { useRouter } from "next/navigation";
import { useEffect, type RefObject } from "react";
import type { Question } from "@/components/admin/confirm-dialog";

const QUESTION: Question = { title: "Rời trang?", text: "Bài có thay đổi chưa lưu. Rời trang là mất các thay đổi.", yes: "Rời trang" };

/** Asks before unsaved writing is lost by closing, reloading or following a link. */
export function useLeaveWarning(dirty: RefObject<boolean>, ask: (question: Question) => Promise<boolean>) {
  const router = useRouter();
  useEffect(() => {
    const unload = (event: BeforeUnloadEvent) => {
      if (dirty.current) event.preventDefault();
    };
    // Next's links do not unload the page, so catch the click before they see it.
    const click = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.("a[href]");
      // A modified click opens another tab, and nothing is lost.
      if (!link || !dirty.current || event.button || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const href = link.getAttribute("href")!;
      if (link.closest(".ProseMirror, [data-preview]") || href.startsWith("#")) return;
      event.preventDefault();
      event.stopPropagation();
      void ask(QUESTION).then((leave) => {
        if (!leave) return;
        dirty.current = false;
        router.push(href);
      });
    };
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty, ask, router]);
}
