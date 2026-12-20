"use client";

import { useSyncExternalStore } from "react";

const subscribe = (change: () => void) => {
  window.addEventListener("resize", change);
  return () => window.removeEventListener("resize", change);
};

export const readUnit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;

export function useUnit() {
  return useSyncExternalStore(subscribe, readUnit, () => 1);
}
