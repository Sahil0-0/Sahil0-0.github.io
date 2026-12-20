import * as motion from "motion/react-client";
import { NavGroupBody } from "@/app/components/NavGroupBody";
import { NavSection } from "@/app/components/NavSection";
import { Reveal } from "@/app/components/Reveal";
import type { NavGroup, NavLink } from "@/app/config/site";
import { ease, nav, projectNav } from "@/app/config/motion";

export function PageLinks({ links }: { links: NavLink[] }) {
  return <NavSection links={links} size="text-lead font-medium" gap="gap-2" />;
}

type NavGroupsProps = {
  sections: NavGroup[][];
  groupClass: string;
  reveal?: boolean;
  stagger?: boolean;
};

function SectionBody({ groups }: { groups: NavGroup[] }) {
  return (
    <div className="flex flex-col gap-8">
      {groups.map((group) => (
        <div key={group.label}>
          <NavGroupBody group={group} />
        </div>
      ))}
    </div>
  );
}

export function NavGroups({ sections, groupClass, reveal = false, stagger = false }: NavGroupsProps) {
  return sections.map((groups, index) => (
    <motion.div
      key={groups[0].label}
      layout="position"
      transition={{ layout: { duration: projectNav.reflow, ease: ease.out } }}
      className={`border-b border-rule last:border-b-0 ${groupClass}`}
      style={stagger ? ({ "--order": index + 1 } as React.CSSProperties) : undefined}
    >
      {reveal ? (
        <Reveal from="left" at={nav.at} order={index + 2}>
          <SectionBody groups={groups} />
        </Reveal>
      ) : (
        <SectionBody groups={groups} />
      )}
    </motion.div>
  ));
}
