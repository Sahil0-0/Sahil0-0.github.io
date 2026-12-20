import { Reveal } from "@/app/components/Reveal";

type AboutSectionProps = {
  id: string;
  label: string;
  caseless?: boolean;
  children: React.ReactNode;
};

export function AboutSection({ id, label, caseless = false, children }: AboutSectionProps) {
  return (
    <section aria-labelledby={id} className="mt-24">
      <Reveal>
        <hr className="border-rule" />
        <h2 id={id} className={`mt-6 text-label font-medium text-quiet ${caseless ? "tracking-normal" : "uppercase"}`}>
          {label}
        </h2>
      </Reveal>
      <div className="mt-8">{children}</div>
    </section>
  );
}
