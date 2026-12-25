import * as T from "three";

const plateWidth = 2.76;

type Point = [number, number];

export const mascotAsset = "/signature/trickster.png";
export const dangerAsset = "/signature/danger.png";

async function loadPrint(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

export const loadPrints = () => Promise.all([loadPrint(mascotAsset), loadPrint(dangerAsset)]);

// Trace the supplied PNG's alpha channel. The actual cut edge, not a
// rectangle or a guessed illustration, becomes the manufactured sheet.
function trace(image: HTMLImageElement) {
  const w = 390, h = Math.round(w * image.height / image.width), plateHeight = plateWidth * image.height / image.width;
  const canvas = document.createElement("canvas"); canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);
  const alpha = ctx.getImageData(0, 0, w, h).data;
  const solid = (x:number,y:number) => x>=0 && x<w && y>=0 && y<h && alpha[(x+y*w)*4+3] > 140;
  const edges = new Map<number, number[]>();
  const key = (x:number,y:number) => y*(w+1)+x;
  const edge = (ax:number,ay:number,bx:number,by:number) => {
    const a=key(ax,ay), b=key(bx,by);
    const list=edges.get(a); if(list) list.push(b); else edges.set(a,[b]);
  };
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(solid(x,y)) {
    if(!solid(x,y-1))edge(x,y,x+1,y);
    if(!solid(x+1,y))edge(x+1,y,x+1,y+1);
    if(!solid(x,y+1))edge(x+1,y+1,x,y+1);
    if(!solid(x-1,y))edge(x,y+1,x,y);
  }
  let best: Point[]=[];
  while(edges.size) {
    const first=edges.keys().next().value!; let current=first; const points:Point[]=[];
    do {
      points.push([current%(w+1),Math.floor(current/(w+1))]);
      const next=edges.get(current); if(!next?.length)break;
      const end=next.pop()!; if(!next.length)edges.delete(current); current=end;
    } while(current!==first && points.length<(w+1)*(h+1));
    if(points.length>best.length)best=points;
  }
  const simplify=(points:Point[],epsilon:number):Point[]=>{
    if(points.length<3)return points;
    const a=points[0],b=points[points.length-1],dx=b[0]-a[0],dy=b[1]-a[1],d=dx*dx+dy*dy;
    let max=0,index=0;
    for(let i=1;i<points.length-1;i++){
      const p=points[i],t=d?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d)):0;
      const distance=Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);
      if(distance>max){max=distance;index=i;}
    }
    return max>epsilon?[...simplify(points.slice(0,index+1),epsilon).slice(0,-1),...simplify(points.slice(index),epsilon)]:[a,b];
  };
  const half=Math.floor(best.length/2);
  const outline=[...simplify(best.slice(0,half+1),1.05).slice(0,-1),...simplify([...best.slice(half),best[0]],1.05).slice(0,-1)];
  return outline.map(([x,y])=>new T.Vector2((x/w-.5)*plateWidth,(.5-y/h)*plateHeight));
}

const skin = "#fcc99d", ink = "#2d0a2a";

export type Gaze = { x: number; y: number; left: number; right: number; dizzy: number; swirl: number };

type EyeShape = {
  crop: [number, number, number, number];
  outline: Point[];
  cover: Point[];
  center: Point;
  open: Point[];
  shut: Point[];
  lower: [Point, Point];
  iris: string;
  lash: string;
  swirl: [number, number, number];
};

const rightOpen: Point[] = [[605,818],[638,750],[755,748],[796,800],[813,827],[784,812],[750,772],[660,768],[619,823]];
const rightShut: Point[] = [[606,834],[645,792],[704,770],[762,774],[792,804],[788,810],[735,800],[670,810],[610,838]];
const leftOpen: Point[] = [[509,868],[506,782],[425,754],[360,805],[400,851],[390,816],[420,798],[490,790],[501,858]];

function mirrored([x, y]: Point): Point {
  const along = (x - 699) * .989 - (y - 820) * .149, up = -(x - 699) * .149 - (y - 820) * .989;
  const a = along * .78, h = up * .92;
  return [438 - a * .955 + h * .296, 842 - a * .296 - h * .955];
}

const leftCover: Point[] = [[358,804],[365,796],[376,787],[390,779],[407,775],[423,775],[447,777],[468,785],[488,799],[503,817],[512,842],[513,869],[498,880],[482,886],[467,892],[447,897],[427,891],[418,878],[396,860],[369,827],[364,817]];

const leftEye: EyeShape = {
  crop: [350, 764, 172, 140],
  outline: leftCover,
  cover: leftCover,
  center: [443, 843],
  open: leftOpen,
  shut: rightShut.map(mirrored),
  lower: [[405,885],[460,905]],
  iris: "M455 806C451 835 458 863 481 885C498 875 509 858 507 840C504 815 482 799 455 806Z",
  lash: "M422 878C433 887 450 889 478 885C467 892 447 897 436 893C427 889 423 884 422 878Z",
  swirl: [440, 836, 60],
};

