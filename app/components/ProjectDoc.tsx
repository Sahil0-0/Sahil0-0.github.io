"use client";

import { ChapterDoc } from "@/app/components/ChapterDoc";
import { ChapterTiles } from "@/app/components/ChapterTiles";
import { DocHeader } from "@/app/components/DocHeader";
import { Blocks, Facts, Shot } from "@/app/components/DocParts";
import { ProjectNav } from "@/app/components/ProjectNav";
import { Reveal } from "@/app/components/Reveal";
import { pageClass } from "@/app/config/controlStyle";
import type { Chapter } from "@/app/config/docs";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { useNavState } from "@/app/hooks/useNavState";
import { partId, useSheet } from "@/app/hooks/useSheet";
import { docFor, kindsOf } from "@/app/lib/work";

const overview = "overview";

export function ProjectDoc({ project, chapter }: { project: Project; chapter?: Chapter }) {
  const { select } = useNavState();
  const { about, facts, picture, chapters = [] } = docFor(project);
  const pages = chapters.filter((item) => !item.tile);
  const tiles = chapters.filter((item) => item.tile);
  const { active, reach } = useSheet([overview, ...chapters.map((item) => item.slug)], chapter?.slug ?? overview);

  const go = (slug: string) => {
    const key = slug === overview ? project.slug : `${project.slug}-${slug}`;
    window.history.replaceState(null, "", `#${key}`);
    select(key);
    reach(slug);
  };

  return (
    <div className={`grid grid-cols-[10rem_minmax(0,1fr)] gap-x-12 pt-18 ${pageClass}`}>
      <ProjectNav project={project} overview={overview} active={active} onReach={go} />
      <article className="col-start-2 text-read text-body">
        <DocHeader project={project} />
        <section id={partId(overview)} aria-label={site.work.overview}>
          <Reveal>
            <Facts facts={facts ?? [{ label: site.work.role, values: kindsOf(project) }]} />
          </Reveal>
          {about && (
            <Reveal className="mb-12">
              <Blocks blocks={about} />
            </Reveal>
          )}
          {picture && (
            <Reveal>
              <Shot picture={picture} />
            </Reveal>
          )}
          {!about && chapters.length === 0 && <p className="text-quiet">{site.work.empty}</p>}
        </section>
        {pages.map((item, index) => (
          <ChapterDoc
            key={item.slug}
            chapter={item}
            opens={item.group !== pages[index - 1]?.group}
            unfinished={!!item.outline && !pages[index + 1]?.outline}
          />
        ))}
        {tiles.length > 0 && <ChapterTiles chapters={tiles} />}
      </article>
    </div>
  );
}
