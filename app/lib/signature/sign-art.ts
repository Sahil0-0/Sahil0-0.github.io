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

export function diskArtwork(){
  const canvas=document.createElement("canvas");canvas.width=640;canvas.height=414;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#f0d9b2";ctx.fillRect(0,0,640,414);
  ctx.strokeStyle="#9a857a";ctx.lineWidth=4;
  for(let y=83;y<400;y+=62){ctx.beginPath();ctx.moveTo(25,y);ctx.lineTo(615,y);ctx.stroke();}
  // Rival little error gremlin, chunky angular print from the user's palette.
  ctx.save();ctx.translate(320,208);ctx.rotate(-.06);
  const path=(points:number[][],color:string)=>{ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();};
  path([[-172,-44],[-146,-125],[-74,-85],[62,-85],[118,-131],[150,-55],[188,-22],[161,112],[64,133],[-77,119],[-159,83]],"#392840");
  path([[-153,-57],[-126,-90],[-89,-62],[-138,-31]],"#bd544f");
  path([[119,-71],[132,-100],[145,-50],[104,-39]],"#eb9d69");
  // Crooked eyes and a small zig-zag mouth give the disk a flustered expression.
  ctx.strokeStyle="#f3dba9";ctx.lineWidth=19;ctx.lineCap="square";
  for(const x of [-77,80]){ctx.beginPath();ctx.moveTo(x-27,-28);ctx.lineTo(x+25,22);ctx.moveTo(x+26,-29);ctx.lineTo(x-26,22);ctx.stroke();}
  path([[-29,55],[0,42],[22,60],[48,46],[53,66],[21,82],[-2,65],[-28,76]],"#efad64");
  ctx.restore();
  // Small hand-applied warning sticker with a broken spark motif.
  ctx.save();ctx.translate(83,309);ctx.rotate(-.22);
  ctx.fillStyle="#d96f56";ctx.fillRect(-54,-37,108,74);
  ctx.strokeStyle="#753f51";ctx.lineWidth=3;ctx.strokeRect(-51,-34,102,68);
  ctx.fillStyle="#f8deaa";ctx.beginPath();ctx.moveTo(7,-24);ctx.lineTo(-22,4);ctx.lineTo(-3,4);ctx.lineTo(-9,25);ctx.lineTo(25,-7);ctx.lineTo(5,-7);ctx.closePath();ctx.fill();ctx.restore();
  grain(ctx,640,414,92);
  return paintTexture(canvas,true).mat;
}
