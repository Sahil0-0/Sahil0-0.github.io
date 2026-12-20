"use client";

import { useState } from "react";
import { BoardingPass } from "@/app/components/BoardingPass";
import { EditorialFilter } from "@/app/components/EditorialFilter";
import { Reveal } from "@/app/components/Reveal";
import { aboutModes, type AboutMode } from "@/app/config/card";
import { site } from "@/app/config/site";

const modes = Object.entries(aboutModes.modes) as [AboutMode, string][];

export function AboutSwitch({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<AboutMode>("card");

  return (
    <>
      <div className="mx-auto flex max-w-about justify-end">
        <EditorialFilter
          label={aboutModes.label}
          options={modes.map(([, label]) => label)}
          active={aboutModes.modes[mode]}
          onChange={(label) => setMode(modes.find(([, option]) => option === label)?.[0] ?? mode)}
        />
      </div>
      {mode === "card" ? (
        <section aria-label={site.name} className="grid min-h-hero place-items-center py-10">
          <h1 className="sr-only">{site.name}</h1>
          <Reveal>
            <BoardingPass />
          </Reveal>
        </section>
      ) : (
        <div className="mt-6">{children}</div>
      )}
    </>
  );
}