const rightEye: EyeShape = {
  crop: [588, 744, 240, 136],
  outline: [[596,800],[640,757],[720,748],[792,764],[826,805],[824,862],[760,878],[650,878],[598,850]],
  cover: [[596,833],[606,845],[650,825],[710,814],[792,816],[802,804],[766,766],[722,766],[668,776],[624,806]],
  center: [705, 815],
  open: rightOpen,
  shut: rightShut,
  lower: [[760,868],[660,868]],
  iris: "M679 781C676 808 686 832 708 850C724 841 735 825 733 809C730 786 708 772 679 781Z",
  lash: "M660 857C688 866 720 862 748 848C728 867 690 874 660 857Z",
  swirl: [706, 814, 62],
};

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function paintEye(ctx: CanvasRenderingContext2D, shape: EyeShape, closed: number, dx: number, dy: number) {
  ctx.fillStyle = skin;
  ctx.beginPath(); shape.cover.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
  const [s, c1, c2, o, tip, b, c3, c4, i] = shape.open.map((q, k) => mix(q, shape.shut[k], closed));
  const low1 = mix(shape.lower[0], shape.shut[6], closed), low2 = mix(shape.lower[1], shape.shut[7], closed);
  ctx.fillStyle = ink;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(...b); ctx.bezierCurveTo(...c3, ...c4, ...i); ctx.bezierCurveTo(...low2, ...low1, ...b);
  ctx.clip();
  ctx.translate(dx, dy);
  ctx.fill(new Path2D(shape.iris));
  ctx.restore();
  ctx.globalAlpha = Math.max(0, 1 - closed * 1.4);
  ctx.fill(new Path2D(shape.lash));
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(...s); ctx.bezierCurveTo(...c1, ...c2, ...o); ctx.lineTo(...tip); ctx.lineTo(...b); ctx.bezierCurveTo(...c3, ...c4, ...i);
  ctx.fill();
}

function swirl(ctx: CanvasRenderingContext2D, [x, y, radius]: [number, number, number], size: number, turn: number) {
  ctx.strokeStyle = ink; ctx.lineWidth = 11 * Math.min(1, size * 1.6); ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 90; i++) {
    const t = i / 90, angle = turn + t * Math.PI * 5, far = (4 + (radius - 4) * t) * size;
    ctx.lineTo(x + Math.cos(angle) * far, y + Math.sin(angle) * far * .94);
  }
  ctx.stroke();
}

const mouth = { crop: [496, 906, 244, 136] as [number, number, number, number], outline: [[505, 992], [694, 916], [732, 922], [730, 972], [552, 1036], [506, 1028]] as Point[], from: [527, 1008] as Point, to: [707, 938] as Point };

function paintMouth(ctx: CanvasRenderingContext2D, dizzy: number, turn: number) {
  ctx.fillStyle = skin;
  ctx.beginPath(); mouth.outline.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
  const [ax, ay] = mouth.from, [bx, by] = mouth.to, length = Math.hypot(bx - ax, by - ay), dx = (bx - ax) / length, dy = (by - ay) / length;
  ctx.strokeStyle = ink; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, squeeze = .5 + (t - .5) * (1 - dizzy * .24), lift = Math.sin(t * Math.PI * 5 + Math.sin(turn * .5) * .5) * 13 * dizzy + Math.sin(t * Math.PI) * 6 * (1 - dizzy);
    ctx.lineTo(ax + dx * length * squeeze - dy * lift, ay + dy * length * squeeze + dx * lift);
  }
  ctx.stroke();
}

function faceCalm(image: HTMLImageElement, plateHeight: number) {
  const scale = plateWidth / image.width;
  return { at: [(575 / image.width - .5) * plateWidth, (.5 - 870 / image.height) * plateHeight, .075], radius: [430 * scale, 320 * scale, 1] };
}

