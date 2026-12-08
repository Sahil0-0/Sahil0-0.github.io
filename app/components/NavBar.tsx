"use client";

/* eslint-disable @next/next/no-img-element */
import { motion, useReducedMotion } from "motion/react";
import {
  DOWNLOAD_BOB,
  FACE_REST,
  FACE_WOBBLE,
  JOYSTICK_PIVOT,
  JOYSTICK_REDUCED,
  JOYSTICK_SPRING,
  JOYSTICK_TILT_DEG,
  SPIDER_DROP,
  SPIDER_HIDDEN,
  SPIDER_PIVOT,
  SPIDER_REST,
  SPIDER_RETRACT,
  SPIDER_STILL,
  SPIDER_SWING,
  TAB_SLIDE_EASE,
  TAB_SLIDE_S,
} from "@/app/config/motion";
import { TABS, type TabId } from "@/app/config/nav";

function Face({ src, active }: { src: string; active: boolean }) {
  const reduce = useReducedMotion();

  return (
    <motion.img
      alt=""
      aria-hidden
      src={src}
      animate={active && !reduce ? FACE_WOBBLE : FACE_REST}
      className="-my-[0.7em] h-[2.8em] w-auto shrink-0"
    />
  );
}

function Spider({ src, active }: { src: string; active: boolean }) {
  const reduce = useReducedMotion();

  return (
    <span className="pointer-events-none absolute left-full top-[-1.5em] ml-[2.2em] hidden h-[3.43em] w-[2em] mix-blend-multiply [clip-path:inset(0_-3em_-3em_-3em)] sm:block">
      <motion.span
        initial={SPIDER_HIDDEN}
        animate={active ? (reduce ? SPIDER_REST : SPIDER_DROP) : reduce ? SPIDER_HIDDEN : SPIDER_RETRACT}
        style={SPIDER_PIVOT}
        className="absolute left-[-50.31%] top-[-6.15%] h-[133.09%] w-[228.57%]"
      >
        <motion.img
          alt=""
          aria-hidden
          src={src}
          animate={active && !reduce ? SPIDER_SWING : SPIDER_STILL}
          style={SPIDER_PIVOT}
          className="size-full max-w-none"
        />
      </motion.span>
    </span>
  );
}

function DownloadArrow({ src }: { src: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      animate={reduce ? undefined : DOWNLOAD_BOB}
      className="hidden shrink-0 sm:block"
    >
      <img alt="" src={src} className="h-[1.4em] w-auto -scale-y-100 rotate-90" />
    </motion.span>
  );
}

const LABEL_SHIFT: Partial<Record<TabId, string>> = {
  work: "translate-x-[calc(var(--joystick-gap)/-4)]",
  playground: "translate-x-[calc(var(--joystick-gap)/4)]",
};

function Marker({ index }: { index: number }) {
  const reduce = useReducedMotion();
  const slot = 100 / TABS.length;
  const corners = [
    ["bracket-tl", "left-0 top-0"],
    ["bracket-bl", "bottom-0 left-0"],
    ["bracket-br", "bottom-0 right-0"],
    ["bracket-tr", "right-0 top-0"],
  ] as const;

  return (
    <span
      aria-hidden
      style={{
        left: `calc(${index * slot}% + ${TABS[index].id === "playground" ? "var(--joystick-gap) / 2" : "0px"})`,
        right: `calc(${(TABS.length - 1 - index) * slot}% + ${TABS[index].id === "work" ? "var(--joystick-gap) / 2" : "0px"})`,
        transition: `left ${reduce ? 0 : TAB_SLIDE_S}s cubic-bezier(${TAB_SLIDE_EASE.join(",")}), right ${reduce ? 0 : TAB_SLIDE_S}s cubic-bezier(${TAB_SLIDE_EASE.join(",")})`,
      }}
      className="pointer-events-none absolute inset-y-[-0.53em] text-nav"
    >
      {corners.map(([name, pos]) => (
        <img
          key={name}
          alt=""
          src={`/landing/${name}.svg`}
          className={`absolute size-[0.5em] ${pos}`}
        />
      ))}
    </span>
  );
}

function Joystick({ active }: { active: TabId }) {
  const reduce = useReducedMotion();
  const tilt = active === "work" ? -JOYSTICK_TILT_DEG : active === "playground" ? JOYSTICK_TILT_DEG : 0;

  return (
    <span
      aria-hidden
      className="pointer-events-none absolute left-2/5 top-1/2 hidden aspect-[210/200] w-joystick -translate-x-1/2 -translate-y-1/2 sm:block"
    >
      <img alt="" src="/landing/nav-joystick-base.png" className="absolute inset-0 size-full" />
      <motion.img
        alt=""
        src="/landing/nav-joystick-stick.png"
        initial={false}
        animate={{ rotate: tilt }}
        transition={reduce ? JOYSTICK_REDUCED : JOYSTICK_SPRING}
        style={JOYSTICK_PIVOT}
        className="absolute inset-0 size-full"
      />
    </span>
  );
}

export default function NavBar({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (id: TabId) => void;
}) {
  const reduce = useReducedMotion();
  const activeIndex = TABS.findIndex((t) => t.id === active);

  return (
    <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-50 border-t border-rule bg-canvas px-f4 py-[1.5em] text-nav [--joystick-gap:0px] sm:[--joystick-gap:var(--spacing-joystick-gap)]">
      <div className="relative flex items-stretch">
      <Marker index={activeIndex} />
      {TABS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          aria-current={item.id === active ? "true" : undefined}
          style={{ transition: `color ${reduce ? 0 : TAB_SLIDE_S}s cubic-bezier(${TAB_SLIDE_EASE.join(",")})` }}
          className={`relative flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-f3 px-0 font-nav sm:gap-f6 sm:px-f3 text-nav font-medium uppercase leading-[1.4] tracking-nav whitespace-nowrap ${LABEL_SHIFT[item.id] ?? ""} ${
            item.id === active ? "text-accent" : "text-quiet"
          }`}
        >
          <span className="relative">
            {item.label}
            {item.id === "hi" && <Spider src={item.icon} active={item.id === active} />}
          </span>
          {item.id === "meh" && <Face src={item.icon} active={item.id === active} />}
        </button>
      ))}
      <Joystick active={active} />
      </div>
    </nav>
  );
}
