import * as T from "three";

/** Hand-painted artwork for the physical sign faces (not a floating UI). */
export const aliases = ["Sahil", "ShinZ", "codedbysahil"] as const;

function random(seed:number) {
  return () => {seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
}
function grain(ctx:CanvasRenderingContext2D,w:number,h:number,seed:number){
  const r=random(seed);
  for(let i=0;i<3700;i++){
    ctx.globalAlpha=.025+r()*.055;ctx.fillStyle=r()>.5?"#fff0cd":"#35243f";
    ctx.fillRect(r()*w,r()*h,1+r()*3,1+r()*4);
  }
  ctx.globalAlpha=1;
}
function paintTexture(canvas:HTMLCanvasElement,glitch=false){
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
  const mat=new T.MeshStandardMaterial({map:texture,color:0xffffff,flatShading:true});
  mat.userData.loosen=glitch?.6:.25;mat.userData.glitchPrint=glitch;
  return {texture,mat};
}

export type LedFace={key:string;color?:{lamp:string;core:string;glow:string};lit:(x:number,y:number)=>number|boolean};
const amber={lamp:"#ffd083",core:"#fff4c7",glow:"#e3975140"};

export const ledDigits:Record<string,string[]> = {
  "0":["01110","11011","10001","10001","10001","11011","01110"],
  "1":["00100","01100","00100","00100","00100","00100","01110"],
  "2":["01110","10001","00001","00010","00100","01000","11111"],
  "3":["11110","00001","00001","01110","00001","00001","11110"],
  "4":["00010","00110","01010","10010","11111","00010","00010"],
  "5":["11111","10000","10000","11110","00001","00001","11110"],
  "6":["01110","10000","10000","11110","10001","10001","01110"],
  "7":["11111","00001","00010","00100","01000","01000","01000"],
  "8":["01110","10001","10001","01110","10001","10001","01110"],
  "9":["01110","10001","10001","01111","00001","00001","01110"],
  ":":["0","0","1","0","1","0","0"],"-":["00000","00000","00000","11111","00000","00000","00000"],
};

/** LED lenses are printed on circular 3D surfaces, so the visor occludes
 * the chips naturally as the entire signal moves through different planes. */
export function signalArtwork(){
  const size=384,grid=31,pitch=size/grid;
  const surfaces=Array.from({length:3},()=>{
    const canvas=document.createElement("canvas");canvas.width=canvas.height=size;
    const ctx=canvas.getContext("2d")!;const {mat,texture}=paintTexture(canvas);
    return {ctx,mat,texture};
  });
  const unlit=document.createElement("canvas");unlit.width=unlit.height=size;
  {
    const ctx=unlit.getContext("2d")!;
    const grad=ctx.createRadialGradient(size*.40,size*.30,8,size/2,size/2,size*.58);
    grad.addColorStop(0,"#32303c");grad.addColorStop(1,"#1d222e");ctx.fillStyle=grad;ctx.fillRect(0,0,size,size);
    ctx.fillStyle="#453e46";
    for(let row=0;row<grid;row++)for(let col=0;col<grid;col++){
      if((col-15)**2+(row-15)**2>14.55**2)continue;
      ctx.beginPath();ctx.arc((col+.5)*pitch,(row+.5)*pitch,pitch*.30,0,Math.PI*2);ctx.fill();
    }
  }
  const draw=(i:number,lit:LedFace["lit"],{lamp,core,glow}=amber)=>{
    const {ctx,texture}=surfaces[i];
    ctx.drawImage(unlit,0,0);
    for(let row=0;row<grid;row++)for(let col=0;col<grid;col++){
      const x=col-15,y=row-15;if(x*x+y*y>14.55**2)continue;
      const px=(col+.5)*pitch,py=(row+.5)*pitch,on=Number(lit(x,y));
      if(on){
        ctx.globalAlpha=on;
        ctx.beginPath();ctx.arc(px,py,pitch*(.30+.09*on),0,Math.PI*2);ctx.fillStyle=lamp;ctx.fill();
        ctx.beginPath();ctx.arc(px-.65,py-.7,pitch*.21,0,Math.PI*2);ctx.fillStyle=core;ctx.fill();
        ctx.beginPath();ctx.arc(px,py,pitch*.46,0,Math.PI*2);ctx.strokeStyle=glow;ctx.lineWidth=2;ctx.stroke();
        ctx.globalAlpha=1;
      }
    }
    // Tiny reflection along the lens, like light across dark tinted plastic.
    ctx.beginPath();ctx.ellipse(size*.35,size*.25,size*.24,size*.08,-.45,0,Math.PI*2);ctx.fillStyle="#f2dfca08";ctx.fill();
    texture.needsUpdate=true;
  };
  let previousTime="",previousFace="";
  const update=(time:string,face?:LedFace)=>{
    if(previousTime!==time){
      previousTime=time;
      let ox=0;const active=new Set<string>();
      for(const char of time){
        const glyph=ledDigits[char]??ledDigits["-"];
        glyph.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==="1")active.add(`${ox+x}:${y}`);}));
        ox+=glyph[0].length+1;
      }
      draw(0,(x,y)=>active.has(`${x+Math.floor(ox/2)}:${y+3}`));
      const hour=Number(time.slice(0,2));const day=hour>=6&&hour<18;
      draw(1,(x,y)=>{
        const d=Math.hypot(x,y);
        if(day){
          const angle=Math.atan2(y,x),ray=Math.abs(Math.sin(angle*4))<.24;
          return d>=4.7&&d<=6.8 || d>=9&&d<=12&&ray;
        }
        const moon=(x+1)**2+y*y<=10.2**2 && (x-5)**2+(y+4)**2>9.1**2;
        const star=(Math.abs(x-8)<=1&&Math.abs(y+8)<=3)||(Math.abs(y+8)<=1&&Math.abs(x-8)<=3);
        return moon||star;
      });
    }
    if(face&&previousFace!==face.key){previousFace=face.key;draw(2,face.lit,face.color);}
  };
  update("--:--",{key:"start",lit:()=>false});
  return {materials:surfaces.map(p=>p.mat),update};
}

