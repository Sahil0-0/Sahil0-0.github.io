"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import * as T from "three";
import { createMast, disposeMast, type MastKey, type MastPart } from "@/app/lib/signature/mast-scene";
import { aliases, ledDigits } from "@/app/lib/signature/sign-art";
import { loadPrints, mascotAsset, type Gaze } from "@/app/lib/signature/mascot-plate";
import { songFace } from "@/app/lib/signature/signal-face";
import { soundPulse } from "@/app/lib/song-sound";
import { mottoKeys } from "@/app/lib/signature/rear-art";
import { createWall } from "@/app/lib/signature/wall";
import { createCan } from "@/app/lib/signature/spray-can";
import { flight } from "@/app/lib/flight";
import { diskFlight, swarm } from "@/app/config/motion";
import { site } from "@/app/config/site";
import { song as songSettings } from "@/app/config/song";
import { useSong } from "@/app/hooks/useSong";
import { AboutPanel } from "@/app/components/AboutPanel";
import { SocialCard } from "@/app/components/SocialCard";
import { SongCard } from "@/app/components/SongCard";
import { SignFace } from "@/app/components/SocialSign";
import { Icon } from "@/app/components/Icon";
import { Stickers } from "@/app/components/Stickers";

const tasks: Record<MastKey, string> = { spine: "mast", identity: "mascot plate", name: "name tag", socials: "socials", work: "work", clock: "clock", art: "art plate", motto: "motto keys", ahead: "arrow", voltage: "danger sign", phone: "payphone" };
const total = 3.85;
const arrival = 1.2;
const turns: boolean = false;
const nudge = 32, patience = 500, roll = Math.PI * 2, tilt = .065, lean = -.06, margin = 28, push = 1.15;
let dry = false;
type Loader = { renderer: T.WebGLRenderer; wall: ReturnType<typeof createWall>; attach: () => void; step: (now: number) => boolean; draw: (now: number) => void; clock: () => number; skipped: () => boolean };
const spread: Partial<Record<MastKey, number>> = { identity: .2, socials: .45, work: .75, clock: .7 };
const dizzyAt = 4.6;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => 1 - (1 - clamp(v)) ** 3;
const smooth = (v: number) => { const p = clamp(v); return p*p*(3-2*p); };
const lerp = (a: number, b: number, t: number) => a + (b-a)*t;

type Focus = "name" | "identity" | "socials" | "work" | "clock" | "day" | "play" | "phone" | "art" | "motto" | "ahead" | "voltage";
const popupFocus = new Set<Focus>(["socials","clock","day","play","phone"]);
const keepsColour = new Set<string>(["identity","name","phone","motto","voltage"]);
function pinNote(host: HTMLElement | null, node: HTMLElement | null, x: number, y: number) {
  if (!host || !node) return;
  const b = host.getBoundingClientRect(), half = node.offsetWidth / 2 + 8, below = y - b.top + 24;
  const left = Math.max(half, Math.min(b.width - half, x - b.left));
  const top = below + node.offsetHeight > b.height - 8 ? y - b.top - node.offsetHeight - 12 : below;
  node.style.translate = `calc(${left}px - 50%) ${top}px`;
}
const lampKeys: Focus[] = ["clock","day","play"];
const rearKeys = new Set<MastKey>(["art","motto","ahead","phone","voltage"]);
type Point = { x: number; y: number };
type Spring = { x: number; v: number };
const spring = (x: number): Spring => ({ x, v: 0 });
function settleTo(s: Spring, goal: number, rate: number, seconds: number) {
  const d = s.x - goal, decay = Math.exp(-rate * seconds), pull = (s.v + rate * d) * seconds;
  s.v = (s.v - rate * pull) * decay;
  s.x = goal + (d + pull) * decay;
  return s.x;
}
type Bounds = { x: number; y: number; w: number; h: number };

function ClockPixels({value}:{value:string}){
  let offset=0;
  const points:{x:number;y:number;lit:boolean}[]=[];
  for(const digit of value){
    const rows=ledDigits[digit]??ledDigits["-"];
    rows.forEach((row,y)=>[...row].forEach((pixel,x)=>points.push({x:offset+x,y,lit:pixel==="1"})));
    offset+=rows[0].length+1;
  }
  return <svg viewBox={`-1 -1 ${offset+1} 9`} className="signature-led" aria-hidden="true">{points.map(({x,y,lit})=><circle key={`${x}:${y}`} cx={x} cy={y} r={.37} fill="currentColor" opacity={lit?1:.085}/>)}</svg>;
}

function arrow(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, text: string, opacity: number, room = Infinity) {
  ctx.save(); ctx.globalAlpha = opacity; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 15); ctx.lineTo(4, 11.2); ctx.lineTo(7, 17.5); ctx.lineTo(9.6, 16.3); ctx.lineTo(6.8, 10.2); ctx.lineTo(11.8, 10.2); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = "white"; ctx.lineWidth = 1.2; ctx.lineJoin = "round"; ctx.stroke();
  ctx.font = `500 ${swarm.label+1}px Inter, sans-serif`; ctx.textBaseline = "middle";
  const w = ctx.measureText(text).width+12; ctx.fillStyle = color;
  const left = Math.min(11, room-6-w-Math.min(x,room));
  ctx.beginPath(); ctx.roundRect(left, 18, w, 17, 3); ctx.fill();
  ctx.fillStyle = "white"; ctx.fillText(text, left+6, 26.5); ctx.restore();
}
function frame(ctx: CanvasRenderingContext2D, b: Bounds, color: string, alpha: number, w: number, h: number) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.lineWidth = 1; ctx.strokeStyle = color; ctx.strokeRect(b.x, b.y, b.w, b.h);
  ctx.globalAlpha = alpha * .16; ctx.setLineDash([3, 5]);
  for (const x of [b.x,b.x+b.w]) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (const y of [b.y,b.y+b.h]) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  ctx.setLineDash([]); ctx.globalAlpha = alpha; ctx.fillStyle = "#fff";
  for (const [x,y] of [[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]]) { ctx.fillRect(x-3,y-3,6,6); ctx.strokeRect(x-3,y-3,6,6); }
  const text = `${Math.round(b.w)} × ${Math.round(b.h)}`; ctx.font = `500 ${swarm.tag+1}px Inter, sans-serif`; ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width + 10, tx = b.x + b.w*.5 - tw*.5, ty = b.y+b.h+5;
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(tx,ty,tw,15,3); ctx.fill(); ctx.fillStyle = "white"; ctx.fillText(text,tx+5,ty+7.5); ctx.restore();
}

const portrait = "(max-aspect-ratio: 1/1)";
const watchShape = (changed: () => void) => {
  const query = window.matchMedia(portrait);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};

function jump(event: MouseEvent<HTMLAnchorElement>) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById("renovation");
  if (!target?.getClientRects().length) return;
  event.preventDefault(); target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
}

