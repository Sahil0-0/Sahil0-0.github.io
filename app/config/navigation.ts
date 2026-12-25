import { playCategories, playGroup, projects, workGroups, type Project, type ProjectGroup } from "@/app/config/projects";
import { site, type NavGroup, type NavLink } from "@/app/config/site";
import { canvasOf, chaptersOf } from "@/app/lib/work";

function projectLink(project: Project): NavLink {
  return {
    label: project.title,
    href: `${site.nav.workPath}#${project.slug}`,
    slug: project.slug,
    owned: [...chaptersOf(project), canvasOf(project)],
    tags: project.category ? [...project.groups, site.nav.categories[project.category]] : project.groups,
  };
}

function groupLinks(groups: ProjectGroup[]) {
  return projects.filter((project) => project.groups.some((group) => groups.includes(group))).map(projectLink);
}

const work: NavGroup = {
  label: site.nav.work,
  links: groupLinks(workGroups),
  filter: { all: site.nav.all, options: workGroups, marks: { Collabs: site.nav.collabMark }, stacked: true, apart: "Collabs" },
};

const play: NavGroup = {
  label: site.nav.play,
  links: groupLinks([playGroup]),
  filter: { options: playCategories.map((category) => site.nav.categories[category]), stacked: true },
};

export const pageLinks: NavLink[] = site.pages;

export const sidebarSections: NavGroup[][] = [[work], [play]];

export const navSections: NavGroup[][] = [...sidebarSections, [site.contact]];

export function navKey(link: NavLink) {
  return link.slug ?? `${link.label}-${link.href}`;
}

export const greetingLink = pageLinks.find((link) => link.greeting);