const workFiles=[
  "M135 136C126 164 128 201 142 202C158 202 176 172 185 153C180 178 181 202 195 201C215 199 237 164 245 129",
  "M302 140C279 133 252 155 249 177C246 196 262 205 281 198C304 190 320 165 311 150C307 142 299 139 290 143",
  "M348 140C348 160 339 184 334 206M339 176C350 155 368 136 395 145",
  "M459 81C445 122 430 167 420 207M498 138C477 153 450 165 427 171C451 176 475 193 506 202",
  "M299 230C282 215 259 223 250 251C240 283 233 309 221 338M201 282C225 277 252 273 280 272",
  "M312 268C308 289 300 309 298 328M324 239L327 241",
  "M369 215C358 252 343 295 340 329",
  "M377 301C401 300 429 289 426 274C423 258 396 263 384 287C374 309 384 330 406 327C422 326 435 318 444 308",
  "M518 268C502 258 479 266 480 279C482 294 514 292 512 309C508 330 474 333 459 319",
];

export function diskArtwork(){
  const canvas=document.createElement("canvas");canvas.width=640;canvas.height=414;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#f0d9b2";ctx.fillRect(0,0,640,414);
  ctx.strokeStyle="#c2a78f";ctx.lineWidth=4;
  for(let y=83;y<400;y+=62){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(615,y);ctx.stroke();}
  ctx.save();ctx.translate(320,207);ctx.rotate(-.035);ctx.translate(-320,-207);
  ctx.strokeStyle="#2a2036";ctx.lineWidth=9;ctx.lineCap=ctx.lineJoin="round";
  for(const stroke of workFiles)ctx.stroke(new Path2D(stroke));
  ctx.restore();
  // Small hand-applied warning sticker with a broken spark motif.
  ctx.save();ctx.translate(83,309);ctx.rotate(-.22);
  ctx.fillStyle="#d96f56";ctx.fillRect(-54,-37,108,74);
  ctx.strokeStyle="#753f51";ctx.lineWidth=3;ctx.strokeRect(-51,-34,102,68);
  ctx.fillStyle="#f8deaa";ctx.beginPath();ctx.moveTo(7,-24);ctx.lineTo(-22,4);ctx.lineTo(-3,4);ctx.lineTo(-9,25);ctx.lineTo(25,-7);ctx.lineTo(5,-7);ctx.closePath();ctx.fill();ctx.restore();
  grain(ctx,640,414,92);
  return paintTexture(canvas,true).mat;
}
