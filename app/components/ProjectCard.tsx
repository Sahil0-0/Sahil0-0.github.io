"use client";

import { CollabTitle } from "@/app/components/CollabTitle";
import type { Project } from "@/app/config/projects";
import { useNavState } from "@/app/hooks/useNavState";

export function ProjectCard({ project }: { project: Project }) {
  const { hovered, hover, release } = useNavState();

  return (
    <a
      href={`#${project.slug}`}
      data-linked={hovered === project.slug || undefined}
      onPointerEnter={(event) => event.pointerType === "mouse" && hover(project.slug)}
      onPointerLeave={release}
      onClick={() => hover(null)}
      className="group block rounded-tile transition-transform duration-(--duration-spring) ease-spring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink motion-safe:active:scale-95 motion-safe:active:duration-(--duration-press)"
    >
      <div className="aspect-4/3 overflow-hidden rounded-tile shadow-tile transition-shadow duration-(--duration-base) ease-entry group-data-linked:shadow-tile-hover">
        <div className="size-full bg-tile transition-transform duration-(--duration-spring) ease-spring motion-safe:group-data-linked:scale-102" />
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="text-card font-medium text-ink transition-colors duration-(--duration-quick) group-data-linked:text-active">
          <CollabTitle text={project.title} />
        </h3>
        {project.year && <span className="shrink-0 text-base text-quiet tabular-nums">{project.year}</span>}
      </div>
      {project.subtitle && <p className="text-card text-quiet">{project.subtitle}</p>}
    </a>
  );
}
