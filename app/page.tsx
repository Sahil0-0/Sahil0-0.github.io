"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import NavBar from "@/app/components/NavBar";
import type { TabId } from "@/app/config/nav";
import { CLOUD_FLOAT_ANIMATE } from "@/app/config/motion";
import Watermark from "@/app/components/Watermark";
import HangingItem from "@/app/components/HangingItem";
import { THREAD_ITEMS } from "@/app/config/thread";

export default function Home() {
  const [tab, setTab] = useState<TabId>("meh");
  const reduceMotion = useReducedMotion();
  const cloudRef = useRef<HTMLDivElement>(null);

  return (
    <main className="h-svh w-full overflow-hidden pb-nav">
      <section data-tab={tab} className="relative h-full bg-canvas">
        <Watermark />
        <img
          alt="Available for work"
          src="/landing/available-for-work.png"
          className="absolute bottom-0 left-0 w-badge"
        />
        <img
          alt="Stack of manga volumes leaning against the edge of the screen"
          src="/landing/manga-leaning.png"
          className="absolute bottom-0 right-0 w-books drop-shadow-far"
        />
        <div className="absolute bottom-0 left-1/2 w-1/5 -translate-x-1/2 pb-cloud-lift">
          {THREAD_ITEMS.map((item) => (
            <HangingItem key={item.id} item={item} anchorRef={cloudRef} />
          ))}
          <motion.div
            ref={cloudRef}
            className="relative aspect-[528/562] w-full overflow-hidden"
            animate={reduceMotion ? undefined : CLOUD_FLOAT_ANIMATE}
          >
            <img
              alt="Sahil, meditating on a golden cloud"
              src="/landing/cloud-portrait.png"
              className="absolute left-[-3.2%] top-[-6.81%] h-[110.04%] w-[175.48%] max-w-none"
            />
          </motion.div>
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-f8 bg-cloud-shadow" />
        </div>
      </section>
      <NavBar active={tab} onChange={setTab} />
    </main>
  );
}
