"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { nav } from "@/app/config/motion";
import { site } from "@/app/config/site";

type NavState = {
  selected: string | null;
  hovered: string | null;
  select: (key: string | null) => void;
  open: (key: string | null) => boolean;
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
  open: () => false,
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
  const pathname = usePathname();
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);

  const open = useCallback((key: string | null) => {
    const path = window.location.pathname;
    const page = path.replace(/\/$/, "");
    if (page !== site.nav.workPath) return false;
    const hash = key ? `#${key}` : "";
    if (window.location.hash !== hash) window.history.pushState(null, "", `${path}${hash}`);
    select(key ?? page.slice(1));
    return true;
  }, []);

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
      select(key || null);
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener("hashchange", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", sync);
    };
  }, [pathname]);

  const value = useMemo(
    () => ({ selected, hovered, select, open, hover, release, exits, exit, inside, enter }),
    [selected, hovered, open, hover, release, exits, exit, inside, enter],
  );

  return <NavStateContext.Provider value={value}>{children}</NavStateContext.Provider>;
}
