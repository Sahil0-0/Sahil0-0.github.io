"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SongVideo, youtubeId } from "@/app/components/SongVideo";
import { song as settings, type Song } from "@/app/config/song";
import { useTint } from "@/app/hooks/useTint";
import { onceSoundAllowed } from "@/app/lib/song-sound";

const pace = 34;
let draw: number | null = null;

function Slide({ text, moving }: { text: string; moving: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const node = box.current, line = node?.firstElementChild as HTMLElement | null;
    if (!node || !line) return;
    const measure = () => {
      const range = document.createRange();
      range.selectNodeContents(line);
      const wide = line.offsetWidth && range.getBoundingClientRect().width * (line.offsetWidth / (line.getBoundingClientRect().width || 1));
      setWidth(wide > node.clientWidth + 1 ? wide : 0);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [text]);

  const long = width > 0;
  return (
    <span ref={box} className="song-slide" data-long={long} data-moving={moving} style={{ "--time": `${Math.round(width / pace) + 3}s` } as CSSProperties}>
      <span>{text}</span>
      {long && <span aria-hidden="true">{text}</span>}
    </span>
  );
}

const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

function Progress({ song }: { song: Song }) {
  const [now, setNow] = useState(song.at);
  useEffect(() => {
    if (!song.playing) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [song.playing]);
  const passed = Math.max(0, Math.min(song.duration, song.progress + (song.playing ? Math.max(0, now - song.at) : 0)));
  return (
    <div className="song-time" aria-hidden="true">
      <span>{clock(passed)}</span>
      <span>-{clock(song.duration - passed)}</span>
      <div className="song-bar"><i style={{ transform: `scaleX(${song.duration ? passed / song.duration : 0})` }}/></div>
    </div>
  );
}

function Amv({ from, active, loud, onFail }: { from: string[]; active: boolean; loud: boolean; onFail: (amv: string) => void }) {
  const [drawn] = useState(() => draw ??= Math.random());
  const amv = from[Math.floor(drawn * from.length)];
  return <SongVideo key={amv} src={amv} active={active} loud={loud} onFail={() => onFail(amv)}/>;
}

export function SongCard({ song, picked, active }: { song: Song | null; picked: boolean; active: boolean }) {
  const tint = useTint(song?.cover ?? null);
  const [failed, setFailed] = useState<string[]>([]);
  const [near, setNear] = useState(false);
  const [muted, setMuted] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [opened, setOpened] = useState(active);
  if (active && !opened) setOpened(true);
  const { labels, logo } = settings;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const stop = onceSoundAllowed(() => { timer = setTimeout(() => setAllowed(true)); });
    return () => { stop(); clearTimeout(timer); };
  }, []);

  const amvs = settings.amvs.filter((amv) => !failed.includes(amv));
  const over = !amvs.some(youtubeId);
  if (!song && !amvs.length) return <strong>{labels.none}</strong>;

  const hovered = near && active;
  const quiet = muted || !allowed;

  return (
    <div
      className="song-card"
      data-over={over}
      data-video={amvs.length > 0}
      data-song={!!song}
      data-hovered={hovered}
      style={{ "--tint": tint } as CSSProperties}
      onPointerEnter={(event) => setNear(event.pointerType !== "touch")}
      onPointerLeave={() => setNear(false)}
      onFocus={(event) => { if (event.target.matches(":focus-visible")) setNear(true); }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setNear(false); }}
    >
      {amvs.length > 0 && (opened ? <Amv from={amvs} active={active} loud={active && !quiet} onFail={(amv) => setFailed((before) => [...before, amv])}/> : <div className="song-video"/>)}
      {song && over && <div className="song-fade"/>}
      {song && (
        <div className="song-info">
          <div className="song-what">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {song.cover && <img className="song-cover" src={song.cover} alt="" width={65} height={65} draggable={false}/>}
            <div>
              <span className="sr-only">{picked ? labels.pick : song.playing ? labels.playing : labels.last}</span>
              <strong><Slide text={song.title} moving={active}/></strong>
              <div className="song-artists"><Slide text={song.artists.join(", ")} moving={active}/></div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...logo} alt={logo.alt} draggable={false}/>
          </div>
          <Progress key={`${song.url}${song.at}`} song={song}/>
        </div>
      )}
      {song && <a href={song.url} target="_blank" rel="noreferrer" className="song-open" aria-label={`${labels.open}: ${song.title}`} title={labels.open}/>}
      {over && amvs.length > 0 && (
        <button type="button" className="song-mute" aria-label={quiet ? labels.unmute : labels.mute} aria-pressed={quiet} onClick={() => setMuted(!quiet)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M11 5 6 9H3a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h3l5 4V5Z" fill="currentColor"/>
            <path d={quiet ? "m22 9-6 6M16 9l6 6" : "M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"}/>
          </svg>
        </button>
      )}
    </div>
  );
}
