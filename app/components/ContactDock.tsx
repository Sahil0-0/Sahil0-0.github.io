"use client";

import {
  animate,
  AnimatePresence,
  motion,
  type AnimationPlaybackControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/app/components/Icon";
import { navMotion, projectNav } from "@/app/config/motion";
import { navKey } from "@/app/config/navigation";
import { site, type NavGroup, type NavLink } from "@/app/config/site";
import { useNavState } from "@/app/hooks/useNavState";
import { useUnit } from "@/app/hooks/useUnit";

type Slot = { centre: number; width: number };

const linkClass =
  "relative mx-0! flex size-4 items-center px-0! text-ink before:absolute before:-inset-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink";

const captionClass = "text-caption whitespace-nowrap text-ink";

const isolate = navMotion.isolate;
const fade = navMotion.fade;
const travel = navMotion.travel;

function Caption({ link }: { link: NavLink }) {
  return (
    <>
      {link.label}
      <span className="ml-1 text-arrow">{site.externalMark}</span>
    </>
  );
}

export function ContactDock({ group }: { group: NavGroup }) {
  const { hovered, hover } = useNavState();
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const captions = useRef<HTMLSpanElement>(null);
  const open = useRef(false);
  const [slots, setSlots] = useState<Slot[]>([]);
  const unit = useUnit();
  const centre = useMotionValue(0);
  const width = useMotionValue(0);
  const left = useTransform(() => centre.get() - width.get() / 2);

  const index = group.links.findIndex((link) => navKey(link) === hovered);
  const hoveredLink = index >= 0 ? group.links[index] : undefined;

  useEffect(() => {
    const frame = box.current;
    const row = list.current;
    const sizes = captions.current;
    if (!frame || !row || !sizes) return;
    const measure = () => {
      const bounds = frame.getBoundingClientRect();
      setSlots(
        group.links.map((_, position) => {
          const icon = row.children[position]?.getBoundingClientRect();
          const opening = (sizes.children[position] as HTMLElement | undefined)?.offsetWidth ?? 0;
          const full = opening + projectNav.contactGap * unit * 2;
          const half = full / 2 + projectNav.contactEdge * unit;
          const ideal = icon ? icon.left - bounds.left + icon.width / 2 : 0;
          return { centre: Math.max(half, Math.min(ideal, bounds.width - half)), width: full };
        }),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [group.links, unit]);

  useEffect(() => {
    const slot = slots[index];
    const close = reduce ? { duration: 0 } : fade;
    if (!slot) {
      open.current = false;
      const controls = animate(width, 0, close);
      return () => controls.stop();
    }
    const controls: AnimationPlaybackControls[] = [];
    if (open.current && !reduce) {
      controls.push(animate(centre, slot.centre, travel), animate(width, slot.width, travel));
    } else {
      centre.jump(slot.centre);
      controls.push(animate(width, slot.width, close));
    }
    open.current = true;
    return () => controls.forEach((control) => control.stop());
  }, [index, slots, reduce, centre, width]);

  return (
    <div
      ref={box}
      className="relative"
      onPointerLeave={() => hover(null)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hover(null);
      }}
    >
      <span ref={captions} aria-hidden className="pointer-events-none invisible absolute top-0 left-0 flex">
        {group.links.map((link) => (
          <span key={navKey(link)} className={captionClass}>
            <Caption link={link} />
          </span>
        ))}
      </span>
      <svg aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px w-full overflow-visible">
        <defs>
          <mask id="contact-rule" maskUnits="userSpaceOnUse" x="0" y="-4" width="100%" height="9">
            <rect y="-4" width="100%" height="9" fill="white" />
            <motion.rect y="-4" width="1" height="9" fill="black" style={{ x: left, scaleX: width, originX: 0, originY: 0 }} />
          </mask>
        </defs>
        <rect width="100%" height="1" fill="var(--color-rule)" mask="url(#contact-rule)" />
      </svg>
      <motion.span aria-hidden style={{ x: centre }} className="pointer-events-none absolute top-0 left-0">
        <AnimatePresence initial={false}>
          {hoveredLink && (
            <motion.span
              key={navKey(hoveredLink)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reduce ? { duration: 0 } : fade}
              className={`absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 ${captionClass}`}
            >
              <Caption link={hoveredLink} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.span>
      <ul ref={list} aria-label={group.label} className="flex items-center justify-between px-sidebar-inset py-6">
        {group.links.map((link) => {
          const key = navKey(link);
          const dimmed = hoveredLink !== undefined && link !== hoveredLink;
          return (
            <motion.li
              key={key}
              className="flex h-6 items-center"
              initial={false}
              animate={{ opacity: dimmed ? projectNav.isolated : 1 }}
              transition={isolate}
            >
              <a
                href={link.href}
                aria-label={link.label}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
                onPointerEnter={(event) => event.pointerType === "mouse" && hover(key)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && hover(key)}
              >
                {link.icon && <Icon name={link.icon} className="size-4 shrink-0" />}
              </a>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
