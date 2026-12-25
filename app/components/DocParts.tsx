import Image from "next/image";
import { Children, isValidElement } from "react";
import { Drawing, isDrawing } from "@/app/components/Drawing";
import { Reveal } from "@/app/components/Reveal";
import { entry } from "@/app/config/motion";
import type { Block, DocSection, Fact, Picture } from "@/app/config/docs";

const images: Partial<Record<Picture, { src: string; width: number; height: number; cutout?: boolean }>> = {
  bp: { src: "/work/bp.jpg", width: 300, height: 234 },
  olive: { src: "/work/olive.jpg", width: 1100, height: 733 },
  reef: { src: "/work/reef.jpg", width: 1100, height: 914 },
  water: { src: "/work/water.jpg", width: 980, height: 650 },
  wake: { src: "/work/wake.jpg", width: 980, height: 650 },
  crosswind: { src: "/work/crosswind.webp", width: 1000, height: 513, cutout: true },
  scarab: { src: "/work/scarab.webp", width: 1000, height: 405, cutout: true },
};

const frameClass = "mb-12 overflow-hidden rounded-tile bg-tile";

export function Shot({ picture }: { picture: Picture }) {
  if (picture === "phones") {
    return (
      <div className={`${frameClass} shot-phones`}>
        <Image src="/work/phone1.jpg" alt="" width={370} height={764} draggable={false} />
        <Image src="/work/phone2.jpg" alt="" width={379} height={828} draggable={false} />
      </div>
    );
  }
  if (isDrawing(picture)) {
    return (
      <div className={`${frameClass} shot-drawing`}>
        <Drawing name={picture} />
      </div>
    );
  }
  const image = images[picture];
  if (!image) return null;
  const { cutout, ...source } = image;
  return (
    <div className={`${frameClass} ${cutout ? "shot-night" : ""}`}>
      <Image {...source} alt="" draggable={false} className="block w-full" />
    </div>
  );
}

export function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="mt-8 mb-12 grid grid-cols-3 gap-6 text-card">
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className="text-quiet">{fact.label}</dt>
          {fact.values.map((value) => (
            <dd key={value} className="text-ink">
              {value}
            </dd>
          ))}
        </div>
      ))}
    </dl>
  );
}

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, index) =>
        typeof block === "string" ? (
          <p key={index}>{block}</p>
        ) : (
          <ul key={index} className="list-disc space-y-1 pl-5 marker:text-quiet">
            {block.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

export function PartTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-3 text-part font-medium text-ink">{children}</h2>;
}

export function Section({ id, section }: { id: string; section: DocSection }) {
  return (
    <div>
      <section id={id} className="mb-12 scroll-mt-28">
        <PartTitle>{section.title}</PartTitle>
        <Blocks blocks={section.body} />
      </section>
      {section.picture && <Shot picture={section.picture} />}
    </div>
  );
}

export function DocPage({ kicker, title, children }: { kicker: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <article className="col-start-2 text-read text-body">
      {[
        <header key="title">
          <p className="text-base text-quiet">{kicker}</p>
          <h1 className="mt-2 text-doc font-medium text-balance text-ink">{title}</h1>
        </header>,
        ...Children.toArray(children),
      ].map((part, index) => (
        <Reveal key={isValidElement(part) ? part.key : index} lateOrder={Math.min(index, entry.columns)}>
          {part}
        </Reveal>
      ))}
    </article>
  );
}
