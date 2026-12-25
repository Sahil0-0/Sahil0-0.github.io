"use client";

import { motion } from "motion/react";
import { Rail, railClass } from "@/app/components/Rail";
import { navMotion, projectNav } from "@/app/config/motion";
import { navKey } from "@/app/config/navigation";
import { navItemClass } from "@/app/config/navStyle";
import { site, type NavLink } from "@/app/config/site";
import { useNavState } from "@/app/hooks/useNavState";
import { useRail } from "@/app/hooks/useRail";

const childClass = `${navItemClass} mx-0! px-0! text-base`;

const isolate = navMotion.isolate;
const reveal = navMotion.reveal;

type NavBranchProps = {
  links: NavLink[];
  isolating: boolean;
  parentHovered: boolean;
};

export function NavBranch({ links, isolating, parentHovered }: NavBranchProps) {
  const { selected, hovered, select, hover } = useNavState();
  const { list, register, gaps } = useRail({ keys: links.map(navKey), hovered, selected });

  return (
    <ul ref={list} className={`my-1 ml-1 ${railClass}`}>
      <Rail {...gaps} />
      {links.map((link) => {
        const key = navKey(link);
        const dimmed = isolating && !parentHovered && key !== hovered && key !== selected;
        return (
          <motion.li
            key={key}
            ref={register(key)}
            initial={{ opacity: 0, y: projectNav.rise }}
            animate={{ opacity: dimmed ? projectNav.isolated : 1, y: 0 }}
            transition={{ opacity: isolate, y: reveal }}
          >
            <a
              href={link.href}
              aria-current={key === selected ? "page" : undefined}
              className={childClass}
              onClick={() => select(key)}
              onPointerEnter={(event) => event.pointerType === "mouse" && hover(key)}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && hover(key)}
            >
              {link.mark && <span className="text-arrow">{link.mark}</span>}
              {link.label}
              {link.more && <span className="ml-1 text-arrow">{site.externalMark}</span>}
            </a>
          </motion.li>
        );
      })}
    </ul>
  );
}
