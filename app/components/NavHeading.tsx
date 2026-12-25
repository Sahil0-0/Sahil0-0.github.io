"use client";

import Link from "next/link";
import { ArrowLabel } from "@/app/components/InfoLink";
import { navKey } from "@/app/config/navigation";
import type { NavLink } from "@/app/config/site";
import { useNavState } from "@/app/hooks/useNavState";

export function NavHeading({ link }: { link: NavLink }) {
  const { selected, select } = useNavState();
  const key = navKey(link);

  return (
    <Link
      href={link.href}
      aria-current={key === selected ? "page" : undefined}
      onClick={() => select(key)}
      className="group relative -my-2 inline-flex rounded-tile py-2 text-label font-medium text-quiet uppercase decoration-dotted underline-offset-4 transition-colors duration-(--duration-quick) hover:text-ink hover:underline focus-visible:text-ink focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-[current=page]:text-active"
    >
      {key === selected && (
        <span aria-hidden className="absolute top-1/2 -left-3 h-4 w-0.5 -translate-y-1/2 rounded-full bg-active transition-opacity duration-(--duration-hover) ease-entry starting:opacity-0" />
      )}
      <span>
        <ArrowLabel text={link.label} />
      </span>
    </Link>
  );
}
