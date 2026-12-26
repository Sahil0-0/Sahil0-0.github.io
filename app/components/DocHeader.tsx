"use client";

import { Icon } from "@/app/components/Icon";
import { LogoTitle } from "@/app/components/LogoTitle";
import { Reveal } from "@/app/components/Reveal";
import { controlClass, pressClass } from "@/app/config/controlStyle";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { useDock } from "@/app/hooks/useDock";
import { docFor, kindsOf, lineFor } from "@/app/lib/work";

export function DocHeader({ project }: { project: Project }) {
  const { start, header } = useDock();
  const { logo, website } = docFor(project);

  return (
    <>
      <Reveal>
        <p className="mb-2 text-base text-quiet">{kindsOf(project).join(" · ")}</p>
      </Reveal>
      <span ref={start} aria-hidden className="block" />
      <header ref={header} className="pointer-events-none sticky top-10 z-20">
        <Reveal className="flex items-start justify-between gap-6">
          <h1 className="doc-heading text-doc font-medium text-ink">
            {logo ? <LogoTitle text={project.title} /> : project.title}
            <span className="block text-quiet">{lineFor(project)}</span>
          </h1>
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noreferrer"
              className={`pointer-events-auto shrink-0 gap-1.5 pr-3 pl-4 hover:ring-quiet ${controlClass} ${pressClass}`}
            >
              {site.work.visit}
              <Icon name="arrowUpRight" className="size-4" />
            </a>
          )}
        </Reveal>
      </header>
    </>
  );
}
