import type { CSSProperties, Ref } from "react";
import { CraftLine } from "@/app/components/CraftLine";
import { Icon } from "@/app/components/Icon";
import { InfoLink, InfoText } from "@/app/components/InfoLink";
import { about } from "@/app/config/about";
import { site } from "@/app/config/site";

const labelClass = "text-card font-medium text-ink";

const order = (index: number) => ({ "--order": index }) as CSSProperties;

export function AboutPanel({ ref, shown }: { ref: Ref<HTMLDivElement>; shown: boolean }) {
  const { heading, line, label, craftLabel, crafts } = about.panel;
  const links = site.contact.links.filter((link) => link.href !== "#");

  return (
    <div
      ref={ref}
      inert={!shown}
      data-shown={shown}
      className="about-panel absolute inset-y-0 left-0 z-10 w-panel hidden overflow-y-auto select-text [scrollbar-width:none] lg:flex"
    >
      <div className="my-auto flex w-full flex-col gap-12 px-gutter-lg py-16">
        <header style={order(0)}>
          <h1 className="text-section font-semibold tracking-tight text-ink">{heading}</h1>
          <CraftLine parts={line} shown={shown} className="text-section font-semibold tracking-tight whitespace-nowrap text-quiet" />
        </header>
        <section aria-labelledby="panel-about" style={order(1)}>
          <h2 id="panel-about" className={labelClass}>
            {label}
          </h2>
          <div className="mt-4 flex flex-col gap-4 text-card text-body">
            {about.info.paragraphs.map((parts, index) => (
              <p key={index}>
                <InfoText parts={parts} />
              </p>
            ))}
          </div>
        </section>
        <section aria-labelledby="panel-crafts" style={order(2)}>
          <h2 id="panel-crafts" className={labelClass}>
            {craftLabel}
          </h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-12 gap-y-3 text-card">
            {crafts.map(({ text, href, items }) => (
              <div key={text} className="contents">
                <dt>
                  <InfoLink text={text} href={href} tone="dotted" />
                </dt>
                <dd className="text-body">{items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </section>
        <div className="flex flex-wrap items-center justify-between gap-6" style={order(3)}>
          <ul className="flex gap-6">
            {links.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  aria-label={link.label}
                  className="relative flex size-5 text-quiet transition-colors duration-(--duration-quick) before:absolute before:-inset-3 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  {link.icon && <Icon name={link.icon} />}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={site.cv.href}
            download={site.cv.file}
            className="relative inline-flex h-9 items-center rounded-full bg-ios px-4 font-ios text-base font-semibold text-white transition-[scale,opacity] duration-(--duration-spring) ease-spring before:absolute before:-inset-1 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink active:opacity-70 motion-safe:active:scale-95 motion-safe:active:duration-(--duration-press)"
          >
            {site.cv.label}
          </a>
        </div>
      </div>
    </div>
  );
}
