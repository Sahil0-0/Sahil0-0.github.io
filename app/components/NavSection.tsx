"use client";

import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CollabTitle } from "@/app/components/CollabTitle";
import { EditorialFilter } from "@/app/components/EditorialFilter";
import { Icon } from "@/app/components/Icon";
import { NavBranch } from "@/app/components/NavBranch";
import { ease, navMotion, projectNav } from "@/app/config/motion";
import { navKey } from "@/app/config/navigation";
import { navItemClass } from "@/app/config/navStyle";
import { site, type NavFilter, type NavLink } from "@/app/config/site";
import { useLayoutTick } from "@/app/hooks/useLayoutTick";
import { useNavState } from "@/app/hooks/useNavState";
import { useTravel } from "@/app/hooks/useTravel";

const MotionLink = motion.create(Link);

const indicatorClass = "pointer-events-none absolute top-0 -left-3 h-4 w-0.5 -translate-y-1/2 rounded-full";

const arrowClass =
  "ml-1 -translate-x-1 text-arrow opacity-0 motion-reduce:translate-x-0 transition-[opacity,translate] duration-(--duration-isolate) ease-entry data-shown:translate-x-0 data-shown:opacity-100";

function owns(link: NavLink, key: string | null) {
  const branches = [...(link.children ?? []), ...Object.values(link.childrenBy ?? {}).flat()];
  return key !== null && (navKey(link) === key || link.owned?.includes(key) || branches.some((child) => navKey(child) === key));
}

type PageProps = {
  page: string;
  live: boolean;
  enter: boolean;
  direction: number;
  width: number;
  onGone: (page: string) => void;
  onSize: (height: number) => void;
  children: React.ReactNode;
};

function Page({ page, live, enter, direction, width, onGone, onSize, children }: PageProps) {
  const reduce = useReducedMotion();
  const own = useRef<HTMLUListElement>(null);
  const placed = useRef(false);
  const x = useMotionValue(0);

  useEffect(() => {
    const node = own.current;
    if (!node || !live) return;
    const observer = new ResizeObserver(() => onSize(node.offsetHeight));
    observer.observe(node);
    return () => observer.disconnect();
  }, [live, onSize]);

  useEffect(() => {
    const first = !placed.current;
    placed.current = true;
    if (live) {
      if (first && enter && !reduce) x.jump(direction * width);
      const controls = animate(x, 0, reduce ? { duration: 0 } : navMotion.push);
      return () => controls.stop();
    }
    if (reduce) {
      onGone(page);
      return;
    }
    const side = x.get() < 0 ? -1 : x.get() > 0 ? 1 : -direction;
    const controls = animate(x, side * width, { ...navMotion.push, onComplete: () => onGone(page) });
    return () => controls.stop();
  }, [page, live, enter, direction, width, reduce, onGone, x]);

  return (
    <motion.ul
      ref={own}
      style={{ x }}
      inert={!live}
      className={`flex flex-col gap-1 ${live ? "relative" : "pointer-events-none absolute inset-x-0 top-0"}`}
    >
      {children}
    </motion.ul>
  );
}

function clipWidth(node: HTMLElement) {
  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (getComputedStyle(parent).overflowX !== "visible") return parent.clientWidth;
  }
  return window.innerWidth;
}

const reflow = navMotion.reflow;
const isolate = navMotion.isolate;

type NavSectionProps = {
  label?: string;
  links: NavLink[];
  filter?: NavFilter;
  size?: string;
  gap?: string;
};

