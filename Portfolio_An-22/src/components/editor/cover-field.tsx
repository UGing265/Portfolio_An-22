"use client";

import { useRef } from "react";
import { MAX } from "@/lib/admin/post-state";
import { fieldClass, quietButton } from "./field";

type Props = {
  url: string | null;
  alt: string;
  disabled: boolean;
  onPick: (file: File) => void;
  onRemove: () => void;
  onAlt: (alt: string) => void;
};

/** The picture as the blog's 16:10 frame shows it. */
export function CoverField({ url, alt, disabled, onPick, onRemove, onAlt }: Props) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <fieldset>
      <legend>Ảnh bìa</legend>
      <div className="mt-1 grid aspect-[16/10] place-items-center overflow-hidden rounded border border-night/25 bg-night text-sm text-fuselage">
        {url === null ? (
          <p className="px-4 text-center">Chưa có ảnh bìa. Blog sẽ dùng ảnh đầu tiên trong bài, nếu có.</p>
        ) : url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={alt || "Ảnh bìa"} className="size-full object-cover" />
        ) : (
          <p>Không xem trước được ảnh này.</p>
        )}
      </div>
      <p className="mt-1 text-sm text-steel">Nên dùng 1600×1000</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={disabled} onClick={() => file.current!.click()} className={quietButton}>
          {url === null ? "Tải ảnh bìa" : "Thay ảnh"}
        </button>
        {url !== null && (
          <button type="button" disabled={disabled} onClick={onRemove} className={quietButton}>
            Gỡ ảnh
          </button>
        )}
      </div>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        aria-label="Tệp ảnh bìa"
        onChange={(event) => {
          const picked = event.target.files?.[0];
          event.target.value = "";
          if (picked) onPick(picked);
        }}
      />
      {url !== null && (
        <label className="mt-3 block">
          Mô tả ảnh bìa
          <input value={alt} maxLength={MAX.alt} onChange={(event) => onAlt(event.target.value)} className={fieldClass} />
        </label>
      )}
    </fieldset>
  );
}
