"use client";

import Image from "next/image";
import { useState } from "react";
import { about, spotify, type Album } from "@/app/config/about";
import { useSpotify } from "@/app/hooks/useSpotify";

const player = about.tangents.player;

const buttonClass =
  "min-h-11 cursor-pointer rounded-tile bg-wash px-3 text-label font-medium tracking-normal text-ink transition-[background-color,scale] duration-(--duration-quick) ease-entry hover:bg-chip motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink lg:min-h-9";

function clock(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function Mixtape({ albums }: { albums: Album[] }) {
  const [index, setIndex] = useState(0);
  const [missing, setMissing] = useState<string | null>(null);
  const { host, uri, playback, play } = useSpotify();
  const album = albums[index];
  const step = (by: number) => setIndex((current) => (current + by + albums.length) % albums.length);

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,var(--spacing-disc))_1fr] md:items-start">
      <div className="mx-auto w-full max-w-disc">
        <div className="relative aspect-square overflow-hidden rounded-full bg-tile shadow-tile">
          {album.cover && <Image src={album.cover} alt="" fill sizes="22rem" className="object-cover" />}
          <span aria-hidden className="frost frost-bl" />
          <span aria-hidden className="absolute inset-0 m-auto size-1/6 rounded-full border-4 border-canvas bg-canvas/60" />
        </div>
        <p className="mt-6 text-center text-base font-medium text-ink">{album.title}</p>
        <div className="mt-4 flex justify-between">
          <button type="button" onClick={() => step(-1)} className={buttonClass}>
            {player.previous}
          </button>
          <button type="button" onClick={() => step(1)} className={buttonClass}>
            {player.next}
          </button>
        </div>
      </div>
      <div>
        <ol aria-label={`${album.title} ${player.tracks}`} className="border-t border-rule">
          {album.tracks.map((track, number) => {
            const trackUri = track.spotify ? spotify.uri(track.spotify) : null;
            const current = trackUri !== null && trackUri === uri;
            const playing = current && playback !== null && !playback.isPaused;
            const key = `${album.title}-${number}`;
            return (
              <li key={key} data-current={current || undefined} className="group border-b border-rule data-current:bg-ink">
                <button
                  type="button"
                  aria-pressed={current}
                  aria-label={`${playing ? player.pause : player.play} ${track.title}`}
                  onClick={() => (trackUri ? play(trackUri) : setMissing(key))}
                  className="grid min-h-11 w-full cursor-pointer grid-cols-[2rem_1fr_auto] items-center gap-4 px-4 py-2.5 text-left text-base text-body tabular-nums focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ink group-data-current:text-canvas group-data-current:focus-visible:outline-canvas"
                >
                  <span className="text-quiet">{String(number + 1).padStart(2, "0")}</span>
                  <span className="text-ink group-data-current:text-canvas">{track.title}</span>
                  <span className="text-quiet">
                    {current && playback ? `${clock(playback.position)}/${clock(playback.duration)}` : track.length}
                  </span>
                </button>
                {missing === key && <p className="px-4 pb-3 pl-16 text-label tracking-normal text-quiet">{player.unlinked}</p>}
              </li>
            );
          })}
        </ol>
        <div ref={host} className="mt-6 overflow-hidden rounded-tile empty:hidden" />
      </div>
    </div>
  );
}
