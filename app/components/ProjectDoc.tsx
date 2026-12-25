import { Blocks, DocPage, Facts, Shot } from "@/app/components/DocParts";
import type { Project } from "@/app/config/projects";
import { site } from "@/app/config/site";
import { docFor, kindsOf, lineFor } from "@/app/lib/work";

export function ProjectDoc({ project }: { project: Project }) {
  const { about, facts, picture, chapters = [] } = docFor(project);
  const kinds = kindsOf(project);

  return (
    <DocPage
      kicker={kinds.join(" · ")}
      title={
        <>
          {project.title}
          <span className="block text-quiet">{lineFor(project)}</span>
        </>
      }
    >
      <Facts facts={facts ?? [{ label: site.work.role, values: kinds }]} />
      {about && (
        <div className="mb-12">
          <Blocks blocks={about} />
        </div>
      )}
      {picture && <Shot picture={picture} />}
      {!about && chapters.length === 0 && <p className="text-quiet">{site.work.empty}</p>}
    </DocPage>
  );
}