function createFeature(image: HTMLImageElement, plateHeight: number, crop: [number, number, number, number], outline: Point[], describe: (gaze: Gaze) => string, paint: (ctx: CanvasRenderingContext2D, gaze: Gaze) => void) {
  const [left, top, width, height] = crop;
  const canvas = document.createElement("canvas"); canvas.width = width * 4; canvas.height = height * 4;
  const ctx = canvas.getContext("2d")!;
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const toPlate = ([x, y]: Point): Point => [(x / image.width - .5) * plateWidth, (.5 - y / image.height) * plateHeight];
  const geometry = new T.ShapeGeometry(new T.Shape(outline.map(q => new T.Vector2(...toPlate(q)))));
  const position = geometry.getAttribute("position"), uv = geometry.getAttribute("uv");
  for (let i = 0; i < position.count; i++) {
    const x = (position.getX(i) / plateWidth + .5) * image.width, y = (.5 - position.getY(i) / plateHeight) * image.height;
    uv.setXY(i, (x - left) / width, 1 - (y - top) / height);
  }
  const material = new T.MeshStandardMaterial({ map, color: 0xffffff, flatShading: true });
  Object.assign(material.userData, { loosen: 1, calm: faceCalm(image, plateHeight) });
  const mesh = new T.Mesh(geometry, material); mesh.position.z = .0765;
  let shown = "";
  const draw = (gaze: Gaze) => {
    const next = describe(gaze);
    if (next === shown) return false;
    shown = next;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(image, left, top, width, height, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(4, 0, 0, 4, -left * 4, -top * 4);
    if (next !== "art") paint(ctx, gaze);
    map.needsUpdate = true;
    return true;
  };
  draw({ x: 1, y: 0, left: 0, right: 1, dizzy: 0, swirl: 0 });
  return { mesh, draw, at: (point: Point) => new T.Vector3(...toPlate(point), .08) };
}

const spun = (gaze: Gaze) => `${Math.round(gaze.dizzy * 40)}:${Math.round(gaze.swirl * 16)}`;

function createEye(image: HTMLImageElement, plateHeight: number, shape: EyeShape, asDrawn: (gaze: Gaze) => boolean, closure: (gaze: Gaze) => number) {
  const read = (gaze: Gaze) => ({
    closed: Math.round(Math.max(closure(gaze), Math.min(1, gaze.dizzy * 2.4)) * 24) / 24,
    dx: Math.round(-165 + 180 * gaze.x) / 6, dy: Math.round(45 * gaze.y) / 6,
  });
  const feature = createFeature(image, plateHeight, shape.crop, shape.outline, gaze => {
    if (gaze.dizzy > .42) return spun(gaze);
    const { closed, dx, dy } = read(gaze);
    return gaze.dizzy === 0 && asDrawn(gaze) ? "art" : `${closed},${dx},${dy}`;
  }, (ctx, gaze) => {
    const { closed, dx, dy } = read(gaze);
    if (gaze.dizzy <= .42) { paintEye(ctx, shape, closed, dx, dy); return; }
    ctx.fillStyle = skin;
    ctx.beginPath(); shape.cover.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.fill();
    swirl(ctx, shape.swirl, (gaze.dizzy - .42) / .58, gaze.swirl);
  });
  return { ...feature, center: feature.at(shape.center) };
}

export function createMascotPlate(image: HTMLImageElement) {
  const plate=new T.Group(),plateHeight=plateWidth*image.height/image.width;
  const shape=new T.Shape(trace(image));shape.closePath();
  const metal=new T.ExtrudeGeometry(shape,{depth:.084,bevelEnabled:true,bevelSize:.018,bevelThickness:.016,bevelSegments:2,curveSegments:4,steps:1});
  metal.translate(0,0,-.053);
  const edgeMaterial=new T.MeshStandardMaterial({color:0xb9b1ab,flatShading:true});edgeMaterial.userData.loosen=.6;
  plate.add(new T.Mesh(metal,edgeMaterial));
  const texture=new T.Texture(image);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;texture.needsUpdate=true;
  // Follow the traced geometry for the face, and map back to the supplied print.
  const front=new T.ShapeGeometry(shape);
  const pos=front.getAttribute("position"), uv=front.getAttribute("uv");
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/plateWidth+.5,pos.getY(i)/plateHeight+.5);
  const material=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.68,flatShading:true});
  Object.assign(material.userData,{repaint:true,loosen:1,calm:faceCalm(image,plateHeight)});
  const face=new T.Mesh(front,material);face.position.z=.075;plate.add(face);
  const eyes=[
    createEye(image,plateHeight,leftEye,g=>g.left===0&&g.x>.9&&Math.abs(g.y)<.06,g=>g.left),
    createEye(image,plateHeight,rightEye,g=>g.right>=1,g=>g.right),
  ];eyes.forEach(e=>plate.add(e.mesh));
  const smile=createFeature(image,plateHeight,mouth.crop,mouth.outline,g=>g.dizzy===0?"art":spun(g),(ctx,g)=>paintMouth(ctx,g.dizzy,g.swirl));plate.add(smile.mesh);
  const center=eyes[0].center.clone().add(eyes[1].center).multiplyScalar(.5);
  const eye={mesh:eyes[0].mesh,center,draw:(gaze:Gaze)=>[...eyes,smile].map(e=>e.draw(gaze)).includes(true)};
  return {plate,width:plateWidth,height:plateHeight,surfaceZ:.09,eye};
}
