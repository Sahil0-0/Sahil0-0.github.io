"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/app/config/site";
import { SnowField } from "@/app/components/SnowField";

export function Renovation() {
  const { label, title, body, width, send, sent } = site.renovation;
  const home = usePathname() === "/";
  const [px, setPx] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const read = () => setPx(window.innerWidth);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  const handoff = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: site.wordmark, url });
      else await navigator.clipboard.writeText(url);
      setDone(true);
    } catch {}
  };

  return (
    <div id="renovation" className={`${home ? "relative h-svh" : "fixed inset-0 z-50"} overflow-hidden bg-canvas lg:hidden`}>
      <SnowField />
      <p className="absolute top-4 left-gutter rounded-tile bg-canvas px-2 py-1 text-label tracking-normal text-ink tabular-nums">
        {px ? `${px}px / ${width}` : width}
      </p>
      <div
        role={home ? "region" : "dialog"}
        aria-modal={home ? undefined : true}
        aria-labelledby="renovation-title"
        aria-describedby="renovation-body"
        className="absolute inset-x-0 bottom-0 bg-linear-to-b from-canvas/0 via-canvas/90 to-canvas px-gutter pt-16 pb-10"
      >
        <p className="flex items-center gap-2 text-label uppercase text-quiet">
          <span aria-hidden className="size-1.5 rounded-full bg-arrow" />
          {label}
        </p>
        <h1 id="renovation-title" className="mt-2 text-lead font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p id="renovation-body" className="mt-2 max-w-sm text-base text-body">
          {body}
        </p>
        <button
          type="button"
          onClick={handoff}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-tile bg-ink px-4 text-base font-medium text-canvas transition-[scale] duration-(--duration-spring) ease-spring motion-safe:active:scale-95 motion-safe:active:duration-(--duration-press) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {done ? sent : send}
          <span aria-hidden className="text-arrow">{site.externalMark}</span>
        </button>
      </div>
    </div>
  );
}
