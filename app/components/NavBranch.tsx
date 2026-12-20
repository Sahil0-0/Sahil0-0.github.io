"use client";

import { motion } from "motion/react";
import { useCallback, useId, useRef } from "react";
import { navMotion, projectNav } from "@/app/config/motion";
import { navKey } from "@/app/config/navigation";
import { navItemClass } from "@/app/config/navStyle";
import { site, type NavLink } from "@/app/config/site";
import { useLayoutTick } from "@/app/hooks/useLayoutTick";
import { useNavState } from "@/app/hooks/useNavState";
import { useUnit } from "@/app/hooks/useUnit";
import { useTravel } from "@/app/hooks/useTravel";

const notchClass = "pointer-events-none absolute top-0 left-px w-1 -translate-y-1/2";

const childClass = `${navItemClass} mx-0! px-0! text-base`;

const isolate = navMotion.isolate;
const reveal = navMotion.reveal;

type NavBranchProps = {
  links: NavLink[];
  isolating: boolean;
  parentHovered: boolean;
};

export function NavBranch({ links, isolating, parentHovered }: NavBranchProps) {
  const { selected, hovered, select, hover } = useNavState();
  const list = useRef<HTMLUListElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const tick = useLayoutTick(list);
  const aperture = projectNav.aperture * useUnit();
  const mask = `rail-${useId().replace(/[^\w-]/g, "")}`;

  const keys = links.map(navKey);
  const hoveredHere = hovered && keys.includes(hovered) ? hovered : null;
  const selectedHere = selected && keys.includes(selected) ? selected : null;

  const measure = useCallback((key: string) => {
    const row = rows.current.get(key);
    return row ? row.offsetTop + row.offsetHeight / 2 : null;
  }, []);

  const hoverGap = useTravel({
    target: hoveredHere,
    visible: hoveredHere !== null && hoveredHere !== selectedHere,
    engaged: hoveredHere !== null,
    measure,
    tick,
  });
  const selectGap = useTravel({
    target: selectedHere,
    visible: selectedHere !== null,
    engaged: selectedHere !== null,
    measure,
    tick,
  });

  return (
    <ul ref={list} className="relative my-1 ml-1 flex flex-col gap-1 pl-4">
      <svg aria-hidden className="pointer-events-none absolute inset-y-0 left-0 h-full w-0.5 overflow-hidden">
        <defs>
          <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            <motion.rect width="100%" y={-aperture / 2} height={aperture} fill="black" style={hoverGap} />
            <motion.rect width="100%" y={-aperture / 2} height={aperture} fill="black" style={selectGap} />
          </mask>
        </defs>
        <rect width={projectNav.rail} height="100%" fill="var(--color-rule)" mask={`url(#${mask})`} />
      </svg>
      <motion.span aria-hidden style={{ ...hoverGap, height: projectNav.rail }} className={`${notchClass} bg-ink`} />
      <motion.span aria-hidden style={{ ...selectGap, height: projectNav.rail }} className={`${notchClass} bg-active`} />
      {links.map((link) => {
        const key = navKey(link);
        const dimmed = isolating && !parentHovered && key !== hovered && key !== selected;
        return (
          <motion.li
            key={key}
            ref={(node: HTMLLIElement | null) => {
              if (node) rows.current.set(key, node);
              else rows.current.delete(key);
            }}
            initial={{ opacity: 0, y: projectNav.rise }}
            animate={{ opacity: dimmed ? projectNav.isolated : 1, y: 0 }}
            transition={{ opacity: isolate, y: reveal }}
          >
            <a
              href={link.href}
              aria-current={key === selected ? "page" : undefined}
              className={childClass}
              onClick={() => select(key)}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(key)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && hover(key)}
            >
              {link.mark && <span className="text-arrow">{link.mark}</span>}
              {link.label}
              {link.more && <span className="ml-1 text-arrow">{site.externalMark}</span>}
            </a>
          </motion.li>
        );
      })}
    </ul>
  );
}
