import Image from "next/image";
import type { Photo as PhotoData } from "@/app/config/about";

const ratios: Record<PhotoData["ratio"], string> = {
  portrait: "aspect-3/4",
  tall: "aspect-2/3",
  landscape: "aspect-4/3",
  square: "aspect-square",
};

type PhotoProps = {
  photo: PhotoData;
  sizes: string;
  className?: string;
  captionClass?: string;
};

export function Photo({ photo, sizes, className = "", captionClass = "" }: PhotoProps) {
  return (
    <figure className={className}>
      <div className={`relative overflow-hidden rounded-tile bg-tile shadow-tile ${ratios[photo.ratio]}`}>
        {photo.src && <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover" />}
        {photo.frost?.map((corner) => <span key={corner} aria-hidden className={`frost frost-${corner}`} />)}
      </div>
      {photo.caption && <figcaption className={`mt-3 text-base text-body ${captionClass}`}>{photo.caption}</figcaption>}
    </figure>
  );
}
