import { Divider } from "@/app/components/Divider";
import { Intro } from "@/app/components/Intro";
import { ProjectCard } from "@/app/components/ProjectCard";
import { Reveal } from "@/app/components/Reveal";
import { entry, timeline } from "@/app/config/motion";
import { projects } from "@/app/config/projects";
import { site } from "@/app/config/site";

export function HomeView() {
  return (
    <>
      <Intro />
      <section aria-labelledby="work-label" className="mt-12">
        <Divider className="-mr-gutter border-rule lg:-mr-gutter-lg" />
        <Reveal at={timeline.label}>
          <h2 id="work-label" className="mt-6 text-label font-medium text-quiet uppercase">
            {site.workLabel}
          </h2>
        </Reveal>
        <ul className="mt-6 grid grid-cols-1 gap-x-column gap-y-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-row">
          {projects.map((project, index) => (
            <li key={project.slug}>
              <Reveal at={timeline.cards} order={index} lateOrder={index % entry.columns}>
                <ProjectCard project={project} />
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
