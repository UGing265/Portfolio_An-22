"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type MouseEvent, type RefObject } from "react";
import { projects } from "@/content/projects";
import { ProjectArt } from "./hold-hud";

type HoldOverviewProps = {
  index: number;
  from: RefObject<DOMRect | null>;
  onGo: (index: number) => void;
  onClose: (index: number) => void;
};

const Icon = ({ path }: { path: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={path} />
  </svg>
);

const move = (from: DOMRect, to: DOMRect) =>
  `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width})`;

/** One project large and sharp over the darkened hold. A native dialog: Escape and the focus trap come with it. */
export function HoldOverview({ index, from, onGo, onClose }: HoldOverviewProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const picture = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const project = projects[index];
  const href = `/projects/${project.slug}`;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  // The picture comes forward out of the hologram.
  useLayoutEffect(() => {
    const frame = picture.current;
    if (!frame) return;
    // The frame has no width until its picture has arrived.
    const box = frame.getBoundingClientRect();
    const start = from.current?.width && box.width ? move(from.current, box) : "scale(0.92)";
    frame.animate([{ transform: start, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [index, from]);

  /** The picture grows over the screen, then the detail page. A modified click stays a plain link. */
  const enter = (event: MouseEvent) => {
    const frame = picture.current;
    if (!frame || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const box = frame.getBoundingClientRect();
    const scale = Math.min(window.innerWidth / box.width, window.innerHeight / box.height);
    const to = `translate(${window.innerWidth / 2 - box.x - box.width / 2}px, ${window.innerHeight / 2 - box.y - box.height / 2}px) scale(${scale})`;
    frame.style.zIndex = "1";
    frame.animate([{ transform: "none" }, { transform: to }], { duration: 420, easing: "ease-in-out", fill: "forwards" }).onfinish = () => router.push(href);
  };

  const around = (by: number) => (index + by + projects.length) % projects.length;
  const neighbour = (by: number) => projects[around(by)];
  const step = (by: number) => onGo(around(by));
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className="overview"
      aria-labelledby="overview-title"
      onClose={() => onClose(index)}
      // Scrolling on goes back to the flight: nothing is ever locked.
      onWheel={close}
      onTouchMove={close}
      onClick={(event) => event.target === event.currentTarget && close()}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      <div ref={picture} className="overview-art">
        {/* A pointer shortcut; the keyboard has the link below. */}
        <div onClick={enter} className="cursor-pointer">
          <ProjectArt project={project} sizes="60vw" />
        </div>
      </div>
      <div className="overview-text">
        <h3 id="overview-title" className="font-display text-5xl font-bold leading-tight">
          {project.title}
        </h3>
        {project.badge && <p className="w-fit rounded border border-current px-2 font-mono text-sm">{project.badge}</p>}
        <p>{project.summary}</p>
        <p>{project.shortRole}</p>
        {project.stack && <p className="font-mono text-sm">{project.stack}</p>}
        <div className="flex flex-wrap gap-3">
          <Link href={href} onClick={enter} className="primary-button inline-flex min-h-11 items-center rounded px-5 font-semibold">
            Xem chi tiết
          </Link>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded border border-current px-5 font-semibold hover:underline">
              GitHub
            </a>
          )}
          {project.website && (
            <a href={project.website} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded border border-current px-5 font-semibold hover:underline">
              Mở website
            </a>
          )}
        </div>
      </div>
      <button type="button" onClick={close} className="overview-control overview-close" aria-label="Đóng">
        <Icon path="M6 6l12 12M18 6L6 18" />
      </button>
      {([-1, 1] as const).map((by) => (
        <button
          key={by}
          type="button"
          onClick={() => step(by)}
          className={`overview-control ${by < 0 ? "overview-prev" : "overview-next"}`}
          aria-label={by < 0 ? "Dự án trước" : "Dự án sau"}
        >
          <Icon path={by < 0 ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
          <span aria-hidden>{neighbour(by).title}</span>
        </button>
      ))}
      <p className="overview-count">
        {index + 1} / {projects.length}
      </p>
    </dialog>
  );
}
