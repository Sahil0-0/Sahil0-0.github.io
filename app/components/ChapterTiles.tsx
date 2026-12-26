import { GroupLabel, Shot } from "@/app/components/DocParts";
import { Reveal } from "@/app/components/Reveal";
import type { Chapter } from "@/app/config/docs";
import { partId } from "@/app/hooks/useSheet";

export function ChapterTiles({ chapters }: { chapters: Chapter[] }) {
  return (
    <Reveal>
      <GroupLabel>{chapters[0].group}</GroupLabel>
      <div className="grid grid-cols-3 gap-6">
        {chapters.map(({ slug, title, picture }) => (
          <section key={slug} id={partId(slug)} aria-label={title} className="scroll-mt-48">
            {picture && <Shot picture={picture} square />}
          </section>
        ))}
      </div>
    </Reveal>
  );
}
