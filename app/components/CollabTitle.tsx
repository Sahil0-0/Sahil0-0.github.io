import { site } from "@/app/config/site";

const separator = ` ${site.nav.collabMark} `;

export function CollabTitle({ text }: { text: string }) {
  return (
    <span>
      {text.split(separator).map((part, index) => (
        <span key={index}>
          {index > 0 && <span className="text-arrow">{separator}</span>}
          {part}
        </span>
      ))}
    </span>
  );
}
