import { recipehub } from "./projects/recipehub.ts";
import { nexus } from "./projects/nexus.ts";
import { ma6Debt } from "./projects/ma6-debt.ts";
import { vchibi } from "./projects/vchibi.ts";
import { queenflight } from "./projects/queenflight.ts";

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  stack?: string;
  badge?: string;
  github?: string;
  website?: string;
  releases?: string;
  role?: string;
  /** One line, for the landing. */
  shortRole?: string;
  context: string;
  problems: string[];
  solution: string;
  does: string[];
  howBuilt: string;
  images?: ProjectImage[];
};

/** The screenshot the landing shows for each project, and the phone one that sits on its corner. */
export const PICTURES: Record<string, { screen: string; phone?: string }> = {
  recipehub: { screen: "recipehub-recipe" },
  nexus: { screen: "nexus-home", phone: "nexus-phone-home" },
  "ma6-debt": { screen: "ma6-debt-app-dashboard", phone: "ma6-debt-phone-dashboard" },
  vchibi: { screen: "vchibi-app" },
};

/** In the order they are shown. The flight and the hold make room for each one added here. */
export const projects: Project[] = [recipehub, nexus, ma6Debt, vchibi, queenflight];
