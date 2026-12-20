"use client";

import { useContext } from "react";
import { NavStateContext } from "@/app/components/NavStateProvider";

export function useNavState() {
  return useContext(NavStateContext);
}
