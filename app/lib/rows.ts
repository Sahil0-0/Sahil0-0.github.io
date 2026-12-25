import { projects, type Project } from "@/app/config/projects";
import { shots, starterShots, type Shot } from "@/app/config/showcase";
import { lineFor } from "@/app/lib/work";

export type ShowcaseRow = {
  slug: string;
  title: string;
  mark?: string;
  line?: string;
  parts?: Project[];
  shots: Shot[];
};

type Gathered = { group: Project["groups"][number]; mark: string };

export function rowsOf(items: Project[], gathered?: Gathered): ShowcaseRow[] {
  const parts = gathered ? items.filter((item) => item.groups.includes(gathered.group)) : [];
  return items.flatMap((project) => {
    if (gathered && parts.includes(project)) {
      if (project !== parts[0]) return [];
      return {
        slug: gathered.group.toLowerCase(),
        title: gathered.group,
        mark: gathered.mark,
        parts,
        shots: parts.flatMap((part, order) =>
          (shots[part.slug] ?? [{ ...starterShots(order)[1], name: part.title }]).map((shot) => ({ ...shot, slug: part.slug })),
        ),
      };
    }
    return { slug: project.slug, title: project.title, line: lineFor(project), shots: shots[project.slug] ?? starterShots(projects.indexOf(project)) };
  });
}
