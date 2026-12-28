"use client";

import { useRef, useState } from "react";
import { quietButton } from "@/components/editor/field";

export type Question = { title: string; text: string; yes: string };

/**
 * A yes or no question in a native dialog: `await ask(question)`. The browser traps the focus, closes on Escape
 * (which is "no") and gives the focus back to where it was. Render `dialog` once.
 */
export function useConfirm() {
  const ref = useRef<HTMLDialogElement>(null);
  const answer = useRef<(yes: boolean) => void>(null);
  const [question, setQuestion] = useState<Question>({ title: "", text: "", yes: "" });

  function ask(next: Question) {
    // One question at a time: swapping the words under the pointer could turn "leave" into "overwrite".
    if (ref.current!.open) return Promise.resolve(false);
    setQuestion(next);
    ref.current!.returnValue = "";
    ref.current!.showModal();
    return new Promise<boolean>((done) => (answer.current = done));
  }

  const dialog = (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby="confirm-text"
      onClose={() => answer.current?.(ref.current!.returnValue === "yes")}
      className="pop-dialog fixed inset-0 m-auto h-fit w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-night/20 bg-white p-6 text-night shadow-2xl backdrop:bg-night/60"
    >
      <h2 id="confirm-title" className="font-display text-3xl font-bold leading-[1.2] break-words">
        {question.title}
      </h2>
      <p id="confirm-text" className="mt-2 break-words">
        {question.text}
      </p>
      <form method="dialog" className="mt-6 flex flex-wrap justify-end gap-3">
        {/* First, so that Enter on an opened dialog says no. */}
        <button type="submit" value="no" className={quietButton}>
          Thôi
        </button>
        <button type="submit" value="yes" className="primary-button on-light cursor-pointer rounded px-4 py-2 font-semibold">
          {question.yes}
        </button>
      </form>
    </dialog>
  );

  return { ask, dialog };
}
