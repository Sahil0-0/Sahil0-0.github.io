"use client";

import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { nav } from "@/app/config/motion";

type NavState = {
  selected: string | null;
  hovered: string | null;
  select: (key: string) => void;
  hover: (key: string | null) => void;
  release: () => void;
  exits: number;
  exit: () => void;
  inside: boolean;
  enter: () => void;
};

export const NavStateContext = createContext<NavState>({
  selected: null,
  hovered: null,
  select: () => {},
  hover: () => {},
  release: () => {},
  exits: 0,
  exit: () => {},
  inside: false,
  enter: () => {},
});

export function NavStateProvider({ children }: { children: React.ReactNode }) {
  const [selected, select] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [exits, setExits] = useState(0);
  const [inside, setInside] = useState(false);
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hover = useCallback((key: string | null) => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    setHovered(key);
  }, []);

  const release = useCallback(() => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(() => setHovered(null), nav.release * 1000);
  }, []);

  const exit = useCallback(() => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = null;
    setHovered(null);
    setExits((count) => count + 1);
    setInside(false);
  }, []);

  const enter = useCallback(() => setInside(true), []);

  useEffect(() => {
    const sync = () => {
      const key = decodeURIComponent(window.location.hash.slice(1)) || window.location.pathname.replace(/^\/|\/$/g, "");
      if (key) select(key);
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  const value = useMemo(
    () => ({ selected, hovered, select, hover, release, exits, exit, inside, enter }),
    [selected, hovered, hover, release, exits, exit, inside, enter],
  );

  return <NavStateContext.Provider value={value}>{children}</NavStateContext.Provider>;
}
