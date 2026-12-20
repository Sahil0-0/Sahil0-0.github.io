"use client";

import { useEffect, useState, type RefObject } from "react";

export function useLayoutTick(element: RefObject<HTMLElement | null>) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!element.current) return;
    const observer = new ResizeObserver(() => setTick((value) => value + 1));
    observer.observe(element.current);
    return () => observer.disconnect();
  }, [element]);

  return tick;
}
