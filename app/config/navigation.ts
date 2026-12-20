import { playCategories, playGroup, projects, workGroups, type Project, type ProjectGroup, type ProjectSection, type ProjectView } from "@/app/config/projects";
import { site, type NavGroup, type NavLink } from "@/app/config/site";

function branch(project: Project, sections: ProjectSection[]): NavLink[] {
  return sections.map((section) => ({
    label: section.title,
    mark: section.collab ? site.nav.collabMark : undefined,
    href: `/#${project.slug}-${section.slug}`,
    slug: `${project.slug}-${section.slug}`,
  }));
}

function allSections(project: Project) {
  const merged = Object.values(project.views ?? {}).flatMap((view) => view.sections);
  const unique = merged.filter((section, index) => merged.findIndex((other) => other.slug === section.slug) === index);
  return project.sections ?? (unique.length > 0 ? unique : undefined);
}

function overview(project: Project, view: ProjectView): NavLink[] {
  return [
    ...branch(project, view.sections),
    { label: site.nav.seeAll, href: `/#${project.slug}`, slug: `${project.slug}-all`, more: true },
  ];
}

function projectLink(project: Project): NavLink {
  const sections = allSections(project);
  return {
    label: project.title,
    href: `/#${project.slug}`,
    slug: project.slug,
    tags: project.category ? [...project.groups, site.nav.categories[project.category]] : project.groups,
    children: project.overview ? overview(project, project.overview) : sections && branch(project, sections),
    childrenBy:
      project.views &&
      Object.fromEntries(
        Object.entries(project.views).map(([group, view]) => [group, branch(project, view.sections)]),
      ),
  };
}

function groupLinks(groups: ProjectGroup[]) {
  return projects.filter((project) => project.groups.some((group) => groups.includes(group))).map(projectLink);
}

const work: NavGroup = {
  label: site.nav.work,
  links: groupLinks(workGroups),
  filter: { all: site.nav.all, options: workGroups, marks: { Collabs: site.nav.collabMark }, stacked: true },
};

const play: NavGroup = {
  label: site.nav.play,
  links: groupLinks([playGroup]),
  filter: { options: playCategories.map((category) => site.nav.categories[category]), stacked: true },
};

export const pageLinks = site.pages;

export const sidebarSections: NavGroup[][] = [[work], [play]];

export const navSections: NavGroup[][] = [...sidebarSections, [site.contact]];

export function navKey(link: NavLink) {
  return link.slug ?? `${link.label}-${link.href}`;
}

export const greetingLink = site.pages.find((link) => link.greeting);
