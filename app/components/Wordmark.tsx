import Link from "next/link";
import { site } from "@/app/config/site";

export function Wordmark({ boxed = false }: { boxed?: boolean }) {
  const box = boxed ? "inline-flex h-12 items-center rounded-tile bg-wash px-4" : "";
  return (
    <Link
      href={site.nav.aboutPath}
      className={`${box} text-lead font-semibold tracking-tight text-ink transition-[scale] duration-(--duration-spring) ease-spring motion-safe:active:scale-95 motion-safe:active:duration-(--duration-press) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {site.wordmark}
    </Link>
  );
}
