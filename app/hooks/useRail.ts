"use client";

import { useCallback, useRef } from "react";
import { useLayoutTick } from "@/app/hooks/useLayoutTick";
import { useTravel } from "@/app/hooks/useTravel";

type Rail = {
  keys: string[];
  hovered: string | null;
  selected: string | null;
};

export function useRail({ keys, hovered, selected }: Rail) {
  const list = useRef<HTMLUListElement>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const tick = useLayoutTick(list);
  const hoveredHere = hovered && keys.includes(hovered) ? hovered : null;
  const selectedHere = selected && keys.includes(selected) ? selected : null;

  const measure = useCallback((key: string) => {
    const row = rows.current.get(key);
    return row ? row.offsetTop + row.offsetHeight / 2 : null;
  }, []);

  const hoverGap = useTravel({
    target: hoveredHere,
    visible: hoveredHere !== null && hoveredHere !== selectedHere,
    engaged: hoveredHere !== null,
    measure,
    tick,
  });
  const selectGap = useTravel({
    target: selectedHere,
    visible: selectedHere !== null,
    engaged: selectedHere !== null,
    measure,
    tick,
  });

  const register = (key: string) => (node: HTMLLIElement | null) => {
    if (node) rows.current.set(key, node);
    else rows.current.delete(key);
  };

  return { list, register, gaps: { hoverGap, selectGap } };
}
