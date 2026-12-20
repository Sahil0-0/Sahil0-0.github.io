"use client";

import { LayoutGroup } from "motion/react";
import { useNavState } from "@/app/hooks/useNavState";

export function NavHoverArea({ className, children }: { className?: string; children: React.ReactNode }) {
  const { exit, enter } = useNavState();
  return (
    <div className={className} onPointerEnter={enter} onFocus={enter} onPointerLeave={exit}>
      <LayoutGroup>{children}</LayoutGroup>
    </div>
  );
}
