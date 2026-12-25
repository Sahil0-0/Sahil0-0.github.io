"use client";

import { createContext } from "react";

export const swarmEntry = { running: true };

export const InSwarmContent = createContext(false);

export function SwarmContent({ children }: { children: React.ReactNode }) {
  return <InSwarmContent value>{children}</InSwarmContent>;
}
