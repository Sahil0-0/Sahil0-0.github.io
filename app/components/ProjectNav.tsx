"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Rail, railClass } from "@/app/components/Rail";
import { Reveal } from "@/app/components/Reveal";
import { focusClass } from "@/app/config/controlStyle";
import { navMotion, projectNav } from "@/app/config/motion";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { useRail } from "@/app/hooks/useRail";
import { docFor } from "@/app/lib/work";

const rowClass = `relative block rounded-tile before:absolute before:-inset-y-0.5 before:right-0 before:-left-4 text-ink transition-colors duration-(--duration-color) ease-entry active:text-quiet active:duration-(--duration-press) aria-[current=location]:text-active ${focusClass}`;

type RowState = {
  hovered: string | null;
  selected: string;
  onHover: (key: string) => void;
};

function rowProps(key: string, { hovered, selected, onHover }: RowState) {
  return {
    "aria-current": key === selected ? ("location" as const) : undefined,
    onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && onHover(key),
    onFocus: (event: React.FocusEvent) => event.currentTarget.matches(":focus-visible") && onHover(key),
    initial: false,
    animate: { opacity: hovered !== null && key !== hovered && key !== selected ? projectNav.isolated : 1 },
    transition: navMotion.isolate,
    className: rowClass,
  };
}

type ProjectNavProps = {
  project: Project;
  overview: string;
  active: string;
  onReach: (key: string) => void;
};

export function ProjectNav({ project, overview, active, onReach }: ProjectNavProps) {
  const { chapters = [] } = docFor(project);
  const [hovered, setHovered] = useState<string | null>(null);
  const keys = [overview, ...chapters.map((item) => item.slug)];
  const { list, register, gaps } = useRail({ keys, hovered, selected: active });
  const state = { hovered, selected: active, onHover: setHovered };

  if (chapters.length === 0) return null;

  const row = (key: string, title: string) => (
    <li key={key} ref={register(key)}>
      <motion.a
        href={`#${key === overview ? project.slug : `${project.slug}-${key}`}`}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          onReach(key);
        }}
        {...rowProps(key, state)}
      >
        {title}
      </motion.a>
    </li>
  );

  return (
    <Reveal className="sticky top-28 self-start">
      <nav aria-label={`${project.title} ${site.work.parts}`}>
        <ul
          ref={list}
          className={`text-base ${railClass}`}
          onPointerLeave={() => setHovered(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(null);
          }}
        >
          <Rail {...gaps} />
          {row(overview, site.work.overview)}
          {chapters.flatMap((item, index) => [
            ...(item.group === chapters[index - 1]?.group
              ? []
              : [
                  <li key={item.group} className="relative mt-6 mb-2 text-label font-medium text-quiet uppercase before:absolute before:-top-7 before:-bottom-3 before:-left-4 before:w-0.5 before:bg-canvas">
                    {item.group}
                  </li>,
                ]),
            row(item.slug, item.title),
          ])}
        </ul>
      </nav>
    </Reveal>
  );
}
