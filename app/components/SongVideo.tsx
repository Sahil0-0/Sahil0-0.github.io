"use client";

import { useEffect, useRef } from "react";
import { song } from "@/app/config/song";
import { fadeTime, onceSoundAllowed, openSound } from "@/app/lib/song-sound";

type Player = { mute: () => void; unMute: () => void; setVolume: (percent: number) => void; playVideo: () => void; seekTo: (seconds: number) => void; getCurrentTime?: () => number; destroy: () => void };
type PlayerOptions = {
  host: string;
  width: string;
  height: string;
  videoId: string;
  playerVars: Record<string, string | number>;
  events: { onReady: (event: { target: Player }) => void; onStateChange: (event: { data: number }) => void; onError: () => void };
};
type YouTube = { Player: new (element: HTMLElement, options: PlayerOptions) => Player };

declare global {
  interface Window {
    YT?: Partial<YouTube>;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let loading: Promise<YouTube> | null = null;

function loadYouTube() {
  loading ??= new Promise<YouTube>((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YouTube);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => { loading = null; script.remove(); reject(new Error("YouTube did not load")); };
    document.head.append(script);
  });
  return loading;
}

export const youtubeId = (link: string) => link.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1];
const endedState = 0;
const pausedState = 2;

const places = new Map<string, number>();
const wantsStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function YouTubeVideo({ id, onFail }: { id: string; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const fail = useRef(onFail);
  useEffect(() => { fail.current = onFail; }, [onFail]);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    let live = true;
    let player: Player | undefined;
    let stopWaiting = () => {};
    let loudSince = 0;
    const still = wantsStill();
    loadYouTube().then((youtube) => {
      if (!live) return;
      const slot = host.appendChild(document.createElement("div"));
      player = new youtube.Player(slot, {
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        videoId: id,
        playerVars: { autoplay: still ? 0 : 1, mute: 1, controls: still ? 1 : 0, playsinline: 1, rel: 0, disablekb: 1, start: Math.floor(places.get(id) ?? 0) },
        events: {
          onReady: ({ target }) => {
            if (!live || still) return;
            target.playVideo();
            stopWaiting = onceSoundAllowed(() => {
              loudSince = Date.now();
              target.setVolume(song.volume);
              target.unMute();
            });
          },
          onStateChange: ({ data }) => {
            if (data === endedState) { player?.seekTo(0); player?.playVideo(); return; }
            if (data !== pausedState || Date.now() - loudSince > 1000) return;
            loudSince = 0;
            player?.mute();
            player?.playVideo();
          },
          onError: () => { if (live) fail.current(); },
        },
      });
    }).catch(() => { if (live) fail.current(); });
    return () => { live = false; stopWaiting(); places.set(id, player?.getCurrentTime?.() ?? places.get(id) ?? 0); player?.destroy(); host.replaceChildren(); };
  }, [id]);

  return <div ref={box} className="song-video"/>;
}

function FileVideo({ src, active, loud, onFail }: { src: string; active: boolean; loud: boolean; onFail: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const sound = useRef<ReturnType<typeof openSound> | null>(null);

  useEffect(() => {
    const node = video.current;
    if (!node) return;
    node.currentTime = places.get(src) ?? 0;
    return () => {
      places.set(src, node.currentTime);
      sound.current?.close();
      sound.current = null;
    };
  }, [src]);

  useEffect(() => {
    const node = video.current;
    if (!node || wantsStill()) return;
    if (active) { node.play().catch(() => {}); return; }
    const timer = setTimeout(() => node.pause(), fadeTime * 1000);
    return () => clearTimeout(timer);
  }, [active]);

  useEffect(() => {
    if (!video.current || wantsStill()) return;
    if (loud) sound.current ??= openSound(video.current);
    sound.current?.setLoud(loud);
  }, [loud]);

  return <div className="song-video"><video ref={video} src={src} muted loop playsInline disablePictureInPicture onError={onFail}/></div>;
}

export function SongVideo({ src, active, loud, onFail }: { src: string; active: boolean; loud: boolean; onFail: () => void }) {
  const id = youtubeId(src);
  if (!id) return <FileVideo src={src} active={active} loud={loud} onFail={onFail}/>;
  return active ? <YouTubeVideo id={id} onFail={onFail}/> : <div className="song-video"/>;
}
