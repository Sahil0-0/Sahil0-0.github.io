"use client";

import { useState } from "react";
import { Photo } from "@/app/components/Photo";
import type { Pick } from "@/app/config/about";

export function PickList({ picks }: { picks: Pick[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <ul className="border-t border-rule">
      {picks.map((pick) => {
        const shown = open === pick.title;
        return (
          <li key={pick.title} data-open={shown || undefined} className="group border-b border-rule data-open:bg-ink">
            <button
              type="button"
              aria-expanded={shown}
              onClick={() => setOpen(shown ? null : pick.title)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-6 px-4 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink group-data-open:focus-visible:outline-canvas"
            >
              <span className="text-base text-ink group-data-open:text-canvas">{pick.title}</span>
              <span className="max-w-xs text-right text-label tracking-normal text-quiet italic">&ldquo;{pick.quote}&rdquo;</span>
            </button>
            {shown && (
              <div className="flex justify-center px-4 pb-8">
                <Photo
                  photo={{ src: pick.poster, alt: pick.title, ratio: "tall" }}
                  sizes="12rem"
                  className="w-poster"
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
