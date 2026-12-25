import { AboutSection } from "@/app/components/AboutSection";
import { InfoText } from "@/app/components/InfoLink";
import { Photo } from "@/app/components/Photo";
import { Reveal } from "@/app/components/Reveal";
import { Tangents } from "@/app/components/Tangents";
import { Typewriter } from "@/app/components/Typewriter";
import { about } from "@/app/config/about";
import { site } from "@/app/config/site";

const half = "(min-width: 768px) 32rem, 100vw";
const quarter = "(min-width: 768px) 16rem, 50vw";

export function AboutView() {
  const [first, second, third, fourth] = about.hero.photos;
  const [name, ...rest] = site.name.split(" ");

  return (
    <div className="mx-auto max-w-about">
      <section aria-labelledby="about-name" className="grid items-center gap-12 md:grid-cols-[auto_1fr] md:gap-10">
        <Reveal className="text-right">
          <h1 id="about-name" className="text-hero font-semibold text-emphasis">
            {name}
            <br />
            {rest.join(" ")}
          </h1>
          <p className="mt-4 text-lead font-medium text-emphasis">{about.hero.tagline}</p>
          <Typewriter words={about.hero.roles} className="mt-1 text-lead text-quiet" />
        </Reveal>
        <Reveal order={1} className="grid grid-cols-3 items-center gap-3">
          <Photo photo={first} sizes={quarter} className="mt-16" />
          <Photo photo={second} sizes={quarter} />
          <div className="flex flex-col gap-3">
            <Photo photo={third} sizes={quarter} />
            <Photo photo={fourth} sizes={quarter} className="w-3/4" />
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="about-info" className="mt-24 grid gap-12 md:grid-cols-2 md:gap-10">
        <Reveal className="grid grid-cols-2 items-start gap-3">
          <Photo photo={about.info.photos[0]} sizes={quarter} className="mt-8" captionClass="text-right italic" />
          <Photo photo={about.info.photos[1]} sizes={quarter} className="mt-16" />
        </Reveal>
        <Reveal order={1}>
          <h2 id="about-info" className="text-label font-medium text-quiet uppercase">
            {about.info.label}
          </h2>
          <div className="mt-6 flex max-w-prose flex-col gap-5 text-base text-body">
            {about.info.paragraphs.map((parts, index) => (
              <p key={index}>
                <InfoText parts={parts} />
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      <AboutSection id="about-experience" label={about.experience.label}>
        <div className="flex flex-col gap-16">
          {about.experience.entries.map((entry) => (
            <Reveal key={entry.title} className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
              <div>
                <h3 className="text-section font-semibold tracking-tight text-ink">{entry.title}</h3>
                <p className="text-section font-semibold tracking-tight text-quiet">{entry.subtitle}</p>
                <p className="mt-3 text-base text-quiet tabular-nums">{entry.years}</p>
                <ul className="mt-6 text-base text-body">
                  {entry.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              </div>
              <Photo photo={entry.photo} sizes={half} />
            </Reveal>
          ))}
        </div>
      </AboutSection>

      <AboutSection id="about-foundations" label={about.foundations.label}>
        <Reveal className="grid gap-10 md:grid-cols-2">
          {about.foundations.beliefs.map((belief) => (
            <div key={belief.title}>
              <h3 className="text-base font-medium text-ink">{belief.title}</h3>
              <p className="mt-2 text-base text-body">{belief.body}</p>
            </div>
          ))}
        </Reveal>
      </AboutSection>

      <AboutSection id="about-tangents" label={about.tangents.label} caseless>
        <Tangents />
      </AboutSection>
    </div>
  );
}
