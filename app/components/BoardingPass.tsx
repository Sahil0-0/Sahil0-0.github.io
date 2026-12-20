"use client";

import { useEffect, useState } from "react";
import { PassArt } from "@/app/components/PassArt";
import { pass } from "@/app/config/card";
import { passMotion } from "@/app/config/motion";
import { site } from "@/app/config/site";

type CopyState = keyof typeof pass.stub;

const labelClass = "block text-fine text-body uppercase";
const valueClass = "text-caption font-semibold text-ink uppercase";

export function BoardingPass() {
  const [state, setState] = useState<CopyState>("copy");

  useEffect(() => {
    if (state === "copy") return;
    const timer = setTimeout(() => setState("copy"), passMotion.reset * 1000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(site.email).then(
      () => setState("copied"),
      () => setState("failed"),
    );

  return (
    <article aria-label={pass.label} className="w-pass max-w-full drop-shadow-pass">
      <div className="pass relative aspect-pass">
        <span aria-hidden className="pass-grain" />
        <div className="relative flex flex-col px-3 pt-3">
          <PassArt />
          <p className="mt-1 mr-2 -rotate-6 self-end text-caption font-semibold text-ink">{pass.code}</p>
          <p className="mt-auto text-center text-fine text-body uppercase">{pass.roles}</p>
          <span aria-hidden className="mx-2 mt-3 mb-2 border-t border-dashed border-quiet" />
        </div>
        <div className="relative flex flex-col gap-4 px-6 pt-3 pb-4">
          <p>
            <span className={labelClass}>{pass.passenger.label}</span>
            <span className="mt-1 block text-card font-bold tracking-tight text-ink uppercase">{pass.passenger.value}</span>
          </p>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3">
            {pass.fields.map((field) => (
              <div key={field.label}>
                <dt className={labelClass}>{field.label}</dt>
                <dd className={`mt-0.5 ${valueClass}`}>{field.value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={copy}
            className="mt-auto flex min-h-11 cursor-pointer items-center border-t border-dotted border-quiet text-fine text-body uppercase transition-colors duration-(--duration-color) ease-entry hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span aria-live="polite">{pass.stub[state]}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
