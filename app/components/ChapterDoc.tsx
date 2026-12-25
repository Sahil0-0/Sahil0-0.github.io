"use client";

import { useEffect, useRef, useState } from "react";
import { DocPage, Facts, PartTitle, Section, Shot } from "@/app/components/DocParts";
import { controlClass, focusClass, pressClass } from "@/app/config/controlStyle";
import type { Chapter } from "@/app/config/docs";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { docFor } from "@/app/lib/work";

const pace = 200;

const partId = (index: number) => `part-${index}`;

const linkClass = `cursor-pointer rounded-tile ${focusClass}`;

function minutes(chapter: Chapter) {
  const words = JSON.stringify([chapter.summary, chapter.sections]).split(/\s+/).length;
  return Math.max(1, Math.round(words / pace));
}

function Contents({ titles }: { titles: string[] }) {
  const [active, setActive] = useState(0);
  const aimed = useRef(false);

  useEffect(() => {
    const free = () => {
      aimed.current = false;
    };
    const follow = () => {
      if (aimed.current) return;
      const line = window.innerHeight * 0.22;
      const bottom = window.scrollY + window.innerHeight > document.documentElement.scrollHeight - 8;
      const passed = titles.findLastIndex((_, index) => {
        const part = document.getElementById(partId(index));
        return part !== null && part.getBoundingClientRect().top < line;
      });
      setActive(bottom && window.scrollY > 0 ? titles.length - 1 : Math.max(0, passed));
    };
    const takeovers = ["wheel", "touchmove", "keydown"] as const;
    window.addEventListener("scroll", follow, { passive: true });
    takeovers.forEach((type) => window.addEventListener(type, free, { passive: true }));
    return () => {
      window.removeEventListener("scroll", follow);
      takeovers.forEach((type) => window.removeEventListener(type, free));
    };
  }, [titles]);

  const reach = (index: number) => {
    aimed.current = true;
    setActive(index);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(partId(index))?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
  };

  return (
    <nav aria-label={site.work.contents} className="mb-12 flex flex-wrap gap-x-6 gap-y-2 border-y border-rule py-4 text-base">
      {titles.map((title, index) => (
        <button
          key={title}
          type="button"
          aria-current={index === active || undefined}
          onClick={() => reach(index)}
          className={`text-body transition-colors duration-(--duration-quick) hover:text-ink aria-current:text-link ${linkClass}`}
        >
          {title}
        </button>
      ))}
    </nav>
  );
}

type ChapterDocProps = {
  project: Project;
  chapter: Chapter;
  full: boolean;
  onRead: (key: string) => void;
};

export function ChapterDoc({ project, chapter, full, onRead }: ChapterDocProps) {
  const { chapters = [] } = docFor(project);
  const sections = chapter.sections ?? [];
  const open = full || chapter.outline;
  const next = chapters[chapters.indexOf(chapter) + 1];
  const [titles] = useState(() => [site.work.summary, ...sections.map((section) => section.title)]);

  return (
    <DocPage kicker={`${project.title} · ${minutes(chapter)} ${site.work.minutes}`} title={chapter.title}>
      <Facts facts={chapter.facts} />
      {open && sections.length > 1 && <Contents titles={titles} />}
      <section id={partId(0)} className="mb-12 scroll-mt-28">
        <PartTitle>{site.work.summary}</PartTitle>
        <p>{chapter.summary ?? chapter.line}</p>
      </section>
      {chapter.picture && <Shot picture={chapter.picture} />}
      {open &&
        sections.map((section, index) => (
          <Section key={section.title} id={partId(index + 1)} section={section} />
        ))}
      {open && chapter.outline && <p className="mb-12 text-quiet">{site.work.outline}</p>}
      {open && next && (
        <p className="flex gap-4">
          <span>{site.work.next}</span>
          <a
            href={`#${project.slug}-${next.slug}`}
            onClick={() => onRead(`${project.slug}-${next.slug}`)}
            className={`text-quiet underline decoration-dotted underline-offset-4 transition-colors duration-(--duration-quick) hover:text-ink ${linkClass}`}
          >
            {next.title}
          </a>
        </p>
      )}
      {!open && (
        <button
          type="button"
          onClick={() => onRead(`${project.slug}-${chapter.slug}`)}
          className={`px-4 hover:ring-quiet ${controlClass} ${pressClass}`}
        >
          {site.work.read}
        </button>
      )}
    </DocPage>
  );
}
