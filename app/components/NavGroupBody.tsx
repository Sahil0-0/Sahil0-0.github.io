import { NavSection } from "@/app/components/NavSection";
import type { NavGroup } from "@/app/config/site";

export function NavGroupBody({ group }: { group: NavGroup }) {
  return <NavSection label={group.label} links={group.links} filter={group.filter} />;
}
