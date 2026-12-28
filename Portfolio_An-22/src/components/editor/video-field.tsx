"use client";

import { useState } from "react";
import { fieldClass, quietButton } from "./field";

/** A video post starts from its address; the video goes to the top of the body. */
export function VideoField({ present, disabled, add }: { present: boolean; disabled: boolean; add: (address: string) => Promise<string | null> }) {
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  async function send() {
    if (disabled) return;
    setError("");
    const problem = await add(address);
    if (problem) setError(problem);
    else setAddress("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-0 grow basis-60">
          Địa chỉ video YouTube
          <input
            value={address}
            spellCheck={false}
            onChange={(event) => setAddress(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              void send();
            }}
            className={fieldClass}
          />
        </label>
        <button type="button" disabled={disabled} onClick={send} className={quietButton}>
          Thêm video
        </button>
      </div>
      <p className="mt-1 text-sm text-steel">{present ? "Bài đã có video. Video trên cùng mở đầu bài." : "Chưa có video: chỉ lưu nháp hoặc riêng tư được."}</p>
      {error && (
        <p role="alert" className="mt-1 text-sm text-[#a4161a]">
          {error}
        </p>
      )}
    </div>
  );
}
