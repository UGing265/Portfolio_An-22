"use client";

import { useState, type ComponentProps } from "react";
import { Notice, UNAVAILABLE_TEXT } from "@/components/reading/reading-page";
import { PostEditor } from "./post-editor";

/** The server may redraw the page after a save. If that redraw cannot read the post, the editor stays. */
export function EditorLoader({ data }: { data: ComponentProps<typeof PostEditor> | null }) {
  const [last, setLast] = useState(data);
  if (data && !last) setLast(data);
  const shown = data ?? last;
  return shown ? <PostEditor {...shown} /> : <Notice>{UNAVAILABLE_TEXT}</Notice>;
}
