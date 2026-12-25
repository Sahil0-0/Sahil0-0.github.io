"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Canvas } from "@/app/components/Canvas";
import { ChapterDoc } from "@/app/components/ChapterDoc";
import { ProjectDoc } from "@/app/components/ProjectDoc";
import { ProjectNav } from "@/app/components/ProjectNav";
import { Showcase } from "@/app/components/Showcase";
import { WorkBar, type WorkMode } from "@/app/components/WorkBar";
import { pageClass } from "@/app/config/controlStyle";
import { projects } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { useNavState } from "@/app/hooks/useNavState";
import { rowsOf, type ShowcaseRow } from "@/app/lib/rows";
import { canvasOf, kindsOf, locate } from "@/app/lib/work";

const byKind = new Map(
  [...new Set(projects.flatMap(kindsOf))].map((kind) => [kind, rowsOf(projects.filter((item) => kindsOf(item).includes(kind)))]),
);

const everything = rowsOf(projects, { group: "Collabs", mark: site.nav.collabMark });
const nothing: ShowcaseRow[] = [];

export function WorkView() {
  const { selected, open } = useNavState();
  const { project, chapter, canvas, filter } = locate(selected);
  const [shown, setShown] = useState<string | null>(null);
  const [read, setRead] = useState<string | null>(null);
  const place = useRef(0);
  const listed = useRef(shown);

  if (!project && (filter ?? null) !== shown) setShown(filter ?? null);

  const key = project && (chapter ? `${project.slug}-${chapter.slug}` : project.slug);
  const both = !!project && project.groups.includes("Dev") && project.groups.includes("Design");
  const drawn = !!project && !project.groups.includes("Dev") && !project.groups.includes("Play");
  const mode: WorkMode = drawn || (both && canvas) ? "canvas" : "docs";

  useLayoutEffect(() => {
    if (key) {
      window.scrollTo(0, 0);
      return;
    }
    if (listed.current !== shown) place.current = 0;
    listed.current = shown;
    window.scrollTo(0, place.current);
    const keep = () => {
      place.current = window.scrollY;
    };
    window.addEventListener("scroll", keep, { passive: true });
    return () => window.removeEventListener("scroll", keep);
  }, [key, shown]);

  const parent = shown?.toLowerCase() ?? null;

  useEffect(() => {
    if (!key) return;
    const leave = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector(":popover-open")) open(parent);
    };
    window.addEventListener("keydown", leave);
    return () => window.removeEventListener("keydown", leave);
  }, [key, parent, open]);

  if (project) {
    return (
      <>
        <WorkBar
          back={shown ?? site.workLabel}
          onBack={() => open(parent)}
          mode={mode}
          both={both}
          onMode={(next) => open(next === "canvas" ? canvasOf(project) : project.slug)}
        />
        {mode === "canvas" ? (
          <Canvas key={project.slug} project={project} onRead={setRead} />
        ) : (
          <div className={`grid grid-cols-[10rem_minmax(0,1fr)] gap-x-12 pt-18 ${pageClass}`}>
            <ProjectNav key={`${project.slug}-nav`} project={project} chapter={chapter} />
            {chapter ? (
              <ChapterDoc key={key} project={project} chapter={chapter} full={read === key} onRead={setRead} />
            ) : (
              <ProjectDoc key={key} project={project} />
            )}
          </div>
        )}
      </>
    );
  }

  return <Showcase key={shown} title={shown ?? site.workLabel} rows={shown ? (byKind.get(shown) ?? nothing) : everything} />;
}
