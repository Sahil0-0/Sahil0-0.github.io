import Image from "next/image";
import type { ReactNode } from "react";
import { Clip } from "@/app/components/Clip";
import { Drawing, isDrawing } from "@/app/components/Drawing";
import type { Block, DocSection, Fact, Picture } from "@/app/config/docs";
import { isClip } from "@/app/lib/clip";

const images: Partial<Record<Picture, { src: string; width: number; height: number; cutout?: boolean }>> = {
  bp: { src: "/work/bp.jpg", width: 300, height: 234 },
  olive: { src: "/work/olive.jpg", width: 1100, height: 733 },
  reef: { src: "/work/reef.jpg", width: 1100, height: 914 },
  water: { src: "/work/water.jpg", width: 980, height: 650 },
  wake: { src: "/work/wake.jpg", width: 980, height: 650 },
  crosswind: { src: "/work/crosswind.webp", width: 1000, height: 513, cutout: true },
  scarab: { src: "/work/scarab.webp", width: 1000, height: 405, cutout: true },
  "pikcii-app": { src: "/work/pikcii-app.mp4", width: 1024, height: 960 },
  "pikcii-turn": { src: "/work/pikcii-turn.mp4", width: 800, height: 1000 },
  "pikcii-looks": { src: "/work/pikcii-looks.webp", width: 1138, height: 640 },
  "pikcii-cut": { src: "/work/pikcii-cut.mp4", width: 800, height: 880 },
  "pikcii-mark": { src: "/work/pikcii-mark.mp4", width: 1024, height: 640 },
  "pikcii-load": { src: "/work/pikcii-load.mp4", width: 768, height: 640 },
  "pikcii-icon": { src: "/work/pikcii-icon.webp", width: 640, height: 640 },
};

const frameClass = "mb-12 overflow-hidden rounded-tile bg-tile";

export function GroupLabel({ children }: { children: ReactNode }) {
  return <p className="mt-20 mb-8 border-t border-rule pt-6 text-label font-medium text-quiet uppercase">{children}</p>;
}

export function Shot({ picture, square }: { picture: Picture; square?: boolean }) {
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
  const fit = square ? "aspect-square object-cover" : "h-auto";
  return (
    <div className={`${frameClass} ${cutout ? "shot-night" : ""}`}>
      {isClip(source.src) ? (
        <Clip {...source} className={`block w-full ${fit}`} />
      ) : (
        <Image {...source} alt="" draggable={false} className={`block w-full ${fit}`} />
      )}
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

export function Section({ section }: { section: DocSection }) {
  return (
    <>
      <div className="mb-12">
        <h3 className="mb-3 text-part font-medium text-ink">{section.title}</h3>
        <Blocks blocks={section.body} />
      </div>
      {section.picture && <Shot picture={section.picture} />}
    </>
  );
}
