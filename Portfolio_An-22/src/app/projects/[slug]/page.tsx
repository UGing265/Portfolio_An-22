import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetail } from "@/components/projects/project-detail";
import { PICTURES, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";
import "@/components/projects/projects.css";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return {};
  const screen = PICTURES[slug]?.screen;
  const cover = project.images?.find((image) => screen && image.src.includes(screen)) ?? project.images?.[0];
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/projects/${slug}`,
    image: cover && { url: cover.src, width: cover.width, height: cover.height, alt: cover.alt },
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  const nextIndex = (index + 1) % projects.length;
  return <ProjectDetail project={project} index={index} next={projects[nextIndex]} nextIndex={nextIndex} />;
}
