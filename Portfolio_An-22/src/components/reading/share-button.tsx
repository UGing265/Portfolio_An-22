"use client";

import { useState, useSyncExternalStore } from "react";

const never = () => () => {};

/** The device's share sheet where there is one, else the link goes to the clipboard. Nothing third party. */
export function ShareButton({ title }: { title: string }) {
  // Without scripts the button could do nothing, so it is not there.
  const ready = useSyncExternalStore(never, () => true, () => false);
  const [said, setSaid] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href);
      setSaid("Đã chép link");
    } catch {
      setSaid("Chưa chép được, bạn chép từ thanh địa chỉ nhé");
    }
  }

  async function share() {
    setSaid("");
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title, url: location.href });
    } catch (error) {
      // Closing the sheet is not a failure.
      if ((error as Error).name !== "AbortError") await copy();
    }
  }

  if (!ready) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-4">
      <button type="button" onClick={share} className="wipe min-h-11 cursor-pointer rounded border border-fuselage/45 px-4 font-semibold hover:border-sky hover:text-sky">
        Chia sẻ
      </button>
      <span role="status" className="text-sm text-sky">
        {said}
      </span>
    </p>
  );
}
