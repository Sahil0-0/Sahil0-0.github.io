"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { diskFlight, diskSpot } from "@/app/config/motion";
import { site } from "@/app/config/site";
import { flight, type Seat } from "@/app/lib/flight";
import type { WorkDiskModel } from "@/app/lib/signature/work-disk";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
const between = (time: number, [from, to]: readonly number[]) => clamp((time - from) / (to - from));
const glide = (value: number) => (value < 0.5 ? 4 * value ** 3 : 1 - (2 - 2 * value) ** 3 / 2);
const fall = (value: number) => smooth(value) * (0.4 + 0.6 * value);
const isHome = (path: string) => path.replace(/\/+$/, "") === "";

const turn = Math.PI * 2;
const spotStyle = {
  width: `${diskSpot.size}rem`,
  height: `${diskSpot.size}rem`,
  top: `${diskSpot.y - diskSpot.size / 2}rem`,
  right: `calc((var(--spacing-sidebar) - ${diskSpot.size}rem) / 2)`,
};

export function WorkDisk() {
  const router = useRouter();
  const pathname = usePathname();
  const canvas = useRef<HTMLCanvasElement>(null);
  const spot = useRef<HTMLSpanElement>(null);
  const over = useRef(false);
  const arrive = useRef<((path: string) => void) | null>(null);
  const [note, setNote] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    const place = spot.current;
    if (!surface || !place) return;
    const root = document.documentElement;
    const wide = window.matchMedia("(min-width: 1024px)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let model: WorkDiskModel | null = null;
    let loading: Promise<void> | null = null;
    let gone = false;
    let raf = 0;
    let last = 0;
    let time = 0;
    let direction = 0;
    let idle = 0;
    let held = 0;
    let push = 0;
    let scrolled = 0;
    let seat: Seat | null = null;
    let target: string | null = null;
    let leaving: ReturnType<typeof setTimeout> | undefined;

    const load = () => {
      loading ??= import("@/app/lib/signature/work-disk")
        .then(({ createWorkDisk }) => {
          if (!gone) model = createWorkDisk(surface);
        })
        .catch(() => {
          model = null;
        });
      return loading;
    };

    const parked = () => {
      const box = place.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, unit: (box.width / diskSpot.size) * diskSpot.unit };
    };

    const hide = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      surface.style.visibility = "hidden";
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const seconds = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!model || !wide.matches) {
        surface.style.visibility = "hidden";
        return;
      }

      const pole = flight.pole;
      if (direction < 0) {
        const next = pole?.seat() ?? null;
        if (next) seat = next;
        if (next || !pole) time = Math.max(0, time - seconds * diskFlight.back);
      } else if (direction > 0) {
        time = Math.min(diskFlight.end, time + seconds);
        if (target && time >= diskFlight.page) {
          router.push(target);
          target = null;
        }
        if (time === diskFlight.end) direction = 0;
      }

      if (direction !== 0) pole?.pose(fall(between(time, diskFlight.sink)), smooth((time - diskFlight.pull) / 0.6), time > 0);
      if (direction < 0 && time === 0) {
        direction = 0;
        pole?.pluck();
        hide();
        return;
      }

      const home = parked();
      const from = seat ?? { ...home, turn: model.rest };
      const flown = glide(between(time, diskFlight.fly));
      const pulled = smooth(time / diskFlight.pull) * (1 - smooth((time - diskFlight.pull) / 0.6));
      const y = window.scrollY;
      push = mix(push, y - scrolled, 0.25);
      scrolled = y;

      if (direction < 0) idle = mix(Math.round(held / turn) * turn, held, flown);
      else if (!still.matches && flown > 0.9) {
        if (over.current) idle += (Math.ceil((idle - 0.2) / turn) * turn - idle) * (1 - Math.exp(-seconds * 6));
        else {
          const pace = seconds * diskFlight.spin * (1 - 0.55 * Math.cos(idle)) + Math.min(0.12, Math.abs(push) * 0.0016);
          idle += pace * smooth((flown - 0.9) / 0.1);
        }
      }

      const rest = 1 - flown;
      const bendX = mix(from.x, home.x, 0.3);
      const bendY = home.y - 0.02 * window.innerHeight;
      const landed = Math.sin(clamp((time - diskFlight.fly[1]) / 0.3) * Math.PI) * 0.05;
      surface.style.visibility = "visible";
      model.draw({
        x: rest * rest * from.x + 2 * rest * flown * bendX + flown * flown * home.x,
        y: rest * rest * from.y + 2 * rest * flown * bendY + flown * flown * home.y + pulled * window.innerHeight * 0.012,
        unit: mix(from.unit, home.unit, flown) * (1 + 0.16 * pulled) * (1 - landed),
        sharp: flown >= 1 ? home.unit : Math.max(home.unit, from.unit * 1.16),
        from: from.turn,
        loose: smooth(flown * 1.4),
        angle: flown * turn + idle,
        lean: -0.22 * pulled,
      });
    };

    const run = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const enter = (path: string) => {
      clearTimeout(leaving);
      delete root.dataset.leaving;
      if (!isHome(path)) {
        if (direction > 0) return;
        void load();
        direction = 0;
        time = diskFlight.end;
        seat = null;
        flight.pole?.pose(1, 1, true);
        run();
        return;
      }
      over.current = false;
      setNote(null);
      if (flight.pole && model && time > 0 && wide.matches && !still.matches) {
        held = idle;
        direction = -1;
        run();
        return;
      }
      direction = 0;
      time = 0;
      flight.pole?.pose(0, 0, false);
      hide();
    };

    arrive.current = enter;
    flight.warm = () => void load();
    flight.launch = (href) => {
      if (!wide.matches || still.matches || !model || !flight.pole) return false;
      const path = new URL(href, window.location.href).pathname;
      if (isHome(window.location.pathname)) {
        if (!/^\/(work|art)\/?$/.test(path)) return false;
        if (direction !== 0) return true;
        const next = flight.pole.seat();
        if (!next) return false;
        seat = next;
        target = href;
        time = 0;
        idle = 0;
        direction = 1;
        flight.pole.pluck();
        run();
        return true;
      }
      if (!isHome(path)) return false;
      if (direction > 0) return true;
      root.dataset.leaving = "true";
      clearTimeout(leaving);
      leaving = setTimeout(() => router.push(href), diskFlight.leave * 1000);
      return true;
    };
    enter(window.location.pathname);

    return () => {
      gone = true;
      clearTimeout(leaving);
      cancelAnimationFrame(raf);
      model?.dispose();
      arrive.current = null;
      flight.warm = null;
      flight.launch = null;
    };
  }, [router]);

  const seen = useRef(pathname);
  useEffect(() => {
    if (seen.current === pathname) return;
    seen.current = pathname;
    arrive.current?.(pathname);
  }, [pathname]);

  return (
    <>
      {!isHome(pathname) && (
        <Link
          href={site.nav.backPath}
          aria-label={site.nav.back}
          className="fixed z-20 hidden rounded-ticket focus-visible:outline-2 focus-visible:outline-ink lg:block"
          style={spotStyle}
          onPointerEnter={(event) => {
            over.current = event.pointerType === "mouse";
          }}
          onPointerMove={(event) => event.pointerType === "mouse" && setNote({ x: event.clientX, y: event.clientY })}
          onPointerLeave={() => {
            over.current = false;
            setNote(null);
          }}
        />
      )}
      <span ref={spot} aria-hidden className="pointer-events-none invisible fixed" style={spotStyle} />
      <canvas ref={canvas} aria-hidden className="pointer-events-none invisible fixed top-0 left-0 z-60 drop-shadow-disk" />
      <span aria-hidden data-shown={note !== null} className="disk-note" style={note ? { right: `max(0.5rem, calc(100vw - ${note.x}px - 4rem))`, top: note.y + 24 } : undefined}>
        {site.nav.back}
      </span>
    </>
  );
}
