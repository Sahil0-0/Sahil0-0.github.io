"use client";

import { animate, frame, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type Transition } from "motion/react";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { coupon } from "@/app/config/coupon";
import { ease, entry, nav, navMotion, projectNav, ticket } from "@/app/config/motion";
import { site } from "@/app/config/site";
import { readUnit, useUnit } from "@/app/hooks/useUnit";
import { dissolve } from "@/app/lib/dissolve";

type Phase =
  | "idle"
  | "unfolding"
  | "unfolded"
  | "contact"
  | "dragging"
  | "returning"
  | "pending"
  | "tearing"
  | "detached"
  | "disintegrating"
  | "consumed";

type Mode = "press" | "drag";

const at = site.email.indexOf("@");
const user = site.email.slice(0, at);
const domain = site.email.slice(at);

const open: Phase[] = ["unfolding", "unfolded", "contact"];
const copyable: Phase[] = ["unfolded", "contact"];
const revealed: Phase[] = ["contact", "dragging", "returning", "pending"];
const torn: Phase[] = ["tearing", "detached", "disintegrating", "consumed"];
const touchable: Phase[] = ["unfolding", "unfolded", "contact", "dragging", "returning", "pending", "tearing", "detached"];

const hingeMotion = { duration: ticket.hinge, ease: ease.hinge };
const stackMotion = { duration: projectNav.travel, ease: ease.out };
const backMotion = { duration: ticket.drag.back, ease: ease.out };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const noop = () => () => {};
const watchHover = (change: () => void) => {
  const query = window.matchMedia("(hover: none)");
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

function Face({ label, icon, ring }: { label: string; icon: string[]; ring: boolean }) {
  return (
    <svg
      viewBox={`0 0 ${coupon.width} ${coupon.height}`}
      width={coupon.width}
      height={coupon.height}
      className={`absolute inset-0 overflow-visible backface-hidden ${ring ? "outline-2 outline-offset-2 outline-ink" : ""}`}
      style={{ borderRadius: coupon.radius }}
    >
      <path data-paper d={coupon.paper} className="fill-ink" />
      <path
        d={coupon.seam}
        fill="none"
        strokeWidth={coupon.dot}
        strokeLinecap="round"
        strokeDasharray={coupon.dots.join(" ")}
        className="stroke-quiet"
      />
      <g
        transform={`translate(${coupon.icon.x} ${coupon.icon.y})`}
        fill="none"
        stroke="currentColor"
        strokeWidth={coupon.icon.stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icon.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <text
        data-label
        x={coupon.label.x}
        y={coupon.label.y}
        textAnchor="middle"
        fill="currentColor"
        fontSize={coupon.label.size}
        fontWeight={coupon.label.weight}
        letterSpacing={coupon.label.tracking}
        className="font-sans"
      >
        {label.toUpperCase()}
      </text>
    </svg>
  );
}

export function EmailWordmark() {
  const reduce = useReducedMotion();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const touch = useSyncExternalStore(watchHover, () => window.matchMedia("(hover: none)").matches, () => false);
  const [phase, setPhaseState] = useState<Phase>("idle");
  const [failed, setFailed] = useState(false);
  const [message, setMessage] = useState("");
  const [ring, setRing] = useState(false);
  const [near, setNear] = useState(false);
  const [intro, setIntro] = useState(false);
  const unit = useUnit();

  const phaseRef = useRef<Phase>("idle");
  const run = useRef(0);
  const showing = useRef(true);
  const presence = useRef({ link: false, coupon: false, linkFocus: false, couponFocus: false });
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const stopDissolve = useRef<() => void>(undefined);
  const homeRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const turn = useMotionValue(180);
  const folded = useTransform(turn, (value) => (value >= 179.5 ? "hidden" : "inherit"));
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tilt = useMotionValue(0);
  const shown = useMotionValue(1);
  const slide = useMotionValue(0);
  const aside = phase !== "idle" && phase !== "consumed";

  useMotionValueEvent(slide, "change", (value) => {
    if (stageRef.current) stageRef.current.style.translate = `${value}px`;
  });

  useEffect(() => {
    const target = aside ? (-coupon.width / 2) * unit : 0;
    const controls = animate(slide, target, reduce ? { duration: 0, delay: aside ? 0 : projectNav.fade } : hingeMotion);
    return () => controls.stop();
  }, [aside, unit, reduce, slide]);

  const setPhase = (next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  };

  const later = (fn: () => void, seconds: number) => {
    timers.current.push(setTimeout(fn, seconds * 1000));
  };

  const active = () => {
    const p = presence.current;
    return touch || p.link || p.coupon || p.linkFocus || p.couponFocus;
  };
  const contact = () => presence.current.coupon || presence.current.couponFocus;

  const measure = () => {
    const home = homeRef.current;
    const stage = stageRef.current;
    if (!home || !stage) return;
    const rect = home.getBoundingClientRect();
    stage.style.left = `${rect.right}px`;
    stage.style.top = `${rect.top + (rect.height - coupon.height * readUnit()) / 2}px`;
  };

  const unfold = () => {
    if (phaseRef.current !== "idle") return;
    measure();
    setPhase("unfolding");
    const id = ++run.current;
    const done = () => {
      if (id === run.current && phaseRef.current === "unfolding") setPhase(contact() ? "contact" : "unfolded");
    };
    if (reduce) {
      turn.set(0);
      shown.set(0);
      animate(shown, 1, navMotion.fade).then(done);
    } else {
      animate(turn, 0, hingeMotion).then(done);
    }
  };

  const fold = () => {
    if (!open.includes(phaseRef.current)) return;
    setPhase("idle");
    const id = ++run.current;
    if (reduce) {
      animate(shown, 0, navMotion.fade).then(() => {
        if (id !== run.current) return;
        turn.set(180);
        shown.set(1);
      });
    } else {
      animate(turn, 180, hingeMotion);
    }
  };

  const reset = () => {
    run.current++;
    x.set(0);
    y.set(0);
    tilt.set(0);
    turn.set(180);
    shown.set(1);
    frame.render(() => {
      if (paperRef.current) paperRef.current.style.visibility = "";
    });
    setPhase("idle");
  };

  const refresh = () => {
    const phase = phaseRef.current;
    if (phase === "idle" || open.includes(phase)) measure();
    if (active()) {
      clearTimeout(settle.current);
      if (phase === "idle") unfold();
      else if (phase === "unfolded" && contact()) setPhase("contact");
      else if (phase === "contact" && !contact()) setPhase("unfolded");
      return;
    }
    if (phase === "contact") setPhase("unfolded");
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      if (active() || showing.current) return;
      if (phaseRef.current === "consumed") reset();
      else fold();
    }, ticket.settle * 1000);
  };

  const finish = () => {
    stopDissolve.current = undefined;
    setPhase("consumed");
    if (presence.current.couponFocus) {
      presence.current.linkFocus = true;
      linkRef.current?.focus();
    }
    if (touch) {
      reset();
      unfold();
    } else if (!active()) {
      reset();
    }
  };

  const disintegrate = () => {
    setPhase("disintegrating");
    if (reduce) {
      animate(shown, 0, navMotion.fade).then(finish);
      return;
    }
    const paper = paperRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const svg = paper?.querySelector("svg");
    const label = svg?.querySelector("[data-label]");
    if (!paper || !stage || !canvas || !svg || !label) {
      finish();
      return;
    }
    const root = getComputedStyle(document.documentElement);
    const text = getComputedStyle(label);
    stopDissolve.current = dissolve(
      canvas,
      {
        icon: coupon.icon.check,
        label: coupon.label.copied.toUpperCase(),
        ink: getComputedStyle(svg).color,
        seam: root.getPropertyValue("--color-quiet"),
        paper: getComputedStyle(svg.querySelector("[data-paper]") ?? svg).fill,
        font: `${text.fontWeight} ${coupon.label.size}px ${text.fontFamily}`,
      },
      {
        left: parseFloat(stage.style.left) + slide.get(),
        top: parseFloat(stage.style.top),
        x: x.get(),
        y: y.get(),
        rotate: tilt.get(),
        scale: readUnit(),
      },
      () => {
        paper.style.visibility = "hidden";
      },
      finish,
    );
  };

  const returnHome = () => {
    setPhase("returning");
    const id = ++run.current;
    animate(x, 0, backMotion);
    animate(y, 0, backMotion);
    animate(tilt, 0, backMotion).then(() => {
      if (id !== run.current || phaseRef.current !== "returning") return;
      setPhase(contact() ? "contact" : "unfolded");
      refresh();
    });
  };

  const tear = (mode: Mode) => {
    setPhase("tearing");
    run.current++;
    if (reduce) {
      setPhase("detached");
      later(disintegrate, ticket.dissolveAt);
      return;
    }
    const detach = () => {
      if (phaseRef.current === "tearing") setPhase("detached");
    };
    if (mode === "drag") {
      const momentum = (value: typeof x) => clamp(value.getVelocity() * ticket.release.momentum, 0, ticket.release.push);
      const spring = { type: "spring", bounce: 0, visualDuration: ticket.release.visualDuration } as const;
      const last = ticket.tear.x.length - 1;
      animate(x, Math.max(x.get(), ticket.tear.x[last]) + momentum(x), spring);
      animate(y, clamp(Math.max(y.get(), ticket.tear.y[last]) + momentum(y), ticket.drag.minY, ticket.drag.maxY + ticket.release.push), spring);
      animate(tilt, ticket.tear.rotate[last], spring).then(detach);
      later(disintegrate, ticket.release.visualDuration + ticket.hold);
      return;
    }
    const keyframes: Transition = {
      duration: ticket.tear.duration,
      times: ticket.tear.times,
      ease: ticket.tear.ease as [number, number, number, number][],
    };
    animate(x, ticket.tear.x, keyframes);
    animate(y, ticket.tear.y, keyframes);
    animate(tilt, ticket.tear.rotate, keyframes).then(detach);
    later(disintegrate, ticket.dissolveAt);
  };

  const copy = async (mode: Mode) => {
    if (mode === "press" && !copyable.includes(phaseRef.current)) return;
    const from = contact() ? "contact" : "unfolded";
    setPhase("pending");
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      setFailed(true);
      setMessage(`Couldn't copy. The email is ${site.email}`);
      later(() => setFailed(false), ticket.failed);
      if (mode === "drag") returnHome();
      else setPhase(from);
      return;
    }
    setFailed(false);
    setMessage("Email copied");
    tear(mode);
  };

  const onTouch = useEffectEvent(() => refresh());

  useEffect(() => {
    if (!touch) return;
    const wait = setTimeout(onTouch, (nav.at + entry.duration) * 1000);
    return () => clearTimeout(wait);
  }, [touch]);

  const onIntro = useEffectEvent(() => {
    if (touch || phaseRef.current !== "idle") return;
    setIntro(true);
    unfold();
  });

  const onShown = useEffectEvent(() => {
    showing.current = false;
    setIntro(false);
    if (!touch && !active()) fold();
  });

  useEffect(() => {
    let wait: ReturnType<typeof setTimeout>;
    let rest: ReturnType<typeof setTimeout>;
    const begin = () => {
      wait = setTimeout(onIntro, ticket.intro * 1000);
      rest = setTimeout(onShown, (ticket.intro + ticket.shown) * 1000);
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });
    return () => {
      window.removeEventListener("load", begin);
      clearTimeout(wait);
      clearTimeout(rest);
    };
  }, []);

  const onResize = useEffectEvent(() => {
    if (open.includes(phaseRef.current)) measure();
  });

  useEffect(() => {
    const listener = () => onResize();
    window.addEventListener("resize", listener);
    return () => window.removeEventListener("resize", listener);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      clearTimeout(settle.current);
      pending.forEach(clearTimeout);
      stopDissolve.current?.();
    };
  }, []);

  const track = (key: keyof typeof presence.current, value: boolean) => {
    presence.current[key] = value;
    setNear(active() && !touch);
    refresh();
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !copyable.includes(phaseRef.current)) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId || reduce) return;
    const dx = (event.clientX - d.x) / unit;
    const dy = (event.clientY - d.y) / unit;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < ticket.drag.click) return;
      d.moved = true;
      setPhase("dragging");
    }
    const pullX = clamp(dx * ticket.drag.x, 0, ticket.drag.maxX);
    x.set(pullX);
    y.set(clamp(dy * ticket.drag.y, ticket.drag.minY, ticket.drag.maxY));
    tilt.set((pullX / ticket.drag.maxX) * ticket.drag.rotate);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!d.moved) {
      copy("press");
      return;
    }
    const dx = (event.clientX - d.x) / unit;
    const dy = (event.clientY - d.y) / unit;
    if (dx > ticket.drag.tearX || dy > ticket.drag.tearY) copy("drag");
    else returnHome();
  };

  const onPointerCancel = (event: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== event.pointerId) return;
    drag.current = null;
    if (d.moved) returnHome();
  };

  const stacked = revealed.includes(phase) || ((near || intro) && open.includes(phase));
  const done = torn.includes(phase);
  const label = failed ? coupon.label.failed : done ? coupon.label.copied : coupon.label.copy;
  const icon = done ? coupon.icon.check : coupon.icon.copy;
  const live = touchable.includes(phase);
  const grab = phase === "dragging" ? "cursor-grabbing" : copyable.includes(phase) ? "cursor-grab" : "";

  return (
    <div ref={homeRef} className="relative inline-flex">
      <motion.div className="relative z-10 inline-flex" style={{ x: slide }}>
        <Link
          ref={linkRef}
          href={site.nav.aboutPath}
          aria-label={`${site.wordmark}, ${site.nav.about}`}
          onPointerEnter={(event) => event.pointerType !== "touch" && track("link", true)}
          onPointerLeave={(event) => event.pointerType !== "touch" && track("link", false)}
          onFocus={(event) => track("linkFocus", event.currentTarget.matches(":focus-visible"))}
          onBlur={() => track("linkFocus", false)}
          onClick={(event) => {
            if (window.location.pathname.replace(/\/$/, "") !== site.nav.aboutPath) return;
            event.preventDefault();
            if (window.location.hash) window.history.pushState(null, "", window.location.pathname);
            window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
          }}
          className="group relative inline-flex h-12 items-center rounded-ticket bg-ink px-3 text-lead font-semibold tracking-tight whitespace-nowrap text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <motion.span
            className="block origin-left transition-[scale] duration-(--duration-spring) ease-spring motion-safe:group-active:scale-95 motion-safe:group-active:duration-(--duration-press)"
            initial={false}
            animate={stacked ? { scale: ticket.scale, y: ticket.lift * unit } : { scale: 1, y: 0 }}
            transition={stackMotion}
          >
            {user}
          </motion.span>
          <motion.span
            aria-hidden
            className="absolute top-1/2 left-3 mt-1 origin-left text-xs font-medium tracking-normal text-canvas/60 transition-[scale] duration-(--duration-spring) ease-spring motion-safe:group-active:scale-95 motion-safe:group-active:duration-(--duration-press)"
            initial={false}
            animate={stacked ? { opacity: 1, y: 0 } : { opacity: 0, y: ticket.domainFrom * unit }}
            transition={{ y: stackMotion, opacity: navMotion.fade }}
          >
            {domain}
          </motion.span>
        </Link>
      </motion.div>
      <button
        type="button"
        aria-label={`Copy email ${site.email}`}
        aria-disabled={!copyable.includes(phase)}
        onFocus={() => {
          setRing(true);
          track("couponFocus", true);
        }}
        onBlur={() => {
          setRing(false);
          track("couponFocus", false);
        }}
        onClick={() => copy("press")}
        className="sr-only"
      />
      <span role="status" className="sr-only">
        {message}
      </span>
      {mounted &&
        createPortal(
          <>
            <div
              ref={stageRef}
              aria-hidden
              className="pointer-events-none fixed z-40 origin-top-left max-lg:hidden [clip-path:inset(-80px_-240px_-80px_0)]"
              style={{ width: coupon.width, height: coupon.height, scale: unit }}
            >
              <motion.div
                ref={paperRef}
                onPointerEnter={(event) => event.pointerType !== "touch" && track("coupon", true)}
                onPointerLeave={(event) => event.pointerType !== "touch" && !drag.current && track("coupon", false)}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerCancel}
                className={`absolute inset-0 origin-bottom-left touch-none select-none ${grab}`}
                style={{ x, y, rotate: tilt, opacity: shown, perspective: ticket.perspective, perspectiveOrigin: "0 50%", pointerEvents: live ? "auto" : "none" }}
              >
                <motion.div
                  className={`absolute inset-0 origin-left transform-3d transition-colors duration-(--duration-quick) ${revealed.includes(phase) ? "text-canvas" : "text-canvas/70"}`}
                  style={{ rotateY: turn, visibility: folded }}
                >
                  <Face label={label} icon={icon} ring={ring} />
                  <svg
                    viewBox={`0 0 ${coupon.width} ${coupon.height}`}
                    width={coupon.width}
                    height={coupon.height}
                    className="absolute inset-0 rotate-y-180 backface-hidden"
                  >
                    <path d={coupon.paper} transform={`translate(${coupon.width} 0) scale(-1 1)`} className="fill-ink" />
                  </svg>
                </motion.div>
              </motion.div>
            </div>
            <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed z-40" style={{ width: 0, height: 0 }} />
          </>,
          document.body,
        )}
    </div>
  );
}