export function NavSection({ label, links: all, filter: options, size = "text-base", gap = "mt-4 gap-1" }: NavSectionProps) {
  const { selected, hovered, select, open, hover, exits, inside } = useNavState();
  const swap = options !== undefined && options.all === undefined;
  const paged = options !== undefined;
  const [filter, setFilter] = useState(options?.all ?? options?.options[0] ?? "");
  const [direction, setDirection] = useState(1);
  const [route, setRoute] = useState(selected);
  const [seen, setSeen] = useState(hovered);
  const [height, setHeight] = useState<number | "auto">("auto");
  const [pages, setPages] = useState([{ key: options?.all ?? options?.options[0] ?? "", enter: false }]);
  const [track, setTrack] = useState(0);
  const [closed, setClosed] = useState<string | null>(null);
  const [peeked, setPeeked] = useState<string[]>([]);
  const [peekRoute, setPeekRoute] = useState(selected);
  const [peekExits, setPeekExits] = useState(exits);
  const reduce = useReducedMotion();
  const list = useRef<HTMLUListElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const rowNodes = useRef(new Map<string, HTMLLIElement>());
  const tick = useLayoutTick(paged ? box : list);

  const isApart = (link: NavLink) => options?.apart !== undefined && !!link.tags?.includes(options.apart);
  const order = options ? [options.all, ...options.options] : [];
  const routed = all.find((link) => !link.external && owns(link, selected));
  const top = !swap && selected === site.nav.workPath.slice(1);
  const named = options?.options.find((option) => option.toLowerCase() === selected);
  const inUse = top || named !== undefined || routed !== undefined;
  const home = routed?.tags?.find((tag) => options?.options.includes(tag)) ?? null;

  const turn = (next: string) => {
    setDirection(order.indexOf(next) > order.indexOf(filter) ? 1 : -1);
    setFilter(next);
    setPages((current) => [...current.filter((page) => page.key !== next), { key: next, enter: true }]);
  };

  if (options && selected !== route) {
    setRoute(selected);
    const apart = routed && isApart(routed) ? options.apart : undefined;
    const next = named ?? (swap ? home : (apart ?? (top ? options.all : undefined)));
    if (next && next !== filter) turn(next);
  }

  if (options && hovered !== seen) {
    setSeen(hovered);
    const target = all.find((link) => owns(link, hovered));
    const hidden = target && filter !== options.all && !target.tags?.includes(filter);
    const tag = hidden ? target.tags?.find((option) => options.options.includes(option)) : undefined;
    if (tag) turn(tag);
  }

  const choose = (next: string) => {
    open(next === options?.all ? null : next.toLowerCase());
    if (next === filter) return;
    hover(null);
    turn(next);
  };

  const linksFor = (page: string) => {
    if (options && page !== options.all) return all.filter((link) => link.tags?.includes(page));
    return all.filter((link) => !isApart(link));
  };
  const kidsFor = (page: string) => (link: NavLink) => link.childrenBy?.[page] ?? link.children;
  const links = linksFor(filter);
  const kids = kidsFor(filter);
  const marked = swap && routed && !links.includes(routed) ? home : null;
  const owner = links.find((link) => !link.external && owns(link, selected));
  const hoveredOwner = links.find((link) => owns(link, hovered));
  const ownerKey = owner ? navKey(owner) : null;
  const hoveredHere = hoveredOwner ? navKey(hoveredOwner) : null;
  const current = owner && !kids(owner) ? ownerKey : selected;
  const selectedHere = ownerKey === current ? ownerKey : null;
  const contextHere = ownerKey !== current ? ownerKey : null;
  if (selected !== peekRoute || exits !== peekExits) {
    setPeekRoute(selected);
    setPeekExits(exits);
    setPeeked([]);
  } else if (inside && hoveredOwner && kids(hoveredOwner) && hoveredHere && !peeked.includes(hoveredHere)) {
    setPeeked([...peeked, hoveredHere]);
  }

  const expanded = ownerKey !== null && !(closed === ownerKey && selected === ownerKey) ? ownerKey : null;

  const measure = useCallback((key: string) => {
    const row = rowNodes.current.get(key);
    const anchor = row?.firstElementChild;
    return row && anchor instanceof HTMLElement ? row.offsetTop + anchor.offsetHeight / 2 : null;
  }, []);

  const hoverBar = useTravel({
    target: hoveredHere,
    visible: hoveredHere !== null && hoveredHere !== selectedHere && hoveredHere !== contextHere,
    engaged: hoveredHere !== null,
    measure,
    tick,
  });
  const selectBar = useTravel({
    target: selectedHere,
    visible: selectedHere !== null,
    engaged: selectedHere !== null,
    measure,
    tick,
  });
  const contextBar = useTravel({
    target: contextHere,
    visible: contextHere !== null,
    engaged: contextHere !== null,
    measure,
    tick,
  });

  const expand = { duration: reduce ? 0 : projectNav.expand, ease: ease.out };
  const collapse = { duration: reduce ? 0 : projectNav.collapse, ease: ease.out };
  const measured = useCallback((value: number) => setHeight(value), []);
  const gone = useCallback((page: string) => setPages((current) => current.filter((item) => item.key !== page)), []);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setTrack(clipWidth(node)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const leave = {
    onPointerLeave: () => hover(null),
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget)) hover(null);
    },
  };

  const bars = (
    <>
      <motion.span aria-hidden style={hoverBar} className={`${indicatorClass} bg-ink`} />
      <motion.span aria-hidden style={contextBar} className={`${indicatorClass} bg-ink`} />
      <motion.span aria-hidden style={selectBar} className={`${indicatorClass} bg-active`} />
    </>
  );

  const rowsFor = (page: string, live: boolean) => {
    const pageKids = kidsFor(page);
    return linksFor(page).map((link) => {
    const key = navKey(link);
    const Anchor = link.external ? motion.a : MotionLink;
    const isolated = hoveredHere !== null && key !== hoveredHere && key !== ownerKey;
    return (
      <motion.li
        key={key}
        ref={(node: HTMLLIElement | null) => {
          if (!node || !live) return;
          const map = rowNodes.current;
          map.set(key, node);
          return () => {
            if (map.get(key) === node) map.delete(key);
          };
        }}
        layout={paged ? undefined : "position"}
        initial={paged ? false : { opacity: 0 }}
        animate={{ opacity: 1, transition: isolate }}
        exit={{ opacity: 0, transition: isolate }}
        transition={{ layout: reflow }}
      >
        <Anchor
          href={link.href}
          aria-current={!link.external && key === current ? "page" : undefined}
          className={`${navItemClass} ${size}`}
          initial={false}
          animate={{ opacity: isolated ? projectNav.isolated : 1 }}
          transition={isolate}
          onClick={(event) => {
            if (link.external || event.metaKey || event.ctrlKey || event.shiftKey) return;
            event.currentTarget.closest<HTMLElement>("[popover]")?.hidePopover();
            if (pageKids(link) && key === selected) {
              setClosed((current) => (current === key ? null : key));
              return;
            }
            setClosed(null);
            if (link.href.startsWith(site.nav.workPath) && open(key)) {
              event.preventDefault();
              return;
            }
            select(key);
          }}
          onPointerEnter={(event) => event.pointerType === "mouse" && hover(key)}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && hover(key)}
          {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          {link.icon && <Icon name={link.icon} className="mr-2 size-4 shrink-0" />}
          <CollabTitle text={link.label} />
          {link.external && (
            <span aria-hidden data-shown={key === hoveredHere || undefined} className={arrowClass}>
              {site.externalMark}
            </span>
          )}
        </Anchor>
        <AnimatePresence initial={false}>
          {pageKids(link) && (key === expanded || (peeked.includes(key) && key !== ownerKey)) && (
            <motion.div
              key="branch"
              className="overflow-hidden"
              initial={{ height: 0 }}
              animate={{ height: "auto", opacity: 1, transition: expand }}
              exit={{ height: 0, opacity: 0, transition: collapse }}
            >
              <NavBranch links={pageKids(link) ?? []} isolating={hoveredHere !== null} parentHovered={hovered === key} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.li>
    );
    });
  };

  const filterStrip = options && label && (
    <EditorialFilter
      label={`${site.nav.filter} ${label}`}
      options={order.filter((option): option is string => option !== undefined)}
      active={filter}
      underlined={inUse}
      onChange={choose}
      marks={options.marks}
      stacked={options.stacked}
      marked={marked}
      markLabel={site.nav.current}
    />
  );

  return (
    <>
      {label && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-label font-medium text-quiet uppercase">{label}</p>
          {!options?.stacked && filterStrip}
        </div>
      )}
      {options?.stacked && <div className="mt-2">{filterStrip}</div>}
      {paged ? (
        <motion.div
          ref={box}
          className={`relative [clip-path:inset(-4px_-100vw)] ${gap}`}
          initial={false}
          animate={{ height }}
          transition={reduce ? { duration: 0 } : navMotion.push}
          {...leave}
        >
          {pages.map(({ key: page, enter }) => (
            <Page
              key={page}
              page={page}
              live={page === filter}
              enter={enter}
              direction={direction}
              width={track}
              onGone={gone}
              onSize={measured}
            >
              {page === filter && bars}
              {rowsFor(page, page === filter)}
            </Page>
          ))}
        </motion.div>
      ) : (
        <ul ref={list} className={`relative flex flex-col ${gap}`} {...leave}>
          {bars}
          <AnimatePresence initial={false} mode="popLayout">
            {rowsFor(filter, true)}
          </AnimatePresence>
        </ul>
      )}
    </>
  );
}
