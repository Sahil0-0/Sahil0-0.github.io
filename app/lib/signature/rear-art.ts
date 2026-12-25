import * as T from "three";
import { createGraffiti, row, type Tag } from "./graffiti";

// Every print is mounted to a shaped metal plate, with no rectangular
// background. UVs are derived from the actual plate outline.
export type Outline = [number, number][];
export const artOutline: Outline = [[-.50,.30],[-.25,.50],[.24,.50],[.49,.27],[.50,-.25],[.25,-.50],[-.25,-.50],[-.50,-.28]];
export const mottoOutline: Outline = [[-.50,.47],[.15,.47],[.15,.03],[.50,.03],[.50,-.47],[-.43,-.47],[-.43,-.05],[-.50,-.05]];
export const aheadOutline: Outline = [[-.5,.22],[-.46,.30],[.06,.30],[.06,.5],[.5,0],[.06,-.5],[.06,-.30],[-.46,-.30],[-.5,-.22]];

function rng(seed:number){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
function bake(w:number,h:number,draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void){
  const c=document.createElement("canvas");c.width=w;c.height=h;const ctx=c.getContext("2d")!;
  draw(ctx,w,h);const r=rng(656);
  for(let i=0;i<6800;i++){ctx.globalAlpha=.025+r()*.08;ctx.fillStyle=i%2?"#fff2ce":"#291b36";ctx.fillRect(r()*w,r()*h,1+r()*4,1+r()*3);}
  ctx.globalAlpha=1;return c;
}
function printMaterial(c:HTMLCanvasElement){
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const material=new T.MeshStandardMaterial({map:texture,color:0xffffff,flatShading:true});material.userData.loosen=.6;return material;
}
function print(w:number,h:number,draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void){
  return printMaterial(bake(w,h,draw));
}
/** A printed plate whose lettering is applied live, layer by layer, on top of the baked base. */
function painted(w:number,h:number,outline:Outline,draw:(ctx:CanvasRenderingContext2D,w:number,h:number)=>void,tags:Tag[]){
  const base=bake(w,h,draw),shown=document.createElement("canvas");shown.width=w;shown.height=h;
  const out=shown.getContext("2d")!,layer=document.createElement("canvas");layer.width=w;layer.height=h;const lx=layer.getContext("2d")!;
  const texture=new T.CanvasTexture(shown);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const material=new T.MeshStandardMaterial({map:texture,color:0xffffff,flatShading:true});material.userData.loosen=.6;
  const graffiti=createGraffiti(tags);
  const show=(t:number)=>{
    lx.clearRect(0,0,w,h);if(t>0)graffiti.draw(lx,t);
    out.clearRect(0,0,w,h);out.drawImage(base,0,0);
    out.save();path(out,outline,w,h);out.clip();out.drawImage(layer,0,0);out.restore();texture.needsUpdate=true;
  };
  show(0);
  return {material,duration:graffiti.duration,show};
}
function path(ctx:CanvasRenderingContext2D,pts:Outline,w:number,h:number){
  ctx.beginPath();pts.forEach(([x,y],i)=>{const a=(x+.5)*w,b=(.5-y)*h;if(i===0)ctx.moveTo(a,b);else ctx.lineTo(a,b);});ctx.closePath();
}
function label(ctx:CanvasRenderingContext2D,text:string,x:number,y:number,size:number,color:string,face="900 Arial Black, sans-serif",max?:number){
  ctx.font=`${face.startsWith("900")?"900":"700"} ${size}px ${face.replace(/^\d+ /,"")}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;
  ctx.fillText(text,x,y,max);
}
function chip(ctx:CanvasRenderingContext2D,x:number,y:number,text:string,color:string,angle:number,radius=35){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(-radius,-radius*.63,radius*2,radius*1.26,10);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle="#eee5ce";ctx.stroke();
  label(ctx,text,0,0,radius*.93,"#301e38","900 Arial Black, sans-serif",radius*1.66);ctx.restore();
}
function artBase(){
  return (ctx:CanvasRenderingContext2D,w:number,h:number)=>{
    const r=rng(287);ctx.fillStyle="#a73e36";ctx.fillRect(0,0,w,h);
    path(ctx,artOutline,w,h);ctx.clip();ctx.strokeStyle="#c6beb0";ctx.lineWidth=32;ctx.stroke();
    // Large angular enamel paint islands, with the original ST + ART intervention.
    for(let i=0;i<100;i++){const x=r()*w,y=r()*h;ctx.globalAlpha=.07+r()*.11;ctx.fillStyle=i%3===0?"#ee8b4b":i%3===1?"#763048":"#e45739";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+30+r()*180,y-30-r()*80);ctx.lineTo(x+30+r()*110,y+r()*75);ctx.fill();}
    ctx.globalAlpha=1;
    label(ctx,"ST",225,410,335,"#c7cbbd","900 Arial Black, sans-serif",355);
    // Reflective highway-grade microdot print.
    ctx.save();ctx.globalAlpha=.19;ctx.fillStyle="#442b44";
    for(let y=16;y<h;y+=8)for(let x=16;x<w;x+=8){ctx.beginPath();ctx.arc(x+(y%16?4:0),y,1.25,0,Math.PI*2);ctx.fill();}ctx.restore();
    // A high-contrast irregular aerosol field over the old lettering.
    const spray=ctx.createRadialGradient(535,354,74,535,354,270);
    spray.addColorStop(0,"#f4d32e");spray.addColorStop(.54,"#eaca32");spray.addColorStop(.84,"#e1b52ab0");spray.addColorStop(1,"#e1b52a00");
    ctx.save();ctx.scale(1,.87);ctx.fillStyle=spray;ctx.fillRect(260,110,540,590);ctx.restore();
    // Soft spray edge and thicker black freehand overpainting.
    for(let i=0;i<1550;i++){const x=260+r()*510,y=170+r()*440;const d=((x-525)/260)**2+((y-385)/240)**2;if(r()>d*.45){ctx.globalAlpha=.025+r()*.060;ctx.fillStyle=i%5===0?"#e3aa2e":"#f9df38";ctx.beginPath();ctx.arc(x,y,3+r()*28,0,Math.PI*2);ctx.fill();}}
    ctx.globalAlpha=1;
    ctx.strokeStyle="#362135";ctx.lineCap="round";ctx.lineWidth=10;ctx.stroke(new Path2D("M320 115 Q355 30 416 85 Q451 108 355 132 L435 49 M393 144 Q444 63 465 103 L495 147 Q490 70 540 96 L548 149 Q588 71 616 92 L603 162 Q454 139 351 174 M475 181 Q595 150 678 171"));
    chip(ctx,190,107,"✦","#81bdac",-.18,42);chip(ctx,128,167,"✌","#e5e1cd",-.17,31);
    // Round, hand-cut patches break up the little rectangular sticker shapes.
    for(const [x,y,radius,bg,fg] of [[116,544,29,"#e8c762","#52293d"],[278,710,37,"#f4dfc5","#d45861"],[352,741,38,"#e1dec7","#528cbe"]] as const){
      ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fillStyle=bg;ctx.fill();ctx.strokeStyle="#f4e9d4";ctx.lineWidth=5;ctx.stroke();
      if(x===352){ctx.fillStyle=fg;ctx.beginPath();ctx.arc(0,0,19,0,Math.PI*2);ctx.fill();ctx.fillStyle="#31223b";ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.fillStyle="#e9d8ca";ctx.beginPath();ctx.arc(-5,-6,3,0,Math.PI*2);ctx.fill();}
      else if(x===278){ctx.fillStyle=fg;ctx.fill(new Path2D("M0 18 Q-38 -7 -17 -18 Q-6 -24 0 -10 Q8 -24 18 -18 Q36 -7 0 18 Z"));}
      else{ctx.fillStyle=fg;ctx.beginPath();ctx.arc(-9,-6,3.5,0,Math.PI*2);ctx.arc(9,-6,3.5,0,Math.PI*2);ctx.fill();ctx.strokeStyle=fg;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,2,10,0,Math.PI);ctx.stroke();}
      ctx.restore();
    }
    chip(ctx,169,637,"♡","#ef8268",-.25,42);chip(ctx,232,694,"✷","#e8c75f",.12,30);chip(ctx,317,750,"◉","#82b7c4",-.05,43);
    chip(ctx,104,572,"☻","#edb45c",-.21,36);chip(ctx,393,738,"••","#d8d4c3",.18,37);
    chip(ctx,675,179,"✳","#83a474",.22,36);chip(ctx,674,587,"★","#b3a2c4",-.45,40);
    label(ctx,"ONE",268,605,76,"#322331","900 Impact, sans-serif",180);
    for(let i=0;i<125;i++){ctx.globalAlpha=.35+r()*.5;ctx.fillStyle=i%2?"#ddd0b6":"#8d655f";const x=r()*w,y=r()*h;ctx.fillRect(x,y,2+r()*7,1+r()*4);}ctx.globalAlpha=1;
  };
}
export function artSign(){
  return painted(800,800,artOutline,artBase(),[
    {letters:row("ART",300,262,396,222,40),width:35,color:"#241a26",halo:"#f6d93a",shine:"rgba(255,246,205,.34)",speed:980,start:.1,dripLength:190,dripCount:14,slant:-.14,seed:11},
  ]);
}
export const mottoKeys=[{x:45,y:31,w:570,h:140,text:"PLAY DUMB!"},{x:113,y:224,w:841,h:138,text:"NOT THAT DUMB!"}] as const;
export function mottoBase(){
  return print(1000,450,(ctx,w,h)=>{
    ctx.fillStyle="#e9e0cb";ctx.fillRect(0,0,w,h);
    path(ctx,mottoOutline,w,h);ctx.clip();ctx.fillStyle="#272336";ctx.fillRect(23,14,615,216);ctx.fillRect(90,202,889,231);
    // Recessed switch wells that the keycaps travel into.
    ctx.fillStyle="#0f0c15";for(const k of mottoKeys)ctx.fillRect(k.x-9,k.y-9,k.w+18,k.h+18);
    ctx.fillStyle="#3a2f4a";for(const k of mottoKeys){ctx.fillRect(k.x-9,k.y+k.h+4,k.w+18,5);}
  });
}
export function keyCap(text:string,w:number,h:number){
  return print(w,h,(ctx,cw,ch)=>{
    const g=ctx.createLinearGradient(0,0,0,ch);g.addColorStop(0,"#f7d765");g.addColorStop(.55,"#ecc044");g.addColorStop(1,"#d9a935");
    ctx.fillStyle=g;ctx.fillRect(0,0,cw,ch);
    ctx.fillStyle="#fff4b840";ctx.fillRect(0,0,cw,ch*.07);
    ctx.lineWidth=Math.max(3,ch*.03);ctx.strokeStyle="#b98a2c80";ctx.strokeRect(ctx.lineWidth/2,ctx.lineWidth/2,cw-ctx.lineWidth,ch-ctx.lineWidth);
    label(ctx,text,cw/2,ch*.53,ch*.52,"#29212e","700 Trebuchet MS, sans-serif",cw*.92);
  });
}
export function aheadSign(){
  return painted(920,460,aheadOutline,(ctx,w,h)=>{
    ctx.fillStyle="#a93639";ctx.fillRect(0,0,w,h);
    path(ctx,aheadOutline,w,h);ctx.clip();ctx.strokeStyle="#edd9b6";ctx.lineWidth=30;ctx.stroke();
    const r=rng(833);
    for(let i=0;i<190;i++){const x=r()*w,y=r()*h;ctx.globalAlpha=.06+r()*.12;ctx.fillStyle=i%3?"#d56a50":"#4c2842";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+25+r()*65,y-10);ctx.lineTo(x+6,y+20+r()*70);ctx.fill();}
    ctx.globalAlpha=1;
    // Painted chevrons in the arrow head say which way to go.
    ctx.fillStyle="#f5e6cc";
    for(const x0 of [575,665]){ctx.beginPath();ctx.moveTo(x0,150);ctx.lineTo(x0+46,150);ctx.lineTo(x0+96,230);ctx.lineTo(x0+46,310);ctx.lineTo(x0,310);ctx.lineTo(x0+50,230);ctx.closePath();ctx.fill();}
    for(let i=0;i<110;i++){ctx.globalAlpha=.42+r()*.38;ctx.fillStyle=i%3?"#d8c3a2":"#5e4048";ctx.fillRect(r()*w,r()*h,2+r()*8,2+r()*5);}ctx.globalAlpha=1;
  },[
    {letters:row("SCROLL",44,152,440,72,10),width:11,color:"#f6e7cd",halo:"#f6e7cd",outline:"#2a1626",outlineGrow:6,shine:"rgba(255,255,255,.45)",speed:430,start:.15,dripLength:34,dripCount:10,slant:-.1,seed:5},
    {letters:row("AHEAD",86,238,356,66,10),width:10,color:"#f6e7cd",halo:"#f6e7cd",outline:"#2a1626",outlineGrow:5,shine:"rgba(255,255,255,.45)",speed:420,start:2.4,dripLength:24,dripCount:8,slant:-.1,seed:9},
  ]);
}

export function platePrint(points:Outline,w:number,h:number,mat:T.MeshStandardMaterial){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x*w,y*h)));shape.closePath();
  const geo=new T.ShapeGeometry(shape);const pos=geo.attributes.position;const uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){uv[i*2]=pos.getX(i)/w+.5;uv[i*2+1]=pos.getY(i)/h+.5;}
  geo.setAttribute("uv",new T.BufferAttribute(uv,2));return new T.Mesh(geo,mat);
}

export function keypadPrint(){
  return print(300,400,(ctx,w,h)=>{
    ctx.fillStyle="#ce849d";ctx.fillRect(0,0,w,h);
    const keys=["1","2","3","4","5","6","7","8","9","*","0","#"];
    for(const [i,key] of keys.entries())label(ctx,key,(i%3+.5)*100,(Math.floor(i/3)+.5)*100,66,"#4a2a49","900 Arial Black, sans-serif",72);
  });
}
