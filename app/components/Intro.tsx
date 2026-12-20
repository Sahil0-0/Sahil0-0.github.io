import { Greeting } from "@/app/components/Greeting";
import { IntroText } from "@/app/components/IntroText";
import { site } from "@/app/config/site";

export function Intro() {
  return (
    <section aria-label="Introduction">
      <Greeting text={site.greeting} emoji={site.wave} />
      <h1 className="mt-4 text-intro font-medium text-body">
        <IntroText parts={site.intro} />
      </h1>
    </section>
  );
}
