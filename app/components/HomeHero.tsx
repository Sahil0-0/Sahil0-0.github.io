"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { SignatureHero } from "@/app/components/SignatureHero";

export function HomeHero() {
  const home = usePathname() === "/";
  const [met, setMet] = useState(home);
  if (home && !met) setMet(true);
  if (!met) return null;
  return (
    <div hidden={!home}>
      <SignatureHero />
    </div>
  );
}