export function SignatureHero() {
  const stage = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const docked = useRef(false);
  const [aside, setAside] = useState(false);
  const [built, setBuilt] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLCanvasElement>(null);
  const tall = useSyncExternalStore(watchShape, () => window.matchMedia(portrait).matches, () => false);
  const loader = useRef<Loader | null>(null);
  const [staged,setStaged] = useState(false);
  const pictures = useRef<HTMLImageElement[] | null>(null);
  const [prints,setPrints] = useState<HTMLImageElement[] | null>(null);
  const [focused,setFocused] = useState<Focus | null>(null);
  const focusRef = useRef<Focus | null>(null);
  const [card,setCard] = useState<Focus | null>(null);
  if (focused && popupFocus.has(focused) && focused !== card) setCard(focused);
  const spinRequest = useRef(0);
  const nameRequest = useRef(0);
  const [aliasIndex,setAliasIndex]=useState(0);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const popup = useRef<HTMLDivElement>(null);
  const note = useRef<HTMLSpanElement>(null);
  const keysDown = useRef<boolean[]>([false,false]);
  const wake = useRef<()=>void>(()=>{});
  const audio = useRef<AudioContext | null>(null);
  const focus = (key: Focus) => { clearTimeout(closeTimer.current); focusRef.current=key; setFocused(key); };
  const blur = () => { clearTimeout(closeTimer.current); closeTimer.current=setTimeout(()=>{focusRef.current=null;setFocused(null);},250); };

  // With WebGL running, the stage works out which signal a pointer pressed.
  const pressLamp = (event: MouseEvent, key: Focus) => { if (event.detail === 0 || stage.current?.dataset.mode !== "webgl") focus(key); };

  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const [clock, setClock] = useState("--:--");
  const clockRef=useRef("--:--");
  const { song, picked } = useSong();
  const songCard=!!songSettings.service||songSettings.amvs.length>0;
  const signalText=song?`${song.title} - ${song.artists[0]}`:"";
  const signalRef=useRef(signalText);
  useEffect(()=>{signalRef.current=signalText;},[signalText]);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    let live=true;
    loadPrints().then(images=>{if(live){pictures.current=images;setPrints(images);}}).catch(()=>{if(live && stage.current)stage.current.dataset.mode="fallback";});
    const update = () => {const value=new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata", hour12: false }).format(new Date());clockRef.current=value;setClock(value);};
    update(); const timer = setInterval(update, 1000 * 15);
    return () => { clearInterval(timer); clearTimeout(copyTimer.current); clearTimeout(closeTimer.current); live=false; void audio.current?.close(); audio.current=null; };
  }, []);

  useEffect(() => {
    let edge = 0;
    const read = () => {
      const y = window.scrollY, room = !!panel.current?.offsetWidth;
      edge = docked.current ? Math.max(edge, y) : Math.min(edge, y);
      const next = room && (docked.current ? y > 0 && edge - y < nudge : y - edge > nudge);
      if (next === docked.current) return;
      docked.current = next; edge = y; setAside(next); wake.current();
    };
    read();
    window.addEventListener("scroll", read, { passive: true }); window.addEventListener("resize", read);
    return () => { window.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);

  useEffect(() => {
    const host = stage.current, surface = canvas.current, layer = overlay.current, page = document.documentElement;
    const ctx = layer?.getContext("2d");
    if (!host || !surface || !layer || tall !== window.matchMedia(portrait).matches) return;
    if (!ctx) { host.dataset.mode = "fallback"; return; }
    let renderer: T.WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ canvas: surface, alpha: true, antialias: false, powerPreference: "low-power" }); }
    catch { host.dataset.mode = "fallback"; return; }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth<1024?2:1.4));
    const wall = createWall(renderer, getComputedStyle(page).getPropertyValue("--color-canvas").trim() || "#f9f9f9", tall);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, begun = 0, last = 0, clock = 0, seconds = 0, rate = 1, attached = false, skipped = false, sprays = wall.reveal(0, 0);
    const cans = sprays.map(createCan);
    host.dataset.mode = "webgl";
    const fit = () => {
      const width = Math.min(host.clientWidth, window.innerWidth), height = Math.min(host.clientHeight, Math.max(560, window.innerHeight));
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(width, height, false); wall.resize(width, height);
      layer.width = Math.round(width*dpr); layer.height = Math.round(height*dpr); ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    const observer = new ResizeObserver(fit); observer.observe(host); fit();
    const hurry = () => { rate = 4; };
    const events = ["wheel", "touchmove", "pointerdown", "keydown"] as const;
    const release = () => { page.style.overflow = ""; for (const name of events) window.removeEventListener(name, hurry); };
    const step = (now: number) => {
      if (!last) {
        begun = last = now;
        if (still || dry || window.scrollY > 40) { clock = wall.dry; skipped = true; wall.recede(1); }
        else { page.style.overflow = "hidden"; for (const name of events) window.addEventListener(name, hurry, { passive: true }); }
      }
      seconds = Math.min(50, now - last) / 1000; last = now;
      const ready = !!pictures.current;
      if (!attached && (ready && clock < .05 || clock >= wall.ends + .3)) setStaged(true);
      if (attached || !ready && now - begun > patience || clock > 0) clock = Math.min(wall.dry, clock + seconds * rate);
      if (clock >= wall.ends + .3 || now - begun > 12000 || host.dataset.mode === "fallback") release();
      if (clock >= wall.ends) dry = true;
      sprays = wall.reveal(smooth(clock / .7), clock);
      return clock < wall.dry;
    };
    const draw = (now: number) => sprays.forEach((spray, i) => cans[i](ctx, spray, Math.min(host.clientHeight * .19, host.clientWidth * .27), now + i * 700, seconds));
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      step(now); ctx.clearRect(0, 0, layer.width, layer.height); draw(now); wall.render();
    };
    renderer.debug.onShaderError = () => { host.dataset.mode = "fallback"; cancelAnimationFrame(raf); release(); };
    loader.current = { renderer, wall, step, draw, clock: () => clock, skipped: () => skipped, attach: () => { attached = true; cancelAnimationFrame(raf); observer.disconnect(); } };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); observer.disconnect(); release(); wall.dispose(); renderer.resetState(); renderer.dispose(); loader.current = null; };
  }, [tall]);

  useEffect(() => {
    const host = stage.current, surface = canvas.current, layer = overlay.current;
    const shared = loader.current;
    if (!host || !surface || !layer || !prints || !staged || !shared) return;
    const { renderer, wall } = shared; shared.attach();
    const labels: Partial<Record<MastKey, HTMLDivElement>> = {};
    for (const el of host.querySelectorAll<HTMLDivElement>("[data-mast-key]")) labels[el.dataset.mastKey as MastKey] = el;
    const ctx = layer.getContext("2d"); if (!ctx) { host.dataset.mode = "fallback"; return; }
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-4,4,4,-4,.1,50);
    let middle=4.27;
    camera.position.set(-.16,middle+.73,15); camera.lookAt(-.36,middle,0);
    // The labels and swarm are projected before the first WebGL render.
    camera.updateMatrixWorld(true);
    const { root, parts, plucks, blow, setAlias, eye, head, updateSignal, lamps, keys, graffiti } = createMast(renderer,prints[0],prints[1],tall); scene.add(root);
    wall.prime(scene,camera);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, dpr = 1, yaw = -.10, pitch = 0, raf = 0, visible = true, dirty = true;
    let start=0, turn=0, turnTarget=0, parked=docked.current, stageWidth=0, textEdge=0;
    let drag: {id:number;x:number;start:number;active:boolean}|null=null, suppressClickUntil=0;
    const identity=parts.find(p=>p.key==="identity")?.group;
    const baseIdentityYaw=identity?.rotation.y??0;
    const front=parts.slice(1,6).reduce((box,p)=>box.union(p.bounds),new T.Box3());
    const socials=parts.find(p=>p.key==="socials")!.bounds;
    const tip=new T.Vector3(socials.min.x,(socials.min.y+socials.max.y)/2,socials.max.z),reach=new T.Vector3(),pose=new T.Euler();
    const nameFace=parts.find(p=>p.key==="name")?.group;
    const nameYaw=nameFace?.rotation.y??0;
    let nameTurns=nameRequest.current,currentAlias=nameTurns%aliases.length;
    if(currentAlias)setAlias(currentAlias);
    delete host.dataset.complete;
    const workPart=parts.find(p=>p.key==="work");
    const disk=workPart?.face;
    let lastGlitch=0,lastSignalFace="",lastSignalTime="";
    let sunk=0,cleared=0,away=false,drawn=false;

    let previousFocus:Focus|null=null;
    let energy=0,dizzy=0,dizzyUntil=-Infinity,facing=0;
    let panX=0, panY=0, zoom=1, last=0;
    const motion={yaw:spring(yaw),pitch:spring(pitch),panX:spring(panX),panY:spring(panY),turn:spring(turn),zoom:spring(1),spin:spring(spinRequest.current*Math.PI*2),name:spring(nameTurns*Math.PI*2),dock:spring(parked?1:0)};
    let stirred=.15,blown=0;
    const wind=(now:number)=>{
      const seconds=now/1000,calm=.15+.06*Math.sin(seconds*.43)+.04*Math.sin(seconds*1.1+2),rush=Math.min(.3,Math.abs(motion.turn.v)*.05+Math.abs(motion.dock.v)*.08);
      stirred+=(calm+rush-stirred)*(1-Math.exp(-Math.min(50,now-blown)/220));blown=now;blow(seconds,stirred);
    };
    let springing=false,plucked:Focus|null=null;
    const orbit: Record<Focus,{yaw:number;pitch:number;x:number;y:number}> = {
      name:{yaw:-.09,pitch:.045,x:.02,y:.5},
      identity:{yaw:-.09,pitch:.025,x:.04,y:.24},
      socials:{yaw:-.18,pitch:0,x:-.3,y:0},
      work:{yaw:-.07,pitch:-.015,x:.1,y:-.14},
      clock:{yaw:-.02,pitch:-.003,x:.44,y:-.03},
      day:{yaw:-.02,pitch:-.021,x:.44,y:-.14},
      play:{yaw:-.02,pitch:-.04,x:.44,y:-.24},
      phone:{yaw:-.16,pitch:-.019,x:-.22,y:-.19},
      art:{yaw:-.086,pitch:.022,x:.05,y:.22},
      motto:{yaw:-.062,pitch:.045,x:.14,y:.5},
      ahead:{yaw:-.02,pitch:-.004,x:.35,y:-.04},
      voltage:{yaw:-.063,pitch:-.045,x:.13,y:-.45},
    };
    const keyState=keys.map(()=>({z:0,v:0}));
    // An orthographic view hides travel along the view axis, so a pressed cap also dips, narrows and darkens.
    const keyTints=keys.map(k=>{const found:{color:T.Color;base:T.Color}[]=[];k.cap.traverse(o=>{if(o instanceof T.Mesh){const m=o.material as T.ShaderMaterial;if(m.uniforms?.tint?.value instanceof T.Color)found.push({color:m.uniforms.tint.value,base:m.uniforms.tint.value.clone()});}});return found;});
    let held:{id:number;index:number}|null=null;
    const gaze:Gaze={x:1,y:0,left:0,right:1,dizzy:0,swirl:0};
    let cursor:{x:number;y:number}|null=null,cursorAt=-Infinity,blinkAt=-Infinity,nextBlink=0,awake=false,awakeAt=-Infinity;
    const look=(e:PointerEvent)=>{cursor={x:e.clientX,y:e.clientY};cursorAt=performance.now();pinNote(host,note.current,e.clientX,e.clientY);};
    const blinkShape=(since:number)=>since<0||since>=260?0:since<90?smooth(since/90):since<130?1:1-smooth((since-130)/130);
    const watch=(now:number,dt:number)=>{
      const moving=now-cursorAt<1400;
      if(moving!==awake){awake=moving;awakeAt=now;nextBlink=now+1500;blinkAt=-Infinity;}
      let aimX=1,aimY=0;
      if(moving&&cursor){
        const at=eye.mesh.localToWorld(eye.center.clone()).project(camera),b=host.getBoundingClientRect();
        aimX=Math.max(-1,Math.min(1,(cursor.x-b.left-(at.x*.5+.5)*b.width)/280));
        aimY=Math.max(-1,Math.min(1,(cursor.y-b.top-(.5-at.y*.5)*b.height)/220));
      }
      const follow=reduced?1:1-Math.exp(-dt/70);
      gaze.x+=(aimX-gaze.x)*follow;gaze.y+=(aimY-gaze.y)*follow;
      if(moving&&!reduced&&now>=nextBlink){blinkAt=now;nextBlink=now+3000;}
      const turned=reduced?1:smooth((now-awakeAt)/110);
      gaze.left=blinkShape(now-blinkAt);
      gaze.right=moving?Math.max(gaze.left,1-turned):turned;
      const angle=turn+motion.spin.x,swept=Math.abs(angle-facing);facing=angle;
      energy=energy*Math.exp(-dt/900)+(!reduced&&host.dataset.complete==="true"?swept:0);
      if(energy>dizzyAt)dizzyUntil=now+1500;
      dizzy=Math.max(0,Math.min(1,dizzy+(now<dizzyUntil?dt/260:-dt/420)));
      gaze.dizzy=smooth(dizzy);if(dizzy>0)gaze.swirl+=dt*.0062*(.35+.65*gaze.dizzy);
      if(!reduced)head.rotation.z=.085*gaze.dizzy*Math.sin(gaze.swirl*.85);
      return eye.draw(gaze);
    };
    let graffitiStart=-1,graffitiRunning=false,graffitiDone=false;
    const ray=new T.Raycaster(),ndc=new T.Vector2();
    const castAt=(x:number,y:number,targets:T.Object3D[])=>{
      const b=host.getBoundingClientRect();
      ndc.set((x-b.left)/b.width*2-1,-((y-b.top)/b.height*2-1));ray.setFromCamera(ndc,camera);
      return ray.intersectObjects(targets,true).find(h=>h.object instanceof T.Mesh);
    };
    const keyCaps=keys.map(k=>k.cap);
    const keyAt=(x:number,y:number)=>{const hit=castAt(x,y,keyCaps);return hit?keys.findIndex(k=>k.cap===hit.object||k.cap.getObjectById(hit.object.id)!==undefined):-1;};
    const rearGroups=["art","motto","voltage"].map(k=>parts.find(p=>p.key===k)!.group);
    const rearFocus=(object:T.Object3D):Focus|null=>{
      for(const [i,g] of rearGroups.entries()) if(g===object||g.getObjectById(object.id))return (["art","motto","voltage"] as const)[i];
      return null;
    };
    const lampPart=parts.find(p=>p.key==="clock")!,dial=lampPart.face!;
    const casings=lampPart.meshes.filter(m=>dial.getObjectById(m.id)&&!(m.material as T.ShaderMaterial).defines.BREEZE);
    // Any side of a signal's casing or visor counts, not just its lens.
    const lampAt=(x:number,y:number):Focus|null=>{
      if(labels.clock?.inert)return null;
      const hit=castAt(x,y,casings);if(!hit)return null;
      const height=dial.worldToLocal(hit.point.clone()).y,near=lamps.reduce((a,b)=>Math.abs(b.y-height)<Math.abs(a.y-height)?b:a);
      return Math.abs(near.y-height)<.54?lampKeys[lamps.indexOf(near)]:null;
    };
    const facingBack=()=>Math.cos(turn)<-.3&&host.dataset.complete==="true";
    const bgTone = getComputedStyle(document.documentElement).getPropertyValue("--color-ink").trim() || "#1f1f1f";
    const shade = getComputedStyle(document.documentElement).getPropertyValue("--color-emphasis").trim() || "#464646";
    const active = getComputedStyle(document.documentElement).getPropertyValue("--color-active").trim() || "#002fff";
    const agents = [bgTone, shade, active, bgTone, shade, active];
    host.dataset.mode = "webgl";
    wake.current=()=>{dirty=true;};

    const resize = () => {
      // Bound the backing buffers even if styles are late, stale, or disabled.
      width = Math.min(host.clientWidth, window.innerWidth);
      height = Math.min(host.clientHeight, Math.max(560, window.innerHeight));
      if (!width || !height) return;
      stageWidth = width - (panel.current?.offsetWidth ?? 0);
      const column = panel.current?.firstElementChild;
      textEdge = column ? width - stageWidth - parseFloat(getComputedStyle(column).paddingRight) + margin : 0;
      const aspect = width/height, half = tall ? Math.max(4.9, 2.72/aspect) : Math.max(4.13, 4.58/aspect);
      if(tall)middle=8.72-half+(half-4.9)*.4;
      camera.left = -half*aspect; camera.right = half*aspect; camera.top = half; camera.bottom = -half; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
      renderer.setSize(width, height, false); wall.resize(width,height);
      dpr = Math.min(window.devicePixelRatio || 1, 2); layer.width = Math.round(width*dpr); layer.height = Math.round(height*dpr); ctx.setTransform(dpr,0,0,dpr,0,0); dirty = true;
    };
    const card={w:240,h:120};
    const cardObserver=new ResizeObserver(()=>{const node=popup.current;if(node?.offsetWidth){card.w=node.offsetWidth;card.h=node.offsetHeight;dirty=true;}});
    if(popup.current)cardObserver.observe(popup.current);
    const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host); resize();
    const intersection = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) dirty = true; }); intersection.observe(host);
    let intent:ReturnType<typeof setTimeout>|undefined,wanted:Focus|null=null;
    type Box={left:number;top:number;right:number;bottom:number};
    let home:Box|null=null;
    const anchor={x:0,y:0};
    const boxOf=(key:Focus):Box|null=>{
      const lamp=lamps[lampKeys.indexOf(key)];
      if(lamp){
        const spots=[...lamp.face,...lamp.back].map(point=>project(point,dial)),xs=spots.map(s=>s.x),ys=spots.map(s=>s.y),h=host.getBoundingClientRect();
        return {left:h.left+Math.min(...xs),top:h.top+Math.min(...ys),right:h.left+Math.max(...xs),bottom:h.top+Math.max(...ys)};
      }
      const el=host.querySelector(`[data-focus-key="${key}"]`);
      if(el)return el.getBoundingClientRect();
      const part=parts.find(p=>p.key===key);if(!part)return null;
      const b=projectedBounds(part),h=host.getBoundingClientRect();
      return {left:h.left+b.x,top:h.top+b.y,right:h.left+b.x+b.w,bottom:h.top+b.y+b.h};
    };
    const select=(key:Focus)=>{
      clearTimeout(intent);intent=undefined;wanted=key;clearTimeout(closeTimer.current);
      if(focusRef.current===key)return;
      home=boxOf(key);focusRef.current=key;setFocused(key);wake.current();
    };
    const deselect=()=>{home=null;if(focusRef.current){clearTimeout(closeTimer.current);focusRef.current=null;setFocused(null);wake.current();}};
    const request=(key:Focus|null)=>{
      if(key===focusRef.current){clearTimeout(intent);intent=undefined;clearTimeout(closeTimer.current);wanted=key;return;}
      if(key===wanted&&intent!==undefined)return;
      wanted=key;clearTimeout(intent);clearTimeout(closeTimer.current);
      const open=focusRef.current!==null&&popupFocus.has(focusRef.current);
      intent=setTimeout(()=>{intent=undefined;if(key)select(key);else deselect();},key?(open?60:30):120);
    };
    const clearFocus=()=>{clearTimeout(intent);intent=undefined;wanted=null;host.dataset.cursor="";deselect();};
    const holds=(e:PointerEvent)=>{
      if(!home)return false;
      const card=focusRef.current&&popupFocus.has(focusRef.current)?popup.current?.getBoundingClientRect():undefined;
      const left=Math.min(home.left,card?.left??home.left)-8,top=Math.min(home.top,card?.top??home.top)-8;
      const right=Math.max(home.right,card?.right??home.right)+8,bottom=Math.max(home.bottom,card?.bottom??home.bottom)+8;
      return e.clientX>=left&&e.clientX<=right&&e.clientY>=top&&e.clientY<=bottom;
    };
    const partAt=(e:PointerEvent):Focus|null=>{
      const found=facingBack()?castAt(e.clientX,e.clientY,rearGroups):undefined;
      const hit=found?rearFocus(found.object):null;
      if(hit)return hit;
      const flat=((e.target as HTMLElement).closest<HTMLElement>("[data-focus-key]")?.dataset.focusKey as Focus|undefined)??null;
      return flat&&!lampKeys.includes(flat)?flat:lampAt(e.clientX,e.clientY)??flat;
    };
    const down=(e:PointerEvent)=>{
      if(e.button!==0||!e.isPrimary||host.dataset.complete!=="true")return;
      if((e.target as HTMLElement).closest(".signature-popover, .signature-sticker"))return;
      if(facingBack()){
        const index=keyAt(e.clientX,e.clientY);
        if(index>=0){
          held={id:e.pointerId,index};host.setPointerCapture(e.pointerId);setKey(index,true);
          select("motto");dirty=true;return;
        }
      }
      drag={id:e.pointerId,x:e.clientX,start:turn,active:false};
    };
    const move = (e: PointerEvent) => {
      if(held&&held.id===e.pointerId)return;
      if(!drag&&e.pointerType!=="touch"&&host.dataset.complete==="true"){
        if((e.target as HTMLElement).closest(".signature-sticker")){host.dataset.cursor="";request(null);return;}
        if((e.target as HTMLElement).closest(".signature-popover"))request(focusRef.current);
        else{
          const next=partAt(e),current=focusRef.current;
          host.dataset.cursor=!next?"":next==="motto"&&keyAt(e.clientX,e.clientY)>=0?"key":"part";
          const near=current!==null&&Math.hypot(e.clientX-anchor.x,e.clientY-anchor.y)<18;
          if(next===current){anchor.x=e.clientX;anchor.y=e.clientY;request(next);}
          else if(next===null&&holds(e))request(current);
          else if(!near){anchor.x=e.clientX;anchor.y=e.clientY;request(next);}
        }
      }
      if(drag&&drag.id===e.pointerId){
        const dx=e.clientX-drag.x;
        if(turns&&!drag.active&&Math.abs(dx)>7){
          drag.active=true;host.dataset.dragging="true";host.setPointerCapture(e.pointerId);clearFocus();
        }
        if(drag.active){
          turnTarget=drag.start+dx*(tall?.012:.009);dirty=true;return;
        }
      }
    };
    const end=(e:PointerEvent)=>{
      if(held&&held.id===e.pointerId){setKey(held.index,false);if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);held=null;dirty=true;return;}
      if(!drag||drag.id!==e.pointerId)return;
      if(drag.active){suppressClickUntil=performance.now()+320;turnTarget+=Math.max(-1.4,Math.min(1.4,motion.turn.v*.14));if(host.hasPointerCapture(e.pointerId))host.releasePointerCapture(e.pointerId);}
      else if(e.type==="pointerup"){const part=partAt(e);if(part)select(part);else deselect();}
      drag=null;host.dataset.dragging="false";dirty=true;
    };
    const click=(e:Event)=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopPropagation();}};
    const key=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){clearFocus();return;}
      if(!turns||e.target!==host||!["ArrowLeft","ArrowRight","Home","End"].includes(e.key))return;
      e.preventDefault();clearFocus();
      turnTarget=e.key==="Home"?0:e.key==="End"?Math.PI:turnTarget+(e.key==="ArrowLeft"?-.55:.55);dirty=true;
    };
    const leave=(e:PointerEvent)=>{if(e.pointerType!=="touch")request(null);};
    window.addEventListener("pointermove",look,{passive:true});window.addEventListener("pointerdown",look,{passive:true});
    host.addEventListener("pointerdown",down);host.addEventListener("pointermove",move);host.addEventListener("pointerup",end);host.addEventListener("pointercancel",end);
    host.addEventListener("pointerleave",leave);host.addEventListener("click",click,true);host.addEventListener("keydown",key);
    const project = (point: T.Vector3, object: T.Object3D = root): Point => {
      const p = object.localToWorld(point.clone()).project(camera);
      return { x: (p.x*.5+.5)*width, y: (.5-p.y*.5)*height };
    };
    const projectedBounds = (p: MastPart): Bounds => {
      const { min,max } = p.bounds; const points: Point[] = [];
      for (const x of [min.x,max.x]) for (const y of [min.y,max.y]) for (const z of [min.z,max.z]) points.push(project(new T.Vector3(x,y,z)));
      const x = Math.max(8, Math.min(...points.map(p=>p.x))), y = Math.max(8, Math.min(...points.map(p=>p.y)));
      return {x,y,w:Math.max(1,Math.min(width-8,Math.max(...points.map(p=>p.x)))-x),h:Math.max(1,Math.min(height-8,Math.max(...points.map(p=>p.y)))-y)};
    };
    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (!visible || !width || !height) { drawn=false; return; }
      const spraying=shared.step(now);
      if(!start){
        if(shared.clock()<wall.ends+.3){ctx.clearRect(0,0,width,height);shared.draw(now);wall.render();return;}
        start=now;last=now;
      }
      const t = reduced ? total : Math.min(10, (now-start)/1000*arrival);
      wall.recede(shared.skipped()?1:smooth(t/1.2));
      if(parked!==docked.current){parked=docked.current;clearFocus();}
      if(!drawn)motion.dock=spring(parked?1:0);
      const activeFocus=focusRef.current;
      const spinGoal=spinRequest.current*Math.PI*2,nameGoal=nameRequest.current*Math.PI*2;
      const spinning=Math.abs(spinGoal-motion.spin.x)>.0006||Math.abs(nameGoal-motion.name.x)>.0006;
      const changed=activeFocus!==previousFocus || spinning;
      const idleGlitch=(now-start-4500)%7100;
      const glitchEnvelope=!reduced && t>=total && now-start>=4500 && idleGlitch<300 ? .55*(1-idleGlitch/300)*Math.sin(idleGlitch*.09)**2 : 0;
      const dt=Math.min(50,now-last);last=now;
      const face=songFace(now,{text:signalRef.current,still:reduced,pulse:reduced?null:soundPulse()});
      const displayChanged=face.key!==lastSignalFace||clockRef.current!==lastSignalTime;
      const looked=watch(now,dt);
      const keysMoving=keyState.some((k,i)=>Math.abs(k.z-(keysDown.current[i]?-keys[i].travel:0))>.0004||Math.abs(k.v)>.002);
      if(t>total && !spraying && !dirty && !looked && !changed && glitchEnvelope===0 && lastGlitch===0&&!displayChanged&&!keysMoving&&!graffitiRunning&&(graffitiDone||!facingBack())){
        if(!reduced&&now-blown>=15){wind(now);wall.render(scene,camera);}
        return;
      }
      if(displayChanged){lastSignalFace=face.key;lastSignalTime=clockRef.current;updateSignal(lastSignalTime,face);}
      previousFocus=activeFocus;
      const struck=activeFocus==="day"||activeFocus==="play"?"clock":activeFocus;
      if(struck!==plucked){plucked=struck;if(struck&&!reduced&&t>=total)plucks[struck]?.pluck(now);}
      let ringing=false;
      for(const part of Object.values(plucks))ringing=part.step(now)||ringing;
      const settle=smooth((t-2.7)/.9), k=reduced?1:1-Math.exp(-dt/70);
      const target=activeFocus?orbit[activeFocus]:null;
      const seconds=dt/1000,before=motion.turn.x;
      const berth=parked?1:0,unit=height/(camera.top-camera.bottom),span=front.max.x-front.min.x;
      const snug=Math.max(camera.top/6.45,Math.min(1,stageWidth/(span*unit)));
      const closest=Math.max(1.05,(width-textEdge)/(span*snug*unit*.96));
      if(reduced){motion.dock=spring(berth);motion.turn=spring(turnTarget);turn=turnTarget;yaw=-.10;pitch=panX=panY=0;zoom=1;springing=false;}
      else{
        if(drag?.active){turn=lerp(turn,turnTarget,1-Math.exp(-dt/45));motion.turn={x:turn,v:seconds?(turn-before)/seconds:0};}
        else turn=settleTo(motion.turn,turnTarget,12,seconds);
        const goal={yaw:target?.yaw??-.10,pitch:target?.pitch??0,panX:(target?.x??0)*(tall?.5:1),panY:target?.y??0,zoom:target?(tall?1.08:Math.min(push,parked?closest:push)):1},rate=target?18:16;
        yaw=settleTo(motion.yaw,goal.yaw,rate,seconds);pitch=settleTo(motion.pitch,goal.pitch,rate,seconds);
        panX=settleTo(motion.panX,goal.panX,rate,seconds);panY=settleTo(motion.panY,goal.panY,rate,seconds);
        zoom=settleTo(motion.zoom,goal.zoom,rate,seconds);
        settleTo(motion.dock,berth,5.5,seconds);
        springing=Object.values(motion).some(s=>Math.abs(s.v)>.0008)||Math.abs(motion.dock.x-berth)>.0004||(Object.keys(goal) as (keyof typeof goal)[]).some(n=>Math.abs(goal[n]-motion[n].x)>.0004);
      }
      root.rotation.y=turn+(reduced?0:motion.dock.x*roll)+lerp(-1.05+ease(t/1.7)*1.35,yaw,settle);
      // Keycaps: stiff spring with a hard bottom-out and a tiny rebound.
      for(const [i,key] of keys.entries()){
        const st=keyState[i],goal=keysDown.current[i]?-key.travel:0;let left=Math.min(.05,dt/1000);
        while(left>0){
          const h=Math.min(.002,left);left-=h;
          st.v+=(-900*(st.z-goal)-26*st.v)*h;st.z+=st.v*h;
          if(st.z<-key.travel){st.z=-key.travel;st.v=Math.abs(st.v)*.22;}
          if(st.z>.012){st.z=.012;st.v=-Math.abs(st.v)*.3;}
        }
        const press=Math.max(0,Math.min(1.1,-st.z/key.travel));
        key.cap.position.z=key.rest+st.z;key.cap.position.y=key.baseY-.014*press;key.cap.scale.set(1-.04*press,1-.1*press,1);
        for(const c of keyTints[i])c.color.copy(c.base).multiplyScalar(1-.34*press);
      }
      if(graffitiStart<0&&facingBack()){graffitiStart=now;graffitiRunning=true;}
      if(graffitiRunning){
        const gt=reduced?99:(now-graffitiStart)/1000;
        graffiti.art.show(Math.min(gt,graffiti.art.duration));graffiti.ahead.show(Math.min(gt,graffiti.ahead.duration));
        if(gt>=Math.max(graffiti.art.duration,graffiti.ahead.duration)){graffitiRunning=false;graffitiDone=true;}
      }
      const side=Math.cos(turn)>.25?"front":Math.cos(turn)<-.25?"rear":"edge";if(host.dataset.side!==side)host.dataset.side=side;
      root.rotation.x=pitch*settle; const dock=motion.dock.x,arrived=smooth((dock-.45)/.55);
      root.rotation.z=lerp(tilt,lean,arrived)*settle;
      root.position.x=Math.sin(root.rotation.z)*middle;
      const rearPan=(tall?1.08:.67)*smooth((1-Math.cos(turn))/2)-(tall?.08:0);
      const fit=lerp(1,snug,dock);
      const slide=dock*((front.min.x+front.max.x)/2+.36-(width-stageWidth)/(2*fit*zoom*unit));
      const room=2*camera.top*(1/fit-1);for(const p of parts)p.group.position.y=-(spread[p.key]??0)*room;
      const level=Math.max(middle-camera.top*(1/fit-1),camera.top/fit-4.1);
      let across=panX+rearPan+slide;
      const sink=sunk*diskFlight.drop/fit;
      if(disk)disk.visible=!away;
      const aim=()=>{camera.position.set(-.16+across,level+.73+panY+sink,15);camera.lookAt(-.36+across,level+panY+sink,0);camera.zoom=zoom*fit;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);};
      aim();
      if(arrived>0&&stageWidth<width){
        reach.copy(tip);reach.y-=(spread.socials??0)*room;
        reach.applyEuler(pose.set(root.rotation.x,yaw,root.rotation.z)).add(root.position).project(camera);
        const over=textEdge-(reach.x*.5+.5)*width;
        if(over>0){across-=over*arrived/(unit*camera.zoom);aim();}
      }
      wall.follow(across*unit,panY*unit,zoom);wall.clear(Math.max(dock,cleared));
      if(reduced){motion.spin=spring(spinGoal);motion.name=spring(nameGoal);}
      else{settleTo(motion.spin,spinGoal,7,seconds);settleTo(motion.name,nameGoal,7,seconds);}
      if(identity)identity.rotation.y=baseIdentityYaw+motion.spin.x;
      if(nameFace)nameFace.rotation.y=nameYaw+motion.name.x;
      const turned=Math.floor(motion.name.x/(Math.PI*2)+.5);
      if(turned>nameTurns){currentAlias=(currentAlias+turned-nameTurns)%aliases.length;nameTurns=turned;setAlias(currentAlias);setAliasIndex(currentAlias);}
      for(const material of workPart?.paint??[]){
        if(material.defines.GLITCH_PRINT){material.uniforms.glitchAmount.value=glitchEnvelope;material.uniforms.glitchPhase.value=now/1000;}
      }
      lastGlitch=glitchEnvelope;

      root.updateMatrixWorld(true);
      const selected=activeFocus==="day"||activeFocus==="play"?"clock":activeFocus;
      let colorsMoving=false;
      ctx.clearRect(0,0,width,height);
      if(spraying)shared.draw(now);
      for (let i=0; i<parts.length; i++) {
        const p = parts[i], wireStart = .14 + i*.075, wireEnd = 1.29 + i*.025, paintStart = 1.65+i*.13, paintEnd = paintStart+.63;
        // Separate presentation faces, but keep real metal depth during rotation.
        const cosine=Math.cos(turn);
        const exposure=i===0?1:i<6?smooth((cosine+.42)/.69):smooth((.42-cosine)/.69);
        p.group.visible=exposure>.001;p.group.scale.set(Math.max(.001,exposure),1,Math.max(.001,exposure));
        const wire = ease((t-wireStart)/(wireEnd-wireStart));
        const paint = smooth((t-paintStart)/(paintEnd-paintStart));
        for (const line of p.wires) {
          const count = line.geometry.attributes.position.count, n = Math.floor(wire*count/2)*2;
          line.geometry.setDrawRange(0,n); line.visible = wire>0 && paint<1 && (i<6 || Math.cos(turn)<0);
          (line.material as T.LineBasicMaterial).opacity = .83*(1-paint);
        }
        for (const mesh of p.meshes) mesh.visible = paint>0;
        const tint=(selected && !keepsColour.has(selected) && p.key!==selected)?.08:1;
        for (const material of p.paint) {
          material.uniforms.paintProgress.value=paint;
          const v=material.uniforms.saturation;
          v.value=lerp(v.value,tint,k);
          if(Math.abs(v.value-tint)>.002)colorsMoving=true;
        }
        const label = labels[p.key];
        if (label && p.face && p.anchor && p.width && p.height) {
          // Orthographic projection is affine: project both face-local axes, so the
          // graphics foreshorten, skew and roll with each independent sign plane.
          const at = p.anchor, f = p.face;
          const pt = project(at,f), left = project(at.clone().add(new T.Vector3(-p.width/2,0,0)),f), right = project(at.clone().add(new T.Vector3(p.width/2,0,0)),f);
          const above = project(at.clone().add(new T.Vector3(0,p.height/2,0)),f), below = project(at.clone().add(new T.Vector3(0,-p.height/2,0)),f);
          const base = height/(camera.top-camera.bottom), scale = base*camera.zoom, pw = p.width*base, ph = p.height*base;
          const whirl=p.key==="identity"?spinGoal-motion.spin.x:p.key==="name"?nameGoal-motion.name.x:0;
          const [a,b,c,d]=Math.abs(whirl)>.05?[1,0,0,1]:[(right.x-left.x)/pw,(right.y-left.y)/pw,(below.x-above.x)/ph,(below.y-above.y)/ph];
          const onRear=rearKeys.has(p.key);
          const facing=onRear?Math.cos(turn)<-.25:Math.cos(turn)>.25;
          const opacity = facing?exposure*ease((paint-.58)/.42)*smooth((a*d-b*c)/.22):0;
          label.style.left = "0"; label.style.top = "0"; label.style.width = `${pw}px`; label.style.height = `${ph}px`;
          label.style.transform = `translate(${pt.x-pw/2}px,${pt.y-ph/2}px) matrix(${a},${b},${c},${d},0,0)`;
          label.style.setProperty("--module-height", `${ph}px`);
          label.style.opacity = `${opacity}`; label.style.visibility = opacity > .02 ? "visible" : "hidden";
          label.style.pointerEvents=opacity>.65&&!drag?.active?"auto":"none";
          label.inert=opacity<=.65||!!drag?.active;
          label.style.filter=`grayscale(${1-p.paint[0].uniforms.saturation.value})`;
          if(p.key===selected && popup.current && activeFocus && popupFocus.has(activeFocus)){
            const lamp=lamps[lampKeys.indexOf(activeFocus)];
            const attachment=project(at.clone().add(new T.Vector3(0,lamp?.y??0,0)),f);
            const node=popup.current, cardWidth=card.w, cardHeight=card.h;
            let x=attachment.x, y=attachment.y+p.height*scale*.58+8;
            if(lamp){
              const edges=lamp.face.map(point=>project(point,f).x),right=Math.max(...edges)+cardWidth/2+8;
              x=right+cardWidth/2<width-8?right:Math.min(...edges)-cardWidth/2-8;
              y=Math.min(attachment.y-cardHeight/2,height-12-cardHeight);
            }
            if(activeFocus==="phone"){
              x=attachment.x-scale*.94-cardWidth/2-14;y=attachment.y-cardHeight/2;
              if(x-cardWidth/2<8)x=attachment.x+scale*.85+cardWidth/2+10;
            }
            let aim=attachment.x,rail=0,above=attachment.y-scale*.45-12;
            if(activeFocus==="socials"){
              const [under,over]=[-.51,.51].map(side=>[-.98,.8,1.43].map(edge=>project(new T.Vector3(edge,side,at.z),f)));
              aim=under[1].x;rail=54;y=Math.max(...under.map(point=>point.y))-1;above=Math.min(...over.map(point=>point.y))-4;
            }
            x=Math.max(cardWidth/2+(parked&&textEdge?textEdge:10),Math.min(width-cardWidth/2-10,x));
            const flipped=y+cardHeight>height-12;
            if(flipped)y=above-cardHeight;
            node.style.setProperty("--notch",`${Math.max(rail+34,Math.min(cardWidth-34,aim-x+cardWidth/2))}px`);
            node.style.left=`${x}px`;node.style.top=`${Math.max(10,y)}px`;
            node.dataset.side=x<attachment.x?"left":"right";node.style.setProperty("--aim",`${Math.max(28,Math.min(cardHeight-28,attachment.y-Math.max(10,y)))}px`);
          }
        }
        if (reduced || t>=total || t<wireStart-.22 || paint>=1 && t>paintEnd+.32 || (i>=6 && Math.cos(turn)>0)) continue;
        const b = projectedBounds(p);
        const painting = t>=paintStart, drafting = t<=wireEnd;
        const entering = ease((t-(wireStart-.22))/.30), leaving = ease((t-paintEnd)/.32);
        const color = agents[i%agents.length];
        if (drafting || painting) frame(ctx,b,active,.85*entering*(1-leaving),width,height);
        const entryX = i%2===0 ? b.x-115 : b.x+b.w+115, entryY = b.y-65+(i%3)*20;
        let x: number, y: number;
        if (drafting) {
          x = lerp(entryX,b.x+b.w*wire,entering); y = lerp(entryY,b.y+b.h*Math.min(wire*1.1,1),entering);
        } else if (!painting) {
          const reposition = smooth((t-wireEnd)/(paintStart-wireEnd));
          const paintX = p.key === "spine" ? b.x+b.w*.55 : b.x;
          const paintY = p.key === "spine" ? b.y+b.h : b.y+b.h*.51;
          x = lerp(b.x+b.w,paintX,reposition); y = lerp(b.y+b.h,paintY,reposition);
        } else {
          x = p.key==="spine" ? b.x+b.w*.55 : b.x+b.w*paint; y = p.key==="spine" ? b.y+b.h*(1-paint) : b.y+b.h*.51;
          x = lerp(x,i%2===0 ? -70 : width+70,leaving); y = lerp(y,b.y-65,leaving);
        }
        arrow(ctx,x,y,color,painting ? `painting ${tasks[p.key]}` : drafting ? `drafting ${tasks[p.key]}` : `checking ${tasks[p.key]}`,entering*(1-leaving),tall?width:undefined);
      }
      if(!reduced)wind(now);
      wall.render(scene,camera);
      dirty = t<=total || spraying || spinning || glitchEnvelope>0 || colorsMoving || keysMoving || graffitiRunning || springing || ringing;
      drawn=true;
      if (t>=total && host.dataset.complete!=="true") { host.dataset.complete="true"; setBuilt(true); board(); }
    };
    const board = () => {
      flight.pole = {
        seat: () => {
          if (!disk || !drawn || host.dataset.mode !== "webgl") return null;
          const unit = height / (camera.top - camera.bottom) * camera.zoom, b = host.getBoundingClientRect();
          const at = disk.getWorldPosition(new T.Vector3()).project(camera);
          const fallen = sunk * diskFlight.drop * height / (camera.top - camera.bottom);
          return { x: b.left + (at.x*.5+.5)*width, y: b.top + (.5-at.y*.5)*height - fallen, unit, turn: disk.getWorldQuaternion(new T.Quaternion()) };
        },
        pose: (nextSunk, nextCleared, nextAway) => {
          if (nextAway && !away) clearFocus();
          sunk = nextSunk; cleared = nextCleared; away = nextAway; dirty = true;
          host.dataset.away = String(away);
        },
        pluck: () => { if (!reduced) plucks.work?.pluck(performance.now()); dirty = true; },
      };
      flight.warm?.();
    };
    const fallback = () => {
      flight.pole=null;
      host.dataset.mode="fallback";
      cancelAnimationFrame(raf);
      for (const label of Object.values(labels)) {label?.removeAttribute("style");if(label)label.inert=false;}
    };
    renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
      console.error("Signature painterly shader could not compile", gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
      fallback();
    };
    raf=requestAnimationFrame(render);
    const lost = (event: Event) => { event.preventDefault(); fallback(); };
    surface.addEventListener("webglcontextlost",lost);
    return () => { flight.pole=null; clearTimeout(intent); cancelAnimationFrame(raf); resizeObserver.disconnect(); cardObserver.disconnect(); intersection.disconnect(); window.removeEventListener("pointermove",look);window.removeEventListener("pointerdown",look);host.removeEventListener("pointerdown",down);host.removeEventListener("pointermove",move);host.removeEventListener("pointerup",end);host.removeEventListener("pointercancel",end);host.removeEventListener("click",click,true);host.removeEventListener("keydown",key);host.removeEventListener("pointerleave",leave); surface.removeEventListener("webglcontextlost",lost); disposeMast(root); };
  }, [prints,tall,staged]);

  const clack = (down: boolean) => {
    try {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      const ctx = audio.current ?? (audio.current = new Ctx());
      if (ctx.state === "suspended") void ctx.resume();
      const n = Math.floor(ctx.sampleRate * .045), buffer = ctx.createBuffer(1, n, ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .12));
      const source = ctx.createBufferSource(); source.buffer = buffer;
      const band = ctx.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = down ? 2400 : 3300; band.Q.value = 1.4;
      const gain = ctx.createGain(); gain.gain.value = down ? .15 : .06;
      source.connect(band).connect(gain).connect(ctx.destination); source.start();
      const osc = ctx.createOscillator(), thock = ctx.createGain(), now = ctx.currentTime;
      osc.frequency.setValueAtTime(down ? 210 : 270, now); osc.frequency.exponentialRampToValueAtTime(90, now + .05);
      thock.gain.setValueAtTime(down ? .11 : .035, now); thock.gain.exponentialRampToValueAtTime(.0001, now + .06);
      osc.connect(thock).connect(ctx.destination); osc.start(now); osc.stop(now + .07);
    } catch { /* audio is an extra */ }
  };
  const setKey = (index: number, down: boolean) => {
    if (keysDown.current[index] === down) return;
    keysDown.current[index] = down; clack(down); wake.current();
  };
  const cycleName = () => {
    if(stage.current?.dataset.mode==="fallback")setAliasIndex(index=>(index+1)%aliases.length);
    else nameRequest.current++;
  };
  const copy = async () => {
    spinRequest.current++;
    clearTimeout(copyTimer.current);
    try { await navigator.clipboard.writeText(site.name); setCopied("copied"); }
    catch { setCopied("failed"); }
    copyTimer.current=setTimeout(()=>setCopied("idle"),1700);
  };
  const [hours, minutes] = clock.split(":").map(x=>Number(x)||0);
  const hourAngle=(hours%12)*30+minutes*.5, minuteAngle=minutes*6;
  return (
    <div className="signature-track">
      <span id="about" aria-hidden="true" className="absolute" style={{top:"var(--spacing-runway)"}} />
    <section ref={stage} id="signature" aria-label="Sahil Singh — interactive signature mast" className="signature-hero" data-mode="loading" data-docked={aside} data-turns={turns} tabIndex={turns?0:undefined} aria-describedby="signature-instructions" style={{position:"sticky",top:0,isolation:"isolate",zIndex:50,width:"100%",height:"100svh",overflow:"hidden",background:"var(--color-canvas)"}}>
      <p id="signature-instructions" className="sr-only">Scroll a little to slide the mast aside and read about Sahil.</p>
      <div className="signature-fallback-spine" aria-hidden="true"/>
      <canvas ref={canvas} aria-hidden="true" className="signature-canvas" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none"}}/>
      <canvas ref={overlay} aria-hidden="true" className="signature-agents" style={{position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none",zIndex:4}}/>
      <div data-mast-key="identity" className="signature-module signature-identity">
        <button type="button" onClick={copy} data-focus-key="identity" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("identity")}} onBlur={blur} className="signature-name" aria-label={`Copy ${site.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mascotAsset} alt="" className="signature-mascot-fallback" />
          <span className="sr-only" aria-live="polite">{copied==="copied"?"Name copied":copied==="failed"?"Could not copy name":""}</span>
        </button>
      </div>
      <div data-mast-key="name" className="signature-module signature-nameplate">
        <button type="button" onClick={cycleName} data-focus-key="name" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("name")}} onBlur={blur} aria-label={`Rotate name tag: ${aliases[aliasIndex]}`}>
          <span className="signature-tag-fallback" aria-hidden="true"><small>HELLO</small>{aliases[aliasIndex]}</span>
          <span className="sr-only" aria-live="polite">{aliases[aliasIndex]}</span>
        </button>
      </div>
      <div data-mast-key="socials" className="signature-module signature-socials">
        <button type="button" data-focus-key="socials" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("socials")}} onBlur={blur} onClick={e=>{focus("socials");if(e.detail===0)requestAnimationFrame(()=>popup.current?.querySelector("a")?.focus({preventScroll:true}));}} aria-label="Social links" aria-expanded={focused==="socials"} className="signature-social-blade">
          <SignFace/>
        </button>
      </div>
      <div data-mast-key="work" className="signature-module signature-work">
        <Link href="/work" data-focus-key="work" onFocus={e=>{if(!e.currentTarget.matches(":focus-visible"))return;const b=e.currentTarget.getBoundingClientRect();pinNote(stage.current,note.current,b.left+b.width/2,b.top+b.height/2);focus("work");}} onBlur={blur} onClick={jump} aria-label="Selected work">
          <span className="signature-disk-fallback" aria-hidden="true">work files</span>
        </Link>
      </div>
      <div data-mast-key="clock" className="signature-module signature-clock">
        <button type="button" data-focus-key="clock" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("clock")}} onBlur={blur} onClick={e=>pressLamp(e,"clock")} aria-expanded={focused==="clock"} aria-label={`Bengaluru time ${clock}`} className="signature-meter signature-meter-time"><ClockPixels value={clock}/></button>
        <button type="button" data-focus-key="day" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("day")}} onBlur={blur} onClick={e=>pressLamp(e,"day")} aria-expanded={focused==="day"} aria-label={hours>=6&&hours<18?"Daylight":"Night"} className="signature-meter">
          {hours>=6&&hours<18?<svg viewBox="0 0 64 64" aria-hidden="true" className="signature-solar"><circle cx="32" cy="32" r="12" fill="none" stroke="currentColor" strokeWidth="4"/>{Array.from({length:8},(_,i)=><path key={i} d="M32 7v7" stroke="currentColor" strokeWidth="4" strokeLinecap="round" transform={`rotate(${i*45} 32 32)`}/>)}</svg>:<svg viewBox="0 0 64 64" className="signature-solar signature-moon" aria-hidden="true"><path d="M40 8A24 24 0 1 0 55 45 24 24 0 0 1 40 8Z" fill="currentColor"/><path d="M48 10v14m-7-7h14" stroke="currentColor" strokeWidth="2"/></svg>}
        </button>
        <button type="button" data-focus-key="play" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("play")}} onBlur={blur} onClick={e=>pressLamp(e,"play")} aria-expanded={focused==="play"} aria-label={!songCard?"Game project signal":song?`${picked?songSettings.labels.pick:song.playing?songSettings.labels.playing:songSettings.labels.last}: ${song.title} by ${song.artists.join(", ")}`:"Music signal"} className="signature-meter signature-meter-project">
          <svg className="signature-signal-heart" viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21.5 2.6 12.1A6.4 6.4 0 0 1 11.7 3l.3.3.3-.3a6.4 6.4 0 0 1 9.1 9.1Z"/></svg>
        </button>
      </div>
      <div data-mast-key="motto" className="signature-module signature-motto">
        {mottoKeys.map((k,i)=>(
          <button key={k.text} type="button" className="signature-key sr-only" aria-label={k.text.replace("!","").toLowerCase()}
            onPointerLeave={()=>setKey(i,false)} onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("motto")}}
            onPointerDown={()=>setKey(i,true)} onPointerUp={()=>setKey(i,false)} onPointerCancel={()=>setKey(i,false)}
            onBlur={()=>{blur();setKey(i,false);}}
            onKeyDown={e=>{if((e.key===" "||e.key==="Enter")&&!e.repeat)setKey(i,true);}} onKeyUp={e=>{if(e.key===" "||e.key==="Enter")setKey(i,false);}}/>
        ))}
      </div>
      <div data-mast-key="ahead" className="signature-module signature-ahead">
        <Link href="/work" aria-label="Go ahead to the portfolio" data-focus-key="ahead" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("ahead")}} onBlur={blur} onClick={jump}><span className="sr-only">Scroll ahead</span></Link>
      </div>
      <div data-mast-key="phone" className="signature-module signature-phone">
        <button type="button" aria-label="Payphone" aria-expanded={focused==="phone"} data-focus-key="phone" onFocus={e=>{if(e.currentTarget.matches(":focus-visible"))focus("phone")}} onBlur={blur} onClick={()=>focus("phone")}><span className="sr-only">let me sleep bruh !!</span></button>
      </div>
      <div ref={popup} className="signature-popover" data-visible={focused!==null && popupFocus.has(focused)}
        data-focus={card??""} onMouseDown={e=>e.preventDefault()} onFocus={()=>{if(focused)focus(focused)}} onBlur={blur}>
        {card==="socials" && <SocialCard active={focused==="socials"}/>}
        {card==="clock" && <div className="signature-popup-time"><svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({length:12},(_,i)=><line key={i} x1="50" y1="7" x2="50" y2={i%3===0?17:12} stroke="currentColor" strokeWidth={i%3===0?3:1.5} transform={`rotate(${i*30} 50 50)`}/>)}<path d="M50 51V27" stroke="currentColor" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hourAngle} 50 50)`}/><path d="M50 54V15" stroke="#edb869" strokeWidth="3" strokeLinecap="round" transform={`rotate(${minuteAngle} 50 50)`}/><circle cx="50" cy="50" r="4" fill="#edb869"/></svg><div><strong>{clock}</strong><small>Bengaluru · IST</small></div></div>}
        {card==="day" && <><strong>{hours>=6&&hours<18?"Daylight hours":"After dark"}</strong><small>Bengaluru local time · approximate</small></>}
        {card==="phone" && <strong>let me sleep bruh !!</strong>}
        {card==="play" && songCard && <SongCard song={song} picked={picked} active={focused==="play"}/>}
        {card==="play" && !songCard && <><strong>Rip Tide</strong><small>In development · hoverboard game</small><Link href="/work#rip-tide" onClick={jump} className="signature-popup-project">Explore project ↗</Link></>}
      </div>
      <span ref={note} className="signature-note" data-visible={focused==="work"} aria-hidden="true">work files</span>
      <Stickers built={built} aside={aside}/>
      <AboutPanel ref={panel} shown={aside}/>
    </section>
    </div>
  );
}
