"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PICTURES, projects, type Project } from "@/content/projects";
import { HoldOverview } from "./hold-overview";
import { holdUi, openCrate } from "./hold-ui";

/** The project's picture, or a drawn wireframe for the one that has none yet. */
export function ProjectArt({ project, sizes }: { project: Project; sizes: string }) {
  const screen = project.images?.find((image) => image.src.endsWith(`/${PICTURES[project.slug]?.screen}.webp`));
  if (screen) return <Image src={screen.src} alt={screen.alt} width={screen.width} height={screen.height} sizes={sizes} />;
  return (
    <svg viewBox="0 0 160 90" role="img" aria-label="Bản vẽ khung: dự án đang làm dở, chưa có ảnh" className="wireframe">
      <path d="M8 45 H152 M80 8 L66 45 L80 82 L88 45 Z M136 30 L128 45 L136 60 M20 39 H120 Q150 45 120 51 H20 Z M0 20 H160 M0 70 H160 M40 0 V90 M120 0 V90" />
    </svg>
  );
}

/** Brings a project's point of the flight on screen: the camera follows the scroll to its crate. */
export function goTo(slug: string, behavior: ScrollBehavior = "smooth") {
  const top = document.getElementById(slug)?.getBoundingClientRect().top;
  if (top !== undefined) window.scrollTo({ top: top + window.scrollY - 64, behavior });
}

/** The crates' controls and holograms, in the page's own Tab order. Mounted only while the 3D flight runs. */
export function HoldHud() {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(-1);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  /** Where the hologram's picture was when clicked: the overview's picture grows out of it. */
  const from = useRef<DOMRect>(null);

  useEffect(() => {
    // The slot is server-rendered beside the projects; it is there by the time the canvas is.
    const frame = requestAnimationFrame(() => setSlot(document.getElementById("hold-hud")));
    const watch = ({ clientX, clientY }: PointerEvent) => {
      holdUi.pointer = [(clientX / window.innerWidth) * 2 - 1, 1 - (clientY / window.innerHeight) * 2];
    };
    window.addEventListener("pointermove", watch);
    return () => {
      window.removeEventListener("pointermove", watch);
      cancelAnimationFrame(frame);
      holdUi.open = holdUi.pointed = -1;
      holdUi.zoom = 0;
    };
  }, []);

  if (!slot) return null;

  const show = (index: number) => {
    openCrate(index);
    setOpen(index);
  };

  return createPortal(
    <>
      {projects.map((project, index) => (
        <div
          key={project.slug}
          className="crate"
          ref={(element) => {
            holdUi.anchors[index] = element;
          }}
          onPointerEnter={(event) => event.pointerType === "mouse" && (holdUi.pointed = index)}
          onPointerLeave={() => holdUi.pointed === index && (holdUi.pointed = -1)}
        >
          <button
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            aria-label={`${project.title}: mở tổng quan`}
            aria-haspopup="dialog"
            onFocus={(event) => {
              if (!event.currentTarget.matches(":focus-visible")) return;
              holdUi.pointed = index;
              goTo(project.slug);
            }}
            onBlur={() => holdUi.pointed === index && (holdUi.pointed = -1)}
            onClick={(event) => {
              from.current = event.currentTarget.parentElement!.querySelector(".hologram-art")!.getBoundingClientRect();
              show(index);
            }}
          />
          <span className="beam" aria-hidden />
          <svg className="lead" aria-hidden>
            <path pathLength={1} />
          </svg>
          {/* A pointer shortcut; the keyboard has the crate's button. */}
          <div
            className="hologram"
            onClick={(event) => {
              from.current = event.currentTarget.querySelector(".hologram-art")!.getBoundingClientRect();
              show(index);
            }}
          >
            <div className="hologram-art" aria-hidden>
              <ProjectArt project={project} sizes="28rem" />
            </div>
            <div className="hologram-text">
              <p className="hologram-name">{project.title}</p>
              <p>{project.summary}</p>
              <p className="hologram-role">{project.shortRole}</p>
            </div>
          </div>
        </div>
      ))}
      {open >= 0 && (
        <HoldOverview
          index={open}
          from={from}
          onGo={(next) => {
            from.current = null;
            goTo(projects[next].slug, "instant");
            show(next);
          }}
          onClose={(index) => {
            openCrate(-1);
            setOpen(-1);
            // After the dialog has gone, so that the focus is not lost with it.
            requestAnimationFrame(() => buttons.current[index]?.focus({ preventScroll: true }));
          }}
        />
      )}
    </>,
    slot,
  );
}
