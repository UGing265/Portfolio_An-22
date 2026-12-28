"use client";

import { useState } from "react";
import { cleanTags, MAX } from "@/lib/admin/post-state";
import { fieldClass } from "./field";

type Props = { tags: string[]; used: string[]; change: (tags: string[]) => void };

/** Enter or a comma adds, Backspace in the empty field takes the last one back. */
export function TagInput({ tags, used, change }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  function add(typed: string[]) {
    const next = cleanTags([...tags, ...typed]);
    if (!next) return setError(`Nhiều nhất ${MAX.tags} thẻ, mỗi thẻ không quá ${MAX.tag} ký tự.`);
    setError("");
    setText("");
    if (next.length !== tags.length) change(next);
  }

  return (
    <div>
      <label className="block">
        Thẻ
        <input
          value={text}
          list="used-tags"
          placeholder="Gõ rồi bấm Enter"
          onChange={(event) => {
            const parts = event.target.value.split(",");
            if (parts.length > 1) add(parts);
            else setText(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              add([text]);
            } else if (event.key === "Backspace" && !text && tags.length) change(tags.slice(0, -1));
          }}
          onBlur={() => text.trim() && add([text])}
          className={fieldClass}
        />
      </label>
      <datalist id="used-tags">
        {used.filter((tag) => !tags.includes(tag)).map((tag) => (
          <option key={tag} value={tag} />
        ))}
      </datalist>
      {error && (
        <p role="alert" className="mt-1 text-sm text-[#a4161a]">
          {error}
        </p>
      )}
      <ul aria-label="Thẻ đã thêm" className="mt-2 flex flex-wrap gap-2 empty:hidden">
        {tags.map((tag) => (
          <li key={tag} className="flex max-w-full items-center rounded border border-night/25 bg-white pl-2">
            <span className="break-all">{tag}</span>
            <button type="button" aria-label={`Bỏ thẻ ${tag}`} onClick={() => change(tags.filter((item) => item !== tag))} className="press size-8 shrink-0 cursor-pointer text-steel hover:text-night">
              ✕
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
