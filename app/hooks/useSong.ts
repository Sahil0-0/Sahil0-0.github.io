"use client";

import { useEffect, useState } from "react";
import { song, type Song } from "@/app/config/song";

type Heard = { song: Song | null; picked: boolean };

export function useSong(): Heard {
  const [heard, setHeard] = useState<Heard>({ song: null, picked: false });

  useEffect(() => {
    if (!song.service) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const listen = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      const found = await fetch(song.service)
        .then((response) => (response.ok ? response.json() : null))
        .then((body: { song: Song | null } | null) => body?.song ?? null)
        .catch(() => null);
      if (!live) return;
      setHeard(found ? { song: found, picked: false } : { song: song.pick, picked: true });
      clearTimeout(timer);
      const left = found?.playing ? found.at + found.duration - found.progress - Date.now() + 2000 : song.every;
      timer = setTimeout(listen, Math.max(4000, Math.min(song.every, left)));
    };
    void listen();
    document.addEventListener("visibilitychange", listen);
    return () => {
      live = false;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", listen);
    };
  }, []);

  return heard;
}
