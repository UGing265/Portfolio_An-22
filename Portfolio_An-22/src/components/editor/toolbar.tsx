"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useState } from "react";
import { ICONS, toolGroups, type Actions } from "./toolbar-items";

/** One stop for Tab; the arrow keys move between the buttons. */
export function Toolbar({ editor, disabled, ...actions }: { editor: Editor; disabled: boolean } & Actions) {
  const [current, setCurrent] = useState(0);
  const groups = toolGroups(editor, actions);
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      groups.flatMap(([, tools]) => tools.map((tool) => `${tool.pressed ? Number(tool.pressed(e)) : "-"}${tool.off?.(e) ? "x" : ""}`)),
  });

  function move(event: React.KeyboardEvent<HTMLDivElement>) {
    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: buttons.length - 1 }[event.key];
    if (at < 0 || to === undefined) return;
    event.preventDefault();
    buttons[(to + buttons.length) % buttons.length].focus();
  }

  let index = 0;
  return (
    <div role="toolbar" aria-label="Định dạng" onKeyDown={move} className="flex gap-1 p-1 max-md:overflow-x-auto md:flex-wrap">
      {groups.map(([group, tools]) => (
        <div key={group} role="group" aria-label={group} className="flex gap-0.5 border-r border-night/15 pr-1 last:border-0">
          {tools.map((tool) => {
            const at = index++;
            const pressed = tool.pressed ? state[at].startsWith("1") : undefined;
            const off = state[at].endsWith("x");
            return (
              <button
                key={tool.icon}
                type="button"
                aria-label={tool.label}
                aria-keyshortcuts={tool.keys}
                title={tool.keys ? `${tool.label} (${tool.keys.replace("Control", "Ctrl")})` : tool.label}
                aria-pressed={pressed}
                // Not `disabled`: the arrow keys must still be able to pass over it.
                aria-disabled={off || disabled}
                tabIndex={at === current ? 0 : -1}
                onFocus={() => setCurrent(at)}
                // A mouse click leaves the caret where it is, so typing goes on at once.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => !off && !disabled && tool.run()}
                className={`press press-fast grid size-9 shrink-0 cursor-pointer place-items-center rounded aria-disabled:cursor-default aria-disabled:opacity-35 ${pressed ? "bg-cobalt text-white" : "hover:bg-night/10"}`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]">
                  <path d={ICONS[tool.icon]} />
                </svg>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
