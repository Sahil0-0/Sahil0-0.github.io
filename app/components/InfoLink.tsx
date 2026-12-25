import Link from "next/link";
import { Icon } from "@/app/components/Icon";
import type { InfoPart, InfoTarget } from "@/app/config/about";

const linkClass =
  "group rounded-tile focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

const toneClass = {
  link: "text-link",
  dotted:
    "text-quiet underline decoration-dotted underline-offset-4 transition-colors duration-(--duration-quick) hover:text-ink focus-visible:text-ink",
};

const arrowClass =
  "pointer-events-none absolute -top-0.5 left-full -ml-0.5 size-3 opacity-0 transition-[opacity,translate] duration-(--duration-quick) ease-entry group-hover:opacity-100 group-focus-visible:opacity-100 motion-safe:-translate-x-0.5 motion-safe:translate-y-0.5 motion-safe:group-hover:translate-0 motion-safe:group-focus-visible:translate-0";

export function ArrowLabel({ text }: { text: string }) {
  const last = text.lastIndexOf(" ") + 1;
  return (
    <>
      {text.slice(0, last)}
      <span className="relative whitespace-nowrap">
        {text.slice(last)}
        <Icon name="arrowUpRight" className={arrowClass} />
      </span>
    </>
  );
}

export function InfoLink({ text, href, tone = "link" }: InfoTarget & { tone?: keyof typeof toneClass }) {
  const className = `${linkClass} ${toneClass[tone]}`;
  if (/^https?:/.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        <ArrowLabel text={text} />
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      <ArrowLabel text={text} />
    </Link>
  );
}

export function InfoText({ parts }: { parts: InfoPart[] }) {
  return parts.map((part, index) => (typeof part === "string" ? part : <InfoLink key={index} {...part} />));
}
