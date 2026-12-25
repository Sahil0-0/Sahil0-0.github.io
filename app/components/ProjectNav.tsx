"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Rail, railClass } from "@/app/components/Rail";
import { Reveal } from "@/app/components/Reveal";
import { focusClass } from "@/app/config/controlStyle";
import type { Chapter } from "@/app/config/docs";
import { navMotion, projectNav } from "@/app/config/motion";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { useRail } from "@/app/hooks/useRail";
import { docFor } from "@/app/lib/work";

const overview = "overview";

const barClass = "pointer-events-none absolute top-1/2 left-0 h-4 w-0.5 -translate-y-1/2 rounded-full";

const rowClass = `relative block rounded-tile before:absolute before:-inset-y-0.5 before:right-0 before:-left-4 text-ink transition-colors duration-(--duration-color) ease-entry active:text-quiet active:duration-(--duration-press) aria-[current=page]:text-active ${focusClass}`;

type RowState = {
  hovered: string | null;
  selected: string;
  onHover: (key: string) => void;
};

function rowProps(key: string, { hovered, selected, onHover }: RowState) {
  return {
    "aria-current": key === selected ? ("page" as const) : undefined,
    onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && onHover(key),
    onFocus: (event: React.FocusEvent) => event.currentTarget.matches(":focus-visible") && onHover(key),
    initial: false,
    animate: { opacity: hovered !== null && key !== hovered && key !== selected ? projectNav.isolated : 1 },
    transition: navMotion.isolate,
    className: rowClass,
  };
}

type GroupProps = {
  project: Project;
  title: string;
  chapters: Chapter[];
  state: RowState;
};

function Group({ project, title, chapters, state }: GroupProps) {
  const { list, register, gaps } = useRail({
    keys: chapters.map((item) => item.slug),
    hovered: state.hovered,
    selected: state.selected,
  });

  return (
    <div>
      <p className="text-label font-medium text-quiet uppercase">{title}</p>
      <ul ref={list} className={`mt-3 ${railClass}`}>
        <Rail {...gaps} />
        {chapters.map((item) => (
          <li key={item.slug} ref={register(item.slug)}>
            <motion.a href={`#${project.slug}-${item.slug}`} {...rowProps(item.slug, state)}>
              {item.title}
            </motion.a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectNav({ project, chapter }: { project: Project; chapter?: Chapter }) {
  const { chapters = [] } = docFor(project);
  const [hovered, setHovered] = useState<string | null>(null);
  const selected = chapter?.slug ?? overview;
  const state = { hovered, selected, onHover: setHovered };

  if (chapters.length === 0) return null;
  const groups = [...new Set(chapters.map((item) => item.group))];

  return (
    <Reveal className="sticky top-28 self-start">
      <nav aria-label={`${project.title} ${site.work.parts}`}>
        <div
          className="flex flex-col gap-8 text-base"
          onPointerLeave={() => setHovered(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
          }}
        >
          <div className="relative pl-4">
            <motion.span
              aria-hidden
              initial={false}
              animate={{ opacity: hovered === overview && selected !== overview ? 1 : 0 }}
              transition={navMotion.fade}
              className={`${barClass} bg-ink`}
            />
            <motion.span
              aria-hidden
              initial={false}
              animate={{ opacity: selected === overview ? 1 : 0 }}
              transition={navMotion.fade}
              className={`${barClass} bg-active`}
            />
            <motion.a href={`#${project.slug}`} {...rowProps(overview, state)}>
              {site.work.overview}
            </motion.a>
          </div>
          {groups.map((group) => (
            <Group
              key={group}
              project={project}
              title={group}
              chapters={chapters.filter((item) => item.group === group)}
              state={state}
            />
          ))}
        </div>
      </nav>
    </Reveal>
  );
}
