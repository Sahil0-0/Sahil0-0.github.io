import { docs } from "@/app/config/docs";
import { projects, type Project } from "@/app/config/projects";
import { site } from "@/app/config/site";

export function docFor(project: Project) {
  return docs[project.slug] ?? {};
}

export function kindsOf(project: Project): string[] {
  const groups = project.groups.filter((group) => group !== "Play");
  return project.category ? [...groups, site.nav.categories[project.category]] : groups;
}

export function lineFor(project: Project) {
  return docFor(project).line ?? `${kindsOf(project).join(" and ")}.`;
}

const kinds = [...new Set(projects.flatMap(kindsOf))];

export function locate(key: string | null) {
  const project = projects.find(
    (item) => key === item.slug || key === canvasOf(item) || (key !== null && chaptersOf(item).includes(key)),
  );
  if (!project) return { filter: kinds.find((kind) => kind.toLowerCase() === key) ?? null };
  const part = key?.slice(project.slug.length + 1);
  const chapter = docFor(project).chapters?.find(({ slug, also }) => slug === part || (part && also?.includes(part)));
  return { project, chapter, canvas: key === canvasOf(project) };
}

export function canvasOf(project: Project) {
  return `${project.slug}-canvas`;
}

export function chaptersOf(project: Project) {
  return (docFor(project).chapters ?? []).flatMap(({ slug, also = [] }) =>
    [slug, ...also].map((name) => `${project.slug}-${name}`),
  );
}
