import { Blocks, Facts, GroupLabel, Section, Shot } from "@/app/components/DocParts";
import { Reveal } from "@/app/components/Reveal";
import type { Chapter } from "@/app/config/docs";
import { site } from "@/app/config/site";
import { partId } from "@/app/hooks/useSheet";

type ChapterDocProps = {
  chapter: Chapter;
  opens: boolean;
  unfinished: boolean;
};

export function ChapterDoc({ chapter, opens, unfinished }: ChapterDocProps) {
  const { slug, title, group, line, summary, body, facts, picture, sections = [] } = chapter;

  return (
    <section id={partId(slug)} aria-labelledby={`${partId(slug)}-title`} className="scroll-mt-32">
      <Reveal>
        {opens && <GroupLabel>{group}</GroupLabel>}
        <h2 id={`${partId(slug)}-title`} className="mb-3 text-section font-medium text-ink">
          {title}
        </h2>
        <div className="mb-8">
          <Blocks blocks={[summary ?? line, ...(body ?? [])]} />
        </div>
        {facts && <Facts facts={facts} />}
      </Reveal>
      {picture && (
        <Reveal>
          <Shot picture={picture} />
        </Reveal>
      )}
      {sections.map((section) => (
        <Reveal key={section.title}>
          <Section section={section} />
        </Reveal>
      ))}
      {unfinished && <p className="mb-12 text-quiet">{site.work.outline}</p>}
    </section>
  );
}
