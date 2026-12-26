"use client";

import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Clip } from "@/app/components/Clip";
import { CollabTitle } from "@/app/components/CollabTitle";
import { Icon } from "@/app/components/Icon";
import { focusClass, pressClass } from "@/app/config/controlStyle";
import { site } from "@/app/config/site";
import { useClippedHeadings } from "@/app/hooks/useClippedHeadings";
import { useNavState } from "@/app/hooks/useNavState";
import { isClip } from "@/app/lib/clip";
import { openShowcase } from "@/app/lib/showcase";
import type { ShowcaseRow } from "@/app/lib/rows";

export function Showcase({ title, rows }: { title: string; rows: ShowcaseRow[] }) {
  const { hovered, open, hover, release } = useNavState();
  const reduce = useReducedMotion();
  const [flat, setFlat] = useState(false);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const strips = useRef(new Map<string, HTMLDivElement>());

  useClippedHeadings(root, rows);

  useEffect(() => {
    if (!root.current || !stage.current || flat) return;
    const lanes = rows.flatMap((row) => {
      const node = strips.current.get(row.slug);
      return node ? [{ slug: row.slug, shots: row.shots, node }] : [];
    });
    const close = openShowcase(root.current, stage.current, lanes, {
      still: !!reduce,
      onPoint: (point) => {
        const label = cursor.current;
        if (!label) return;
        label.dataset.shown = String(!!point);
        label.dataset.held = String(!!point?.held);
        if (point) label.style.translate = `min(${point.x}px, 100vw - var(--spacing-sidebar) - 100%) ${point.y}px`;
      },
      onHover: (slug) => (slug ? hover(slug) : release()),
      onOpen: (slug) => {
        hover(null);
        open(slug);
      },
    });
    if (close) return close;
    root.current.dataset.ready = "true";
    const fallback = requestAnimationFrame(() => setFlat(true));
    return () => cancelAnimationFrame(fallback);
  }, [rows, reduce, flat, open, hover, release]);

  return (
    <section ref={root} aria-labelledby="work-label" className="showcase relative -mt-10 -mb-16 touch-pan-y pb-22 lg:-mx-gutter-lg">
      <div ref={stage} aria-hidden className="pointer-events-none fixed inset-y-0 right-sidebar left-0" />
      <header className="showcase-bar sticky top-0 z-2 flex items-center gap-6 px-(--gutter) pt-22 pb-10">
        <Link
          href={site.nav.backPath}
          aria-label={site.nav.back}
          className={`showcase-back grid size-10 shrink-0 place-items-center rounded-full bg-tile text-ink hover:bg-chip ${focusClass} ${pressClass}`}
        >
          <Icon name="arrowLeft" className="size-4" />
        </Link>
        <div className="showcase-line">
          <h1 id="work-label" className="text-doc font-medium whitespace-nowrap text-ink">
            {title}.
          </h1>
        </div>
      </header>
      <div className="mt-16 flex flex-col gap-12">
        {rows.map((row) => (
          <section key={row.slug} aria-labelledby={`row-${row.slug}`} className="flex flex-col gap-8">
            <div data-heading className="pointer-events-none relative z-1 flex flex-col gap-2 px-(--gutter) text-card">
              <div className="showcase-line">
                <h2 id={`row-${row.slug}`} className="w-fit font-medium text-ink">
                  <a
                    href={`#${row.slug}`}
                    onPointerEnter={(event) => event.pointerType === "mouse" && !row.parts && hover(row.slug)}
                    onPointerLeave={release}
                    onClick={() => hover(null)}
                    className={`pointer-events-auto block scroll-my-52 rounded-tile ${focusClass}`}
                  >
                    {row.mark && <span className="text-arrow">{row.mark}</span>}
                    <CollabTitle text={row.title} />
                  </a>
                </h2>
              </div>
              <div className="showcase-line showcase-line-late">
                <p className="text-ink/55">
                  {row.line}
                  {row.parts?.map((part, index) => (
                    <span key={part.slug}>
                      {index > 0 && ", "}
                      <a
                        href={`#${part.slug}`}
                        data-current={part.slug === hovered}
                        onPointerEnter={(event) => event.pointerType === "mouse" && hover(part.slug)}
                        onPointerLeave={release}
                        onClick={() => hover(null)}
                        className={`pointer-events-auto scroll-my-52 rounded-tile transition-colors duration-(--duration-color) ease-entry data-[current=true]:text-ink ${focusClass}`}
                      >
                        {part.title}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            </div>
            <div
              ref={(node) => {
                if (node) strips.current.set(row.slug, node);
                else strips.current.delete(row.slug);
              }}
              className="showcase-strip"
            >
              {flat && (
                <div className="flex h-full gap-5 overflow-x-auto px-(--gutter) [scrollbar-width:none]">
                  {row.shots.map(({ src, ratio, tone, whole, name, slug }, index) => (
                    <a
                      key={index}
                      href={`#${slug ?? row.slug}`}
                      tabIndex={-1}
                      aria-hidden
                      className="relative grid h-full shrink-0 place-items-center overflow-hidden rounded-3xl bg-tile text-body"
                      style={{ aspectRatio: ratio, background: tone }}
                    >
                      {name && <CollabTitle text={name} />}
                      {src && isClip(src) && <Clip src={src} className="absolute inset-0 size-full object-cover" />}
                      {src && !isClip(src) && (
                        <Image src={src} alt="" fill draggable={false} className={whole ? "object-contain" : "object-cover"} />
                      )}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
      <div ref={cursor} aria-hidden className="showcase-cursor">
        <span>{site.work.more}</span>
      </div>
    </section>
  );
}
