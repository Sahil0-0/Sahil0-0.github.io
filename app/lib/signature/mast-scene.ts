import * as T from "three";
import { applyPainterly } from "./painterly-style";
import { createMascotPlate } from "./mascot-plate";
import { weld } from "./weld";
import { pluckable } from "./pluck";
import { arm, bolt, brace, cable, collar, flange, hanger, junction, onFace, rail, rod, saddle, sleeve, type P } from "./hardware";
import { climb, plant, vine } from "./greenery";
import { diskArtwork, signalArtwork } from "./sign-art";
import { crumpledTag, nameTagSize } from "./name-tag";
import { artOutline, aheadOutline, artSign, aheadSign, keyCap, mottoKeys, keypadPrint, platePrint, type Outline } from "./rear-art";

export type MastKey = "spine" | "identity" | "name" | "socials" | "work" | "clock" | "art" | "motto" | "ahead" | "voltage" | "phone";
export type MastPart = {
  key: MastKey; group: T.Group; wires: T.LineSegments[]; meshes: T.Mesh[];
  bounds: T.Box3; paint: T.ShaderMaterial[];
  /** Face-local anchor and axes for the projected, interactive sign graphics. */
  face?: T.Group; anchor?: T.Vector3; width?: number; height?: number;
};
const C = { ivory: 0xeedac3, metal: 0xaaa6a2, plum: 0x503e5b, blue: 0x3158bd, rust: 0xe36b47, ochre: 0xe7b95e, teal: 0x80bcae, dark: 0x293b46, cream: 0xf4e2bd };
type XY = [number, number];

function polygon(points: XY[], depth: number, color: number, bevel = .035) {
  const shape = new T.Shape(points.map(([x,y]) => new T.Vector2(x,y)));
  shape.closePath();
  const geo = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1, steps: 1, curveSegments: 1 });
  geo.translate(0,0,-depth/2);
  return new T.Mesh(geo, new T.MeshStandardMaterial({ color, flatShading: true }));
}
function form(w: number,h: number,d:number,color:number,corner=.07) {
  const a=w/2,b=h/2,c=Math.min(corner,a*.65,b*.65);
  return polygon([[-a+c,-b],[a-c,-b],[a,-b+c],[a,b-c],[a-c,b],[-a+c,b],[-a,b-c],[-a,-b+c]],d,color,Math.min(.025,d*.19,c*.35));
}
function place(group:T.Group,mesh:T.Mesh,x:number,y:number,z=0,rotation=0){mesh.position.set(x,y,z);mesh.rotation.z=rotation;group.add(mesh);return mesh;}
function cylinder(radius:number,length:number,color:number,sides=12){return new T.Mesh(new T.CylinderGeometry(radius,radius,length,sides),new T.MeshStandardMaterial({color,flatShading:true}));}
function tuck(group:T.Group,x:number,y:number,z:number,rx:number,ry:number,rz:number){
  const face=new T.Group();face.position.set(x,y,z);face.rotation.set(rx,ry,rz);group.add(face);return face;
}
function scaled(points:XY[],s:number):XY[]{return points.map(([x,y])=>[x*s,y*s]);}

// A conical open-front visor: top arc projects out, sides curl down,
// and the return lip has actual thickness. Separate inner and outer paint.
function hood(group:T.Group,y:number,roll:number,ledMaterial:T.MeshStandardMaterial){
  const mount=tuck(group,0,y,.268,0,0,roll);
  const sections=28;
  // Separate the visible white enamel shell from its dark inner return, so
  // the lens reads as a deep hood even in grazing-angle painterly lighting.
  const contour=(i:number,j:number):P=>{
    const a=-.30+(Math.PI+.60)*i/sections;
    // The brim eases down to a flush, rounded lip at both ends instead of a cut blade.
    const edge=Math.min(i,sections-i)/7,fade=edge>=1?1:edge*edge*(3-2*edge);
    const c=Math.cos(a),s=Math.sin(a),out=.028+(.142+.56*Math.max(0,s))*fade;
    const [r,z]=[[.44,0],[.505,out],[.462,out+.005],[.411,0]][j];
    return [c*r,s*r,z];
  };
  for(let j=0;j<4;j++){
    const positions:number[]=[],indices:number[]=[];
    for(let i=0;i<=sections;i++){
      positions.push(...contour(i,j),...contour(i,(j+1)%4));
      if(i<sections){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:j===2?0x433747:j===3?0x857d7f:0xf0e4d0,side:T.DoubleSide,flatShading:true});
    mount.add(new T.Mesh(geo,mat));
  }
  for(const i of [0,sections]){
    const cap:number[]=[];for(let j=0;j<4;j++)cap.push(...contour(i,j));
    const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(cap,3));geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:0xf0e4d0,side:T.DoubleSide,flatShading:true});
    mount.add(new T.Mesh(geo,mat));
  }
  // Dark gasket at the lens rim; a real recessed disk.
  const round=(radius:number,length:number,color:number,z:number)=>{
    const mesh=cylinder(radius,length,color,44);mesh.rotation.x=Math.PI/2;mesh.position.z=z;mount.add(mesh);
  };
  round(.443,.085,C.plum,-.018);round(.393,.047,0x282b3b,.027);
  round(.366,.025,0x202833,.055);
  const led=new T.Mesh(new T.CircleGeometry(.350,48),ledMaterial);
  led.position.z=.076;mount.add(led);
  // Circular hinge pin on each side of the hood.
  for(const x of [-.456,.456]){const hinge=cylinder(.063,.042,C.metal,12);hinge.rotation.z=Math.PI/2;hinge.position.set(x,-.025,.08);mount.add(hinge);}
  mount.updateMatrix();
  return Array.from({length:8},(_,i)=>new T.Vector3(...contour(i*sections/7,1)).applyMatrix4(mount.matrix));
}

function embeddedBlade(parent:T.Group){
  // An original four-point ornamental steel throwing-star silhouette.
  const blade=tuck(parent,.79,.73,.263,.35,-.58,.28);
  const tips:XY[]=[[0,.47],[.102,.12],[.45,.045],[.125,-.103],[.045,-.48],[-.104,-.13],[-.47,-.025],[-.13,.109]];
  place(blade,polygon(tips,.045,0x444451,.014),0,0);
  for(let i=0;i<4;i++){
    const facet=tuck(blade,0,0,.034,0,0,i*Math.PI/2);
    place(facet,polygon([[0,.45],[.10,.12],[.016,.04],[-.022,.14]],.012,i%2?0x8aada9:0xb6bbb0,.004),0,0);
    place(facet,polygon([[.013,.31],[.04,.23],[.005,.18],[-.018,.25]],.009,0xc47b51,.003),0,0,.019);
  }
  const hub=cylinder(.113,.047,0x293540,16);hub.rotation.x=Math.PI/2;hub.position.z=.048;blade.add(hub);
  const rim=cylinder(.060,.025,0xc4ab92,12);rim.rotation.x=Math.PI/2;rim.position.z=.079;blade.add(rim);
  // Scratches and the impact notch connect the star to the disk corner.
  for(const [x,y,dx,dy] of [[.70,.65,-.18,-.045],[.70,.65,-.07,-.18],[.70,.65,.09,-.12]]){
    rod(parent,[x,y,.14],[x+dx,y+dy,.14],.012,0x382a3c);
  }
}

// Beautifully worn backs, fasteners and radial brackets on the other side
// of the same mast. All dimensions here are in rear-facing local space.
function paintedPlate(g:T.Group,outline:Outline,w:number,h:number,material:T.MeshStandardMaterial,edge:number){
  const shape:XY[]=outline.map(([x,y])=>[x*w,y*h]);
  place(g,polygon(shape,.10,edge,.025),0,0,0);
  place(g,platePrint(outline,w,h,material),0,0,.077);
}
function payphone(g:T.Group){
  // Recessed, chunky handset housing, coin slot and twelve raised keys.
  place(g,form(1.39,2.38,.32,0x352a48,.15),0,0,-.035);
  place(g,form(1.30,2.28,.14,0x80529e,.13),0,0,.194);
  place(g,form(1.17,2.15,.044,0x9b6bb4,.095),0,0,.28);
  place(g,form(.48,1.92,.07,0x59416e,.085),-.31,.02,.32);
  place(g,form(.63,1.92,.08,0x7c409a,.08),.288,.02,.32);
  const handset:XY[]=[[-.20,.79],[.12,.79],[.22,.64],[.20,.45],[.09,.36],[.06,-.31],[.20,-.47],[.20,-.68],[.08,-.80],[-.19,-.80],[-.27,-.64],[-.22,-.48],[-.105,-.36],[-.10,.35],[-.25,.47],[-.27,.65]];
  place(g,polygon(handset,.19,0x292537,.035),-.31,0,.47,-.045);
  place(g,polygon([[-.17,.61],[-.105,.66],[-.085,.35],[-.10,-.31],[-.17,-.52],[-.20,-.48],[-.15,-.23]],.015,0x695267,.003),-.31,0,.591,-.045);
  place(g,form(.52,.25,.045,0x302942,.035),.286,.77,.391);
  place(g,form(.41,.105,.022,0x7b8493,.013),.286,.77,.431);
  rod(g,[.14,.80,.447],[.37,.74,.447],.009,0xd4bbc4);
  place(g,form(.54,.76,.048,0x502c62,.045),.286,.095,.39);
  const keypad=keypadPrint();
  for(let row=0;row<4;row++)for(let col=0;col<3;col++){
    const x=.12+col*.165,y=.36-row*.174;
    place(g,form(.126,.136,.056,0xce849d,.025),x,y,.449);
    const keyGeo=new T.PlaneGeometry(.092,.100);
    const uv=keyGeo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(col+uv.getX(i))/3,(3-row+uv.getY(i))/4);
    place(g,new T.Mesh(keyGeo,keypad),x,y,.489);
  }
  place(g,form(.49,.37,.036,0x675cb7,.055),.29,-.63,.385);
  place(g,form(.30,.115,.035,0x312b42,.028),.29,-.70,.42);
  const sticker=cylinder(.147,.020,0xe9bd50,24);sticker.rotation.x=Math.PI/2;sticker.position.set(.059,.985,.337);g.add(sticker);
  for(const dx of [-.047,.047]){rod(g,[.059+dx-.029,.987-.03,.355],[.059+dx+.029,.987+.03,.355],.009,0x3e2847);rod(g,[.059+dx-.029,.987+.03,.355],[.059+dx+.029,.987-.03,.355],.009,0x3e2847);}
  for(const x of [-.56,.56])for(const y of [-1.03,1.03])bolt(g,[x,y,.35],[0,0,1],.028);
  // Coiled cable between handset and cabinet, with a little slack.
  const coil:number[][]=[];
  for(let i=0;i<=84;i++){const t=i/84,a=t*14*Math.PI;coil.push([-.34+.44*t+.026*Math.cos(a),-.80-.39*Math.sin(t*Math.PI)+.028*Math.sin(a),.49-.18*t+.026*Math.cos(a)]);}
  cable(g,coil.map(c=>c as P),.013,0x30283c);
}

const wide={socials:-2.83,work:.07,clock:2.08,ahead:2.6,phone:-2.13,voltage:.98};
const slim={socials:-1.72,work:-.82,clock:1.24,ahead:1.72,phone:-1.32,voltage:.98};
const drops:Partial<Record<MastKey,number>>={socials:-.92,work:-2.42,clock:-1.72,ahead:-.55,phone:-1.5,voltage:-1.3};

const diskShape:XY[]=[[-.92,.78],[-.81,.91],[.57,.91],[.92,.55],[.92,-.79],[.81,-.91],[-.81,-.91],[-.92,-.79]];

export function buildDisk(workFace:T.Group){
  place(workFace,polygon(diskShape,.21,C.plum,.027),0,0);
  place(workFace,polygon(scaled(diskShape,.96),.042,0x607a82,.014),0,0,.146);
  // Shutter track and sliding steel cartridge.
  place(workFace,form(1.26,.68,.022,0x384955,.025),-.10,.53,.178);
  place(workFace,form(.93,.66,.046,0xc4c4b7,.022),.02,.54,.203);
  place(workFace,form(.226,.50,.02,0x384955,.025),.24,.55,.24);
  place(workFace,form(.061,.50,.018,0xe5d4be,.009),-.38,.54,.234);
  // A subtly recessed label in a printable area, rather than a card floating above it.
  place(workFace,form(1.46,.99,.022,0x475966,.045),-.035,-.34,.175);
  const label=new T.Mesh(new T.PlaneGeometry(1.37,.90),diskArtwork());label.position.set(-.035,-.34,.194);workFace.add(label);
  // Physical read/write notch, small molded registration marks and impact.
  place(workFace,form(.14,.14,.02,C.dark,.012),.75,-.70,.181);
  place(workFace,form(.071,.106,.022,C.ivory,.009),.75,-.70,.203);
  for(const y of [.32,.25,.18])place(workFace,form(.13,.02,.016,0x3d5861,.005),-.77,y,.181,-.27);
  embeddedBlade(workFace);
}

export function buildDiskBack(workFace:T.Group){
  place(workFace,polygon(scaled(diskShape,.95),.03,0x584565,.012),0,0,-.128);
  place(workFace,form(.93,.60,.04,0xc4c4b7,.022),.02,.56,-.15);
  place(workFace,form(.226,.44,.02,0x384955,.02),.24,.57,-.176);
  const discs=[[.40,.03,0x3b2d47,-.142],[.33,.05,0xc9c6bb,-.156],[.22,.02,0xa7a69f,-.186]];
  for(const [radius,depth,color,z] of discs){const disc=cylinder(radius,depth,color,36);disc.rotation.x=Math.PI/2;disc.position.set(0,-.17,z);workFace.add(disc);}
  place(workFace,form(.12,.12,.02,0x2b2733,.01),0,-.17,-.2);
  place(workFace,form(.17,.07,.02,0x2b2733,.01),.2,-.31,-.186,.7);
  place(workFace,form(.14,.14,.02,C.dark,.012),-.75,-.70,-.15);
  for(const [x,y] of [[-.74,.70],[.74,-.70]])bolt(workFace,[x,y,-.14],[0,0,-1],.032);
}

export function createMast(renderer:T.WebGLRenderer,image:HTMLImageElement,danger:HTMLImageElement,tall=false){
  const at=tall?slim:wide;
  const drawn=(key:keyof typeof wide,points:P[]):P[]=>points.map(([x,y,z])=>[x*at[key]/wide[key],y,z]);
  const root=new T.Group();const parts:MastPart[]=[];
  const part=(key:MastKey)=>{const group=new T.Group();root.add(group);const p:MastPart={key,group,wires:[],meshes:[],bounds:new T.Box3(),paint:[]};parts.push(p);return p;};
  const surface=(p:MastPart,face:T.Group,z:number,w:number,h:number)=>{p.face=face;p.anchor=new T.Vector3(0,0,z);p.width=w;p.height=h;};

  // Visible crown of the mast, with an unbroken shaft continuing out of frame.
  const spine=part("spine").group;
  place(spine,cylinder(.166,13.4,C.ivory,12),0,2.15);
  for(const y of [.7,1.4,2.43,3.78,4.72,5.54,6.62,7.20,8.05])place(spine,cylinder(.204,.12,C.metal),0,y);
  for(const [y,c] of [[1.22,C.rust],[.87,C.dark],[.49,C.ochre]])place(spine,cylinder(.184,.15,c),0,y);
  rod(spine,[.13,-4,-.12],[.13,8.78,-.12],.025,C.plum);
  for(const [y,half] of [[5.48,.17],[7.39,.17]] as const)for(const side of [-1,1])collar(spine,y+side*half,.226,.055,C.rust);
  const outward=(p:T.Vector3)=>new T.Vector3(p.x,0,p.z);
  vine(spine,climb(tall?-2.6:-.1,tall?.12:2.62,2.3,.4),outward,{seed:4,leaves:26,size:.36});
  vine(spine,climb(tall?-2.4:.1,tall?-1:1.5,1.2,3.4),outward,{seed:9,leaves:12,size:.32,kind:"lobed"});

  // The supplied mascot is an independent die-cut piece of sheet metal.
  const identity=part("identity");
  const crest=tuck(identity.group,0,5.63,.61,-.025,-.15,.09);
  const mascot=createMascotPlate(image);crest.add(mascot.plate);
  place(crest,form(.66,.72,.07,0x857b79,.07),.04,-.3,-.115);
  for(const [y,target,drop] of [[5.48,-.14,0],[5.38,-.56,1]] as const){
    const end=onFace(crest,.04,target,-.17),start=sleeve(identity.group,5.48,end);
    arm(identity.group,[[start[0],y,start[2]],end],drop?.038:.072);
    flange(identity.group,end,[0,0,1],drop?.09:.14);
  }
  surface(identity,crest,mascot.surfaceZ,mascot.width,mascot.height);

  const name=part("name");
  const nameFace=tuck(name.group,0,7.60,.68,-.032,.08,-.03);
  const tag=crumpledTag(nameFace);
  place(nameFace,form(.5,.62,.05,0x786e77,.06),0,-.14,-.11);
  for(const [y,target,drop] of [[7.39,0,0],[7.30,-.4,1]] as const){
    const end=onFace(nameFace,0,target,-.16),start=sleeve(name.group,7.39,end);
    arm(name.group,[[start[0],y,start[2]],end],drop?.034:.058);
    flange(name.group,end,[0,0,1],drop?.08:.12);
  }
  surface(name,nameFace,.03,nameTagSize.width,nameTagSize.height);

  // A long suspended direction blade with bevelled ends and raised enamel.
  const socials=part("socials");
  const armY=(x:number)=>4.75+(x+.27)/(at.socials-1.11+.27)*.15;
  saddle(socials.group,4.75,[-1,0,-.33]);
  arm(socials.group,[[-.2,4.75,-.09],[at.socials-1.11,4.9,-.09]],.062);
  collar(tuck(socials.group,at.socials-1.13,4.9,-.09,0,0,Math.PI/2),0,.078,.06);
  brace(socials.group,saddle(socials.group,5.22,[-1,0,-.33],.16),[at.socials-.83,armY(at.socials-.83),-.09],.024);
  const socialFace=tuck(socials.group,at.socials,4.19,.31,.055,.31,-.095);
  const blade:XY[]=[[-1.43,0],[-.98,.48],[1.32,.48],[1.43,.36],[1.43,-.36],[1.32,-.48],[-.98,-.48]];
  place(socialFace,polygon(blade,.13,C.metal,.03),0,0);
  place(socialFace,polygon(scaled(blade,.932),.045,C.blue,.022),0,0,.10);
  bolt(socialFace,[-.93,.34,.13],[0,0,1],.03);bolt(socialFace,[1.21,.34,.13],[0,0,1],.03);
  for(const x of [-.78,1.02]){
    const eyelet=onFace(socialFace,x,.52,0),top:P=[eyelet[0],armY(eyelet[0]),eyelet[2]];
    collar(tuck(socials.group,eyelet[0],top[1],-.09,0,0,Math.PI/2),0,.088,.12);
    rod(socials.group,[eyelet[0],top[1],-.09],top,.038);
    hanger(socials.group,top,eyelet);
  }
  const feed=onFace(socialFace,1.05,-.45,-.04);
  junction(socials.group,[-.02,2.36,.2]);
  cable(socials.group,[feed,...drawn("socials",[[-1.72,3.02,.2],[-1.3,2.28,.24],[-.72,2.02,.26]]),[-.17,2.3,.22]],.026);
  cable(socials.group,[onFace(socialFace,.7,-.45,-.04),...drawn("socials",[[-2.02,2.86,.12],[-1.5,1.9,.16],[-.74,1.56,.2]]),[-.12,2.2,.2]],.018);
  surface(socials,socialFace,.15,2.42,.76);

  // Floppy-disk work plate: molded shell, chamfered corner, shutter and
  // inset screen-printed paper label, with a blade embedded in its corner.
  const work=part("work");
  const workFace=tuck(work.group,at.work,3.34,.58,-.055,-.075,.065);
  place(workFace,form(1.02,.8,.05,0x6d6672,.06),0,-.1,-.16);
  for(const [y,target,drop] of [[3.44,.08,0],[2.86,-.4,1]] as const){
    const end=onFace(workFace,0,target,-.21);
    arm(work.group,[saddle(work.group,y,end),end],drop?.042:.078);
    flange(work.group,end,[0,0,1],drop?.095:.15);
  }
  buildDisk(workFace);
  surface(work,workFace,.271,1.85,1.82);

  // Three physically separate signal heads, each with a cylindrical recessed
  // lens and an open-front, flared metal visor. Staggered canopy rolls.
  const clock=part("clock");
  const dial=tuck(clock.group,at.clock,3.08,.40,-.035,-.48,-.025);
  place(dial,form(.72,3.14,.34,0x39444d,.12),0,0,-.26);
  const crown=onFace(dial,0,1.28,-.47),foot=onFace(dial,0,-1.28,-.47);
  arm(clock.group,[saddle(clock.group,4.60,[1,0,-.09]),[at.clock-.44,4.60,-.17],crown],.068);
  arm(clock.group,[saddle(clock.group,1.57,[1,0,-.1]),[at.clock-.39,1.6,-.19],foot],.064);
  flange(clock.group,crown,[0,0,1],.12);flange(clock.group,foot,[0,0,1],.12);
  brace(clock.group,saddle(clock.group,5.22,[1,0,-.14],.16),[at.clock-.54,4.60,-.17],.026);
  brace(clock.group,saddle(clock.group,.98,[1,0,-.11],.16),[at.clock-.54,1.59,-.19],.028);
  const signal=signalArtwork();
  const corners=(y:number,w:number,h:number,z:number)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>new T.Vector3(a*w/2,y+b*h/2,z));
  // Each signal's outline on the dial: the face with its visor, and the back of its casing.
  const lamps:{y:number;face:T.Vector3[];back:T.Vector3[]}[]=[];
  for(const [i,y] of [1.015,0,-1.015].entries()){
    place(dial,form(1.24,.99,.56,0x3c414c,.16),0,y,-.12);
    place(dial,form(1.16,.94,.13,0x52515c,.13),0,y,-.40);
    place(dial,form(1.075,.9,.065,i%2===0?0x8ca29a:0x778f92,.14),0,y,.147);
    // Angular cream and rust accent panels on the casing, away from the lenses.
    place(dial,polygon([[-.51,.38],[-.20,.42],[-.47,.05],[-.53,.10]],.018,C.ivory,.004),0,y,.191);
    place(dial,polygon([[.48,-.38],[.23,-.44],[.48,-.06]],.019,0xb67860,.003),0,y,.191);
    const rim=hood(dial,y,[.20,-.16,.08][i],signal.materials[i]);
    lamps.push({y,face:[...corners(y,1.075,.9,.18),...rim],back:corners(y,1.24,.99,-.40)});
  }
  junction(clock.group,[0,1.98,.22]);
  cable(clock.group,[onFace(dial,0,-1.6,-.2),...drawn("clock",[[1.75,1.12,.3],[.8,1.1,.3],[.2,1.5,.28]]),[.05,1.78,.24]],.036);
  cable(clock.group,[onFace(dial,.24,-1.6,-.2),...drawn("clock",[[2.0,.86,.24],[1.02,.62,.26],[.3,.98,.27]]),[.09,1.78,.24]],.022);
  cable(clock.group,[onFace(dial,-.3,1.5,-.3),...drawn("clock",[[1.34,4.42,-.05],[.86,4.24,.02],[.42,4.42,.1]]),[.16,4.62,.14]],.02);
  plant(dial,[.2,1.56,-.12],[
    {angle:1.95,length:.78,kind:"ovate",tone:0},{angle:1.3,length:1.02,kind:"ovate",tone:1},{angle:.62,length:.86,kind:"lobed",tone:2},
    {angle:.08,length:.74,kind:"ovate",tone:3},{angle:-.5,length:.72,kind:"lobed",tone:0,lean:.5},
    {angle:2.65,length:.6,kind:"lobed",tone:1,lean:.4},{angle:1.62,length:.66,kind:"lobed",tone:3,lean:.6},{angle:.95,length:.6,kind:"ovate",tone:1,lean:.7},{angle:-.15,length:.5,kind:"ovate",tone:2,lean:.8},
    ...[2.5,2.1,1.75,1.5,1.05,.8,.4].map((angle,i)=>({angle,length:.62+(i%3)*.13,kind:"blade" as const,tone:i+1,lean:.45})),
  ],.22);
  vine(dial,[[.5,1.5,.1],[.74,1.2,.16],[.7,.6,.2],[.78,0,.16],[.7,-.55,.2],[.76,-1.05,.14]],()=>new T.Vector3(.25,0,1),{seed:3,leaves:15,size:.3});
  surface(clock,dial,.19,1.24,3.04);

  // Rear local coordinates are intentionally reversed relative to the front.
  // Each object is mounted independently; no face swaps or flat billboard flip.
  const rear=(key:MastKey)=>{const p=part(key);p.group.rotation.y=Math.PI;return p;};

  const art=rear("art");
  const artFace=tuck(art.group,0,5.51,.91,.015,-.065,-.09);
  const artLayer=artSign();
  paintedPlate(artFace,artOutline,2.45,2.45,artLayer.material,0x777478);
  for(const y of [.62,-.62]){
    rail(artFace,0,y,-.11,1.7);
    for(const x of [-.66,.66])bolt(artFace,[x,y,.085],[0,0,1],.03);
    const end=onFace(artFace,0,y,-.17);
    arm(art.group,[saddle(art.group,end[1],end),end],.064);
    flange(art.group,end,[0,0,1],.12);
  }
  surface(art,artFace,.10,2.45,2.45);

  // Two separate mechanical keys, each welded to its own steel rod that clamps onto the pole.
  const motto=rear("motto");
  const keys:{cap:T.Group;rest:number;travel:number;baseY:number}[]=[];
  for(const [i,k] of mottoKeys.entries()){
    const side:-1|1=i===0?-1:1,y=i===0?7.88:7.26,kw=i===0?1.5:2.2,kh=.46,rodZ=.78,cx=side*(.34+kw/2);
    const steel=0x9a979c,weldMetal=0x7f7479,heat=0xb87a55;
    saddle(motto.group,y,[0,0,1],.18);
    rod(motto.group,[0,y,.2],[0,y,rodZ],.052,steel);
    rod(motto.group,[0,y,rodZ],[cx-side*.2,y,rodZ],.052,steel);
    cable(motto.group,[[cx,y-.2,rodZ-.06],[cx-side*.36,y-.29,rodZ-.02],[side*.3,y-.17,rodZ-.1],[side*.07,y-.12,.42],[side*.1,y-.05,.2]],.017,0x30283c);
    const elbow=new T.Mesh(new T.SphereGeometry(.078,10,8),new T.MeshStandardMaterial({color:weldMetal,flatShading:true}));elbow.position.set(0,y,rodZ);motto.group.add(elbow);
    // Weld beads where the rod meets the clamp and where it meets the switch housing.
    for(const [bx,by,bz,ry] of [[0,y,.2,0],[cx-side*.2,y,rodZ,Math.PI/2]] as const){
      for(const [radius,color,tube] of [[.078,weldMetal,.028],[.112,heat,.012]] as const){
        const bead=new T.Mesh(new T.TorusGeometry(radius,tube,6,14),new T.MeshStandardMaterial({color,flatShading:true}));bead.position.set(bx,by,bz);bead.rotation.y=ry;motto.group.add(bead);
      }
    }
    // Switch housing, stem and the sprung keycap above it.
    place(motto.group,form(.46,kh-.02,.22,0x37364a,.06),cx,y,rodZ);
    const front=rodZ+.15,gap=.075;
    const stem=cylinder(.07,gap+.1,0x24222f,8);stem.rotation.x=Math.PI/2;stem.position.set(cx,y,front+gap/2-.02);motto.group.add(stem);
    place(motto.group,form(.1,.025,.03,0x24222f,.01),cx,y,front+.015);
    const cap=new T.Group();cap.position.set(cx,y,front+gap+.09);motto.group.add(cap);
    place(cap,form(kw,kh,.1,0xb5862c,.05),0,0,-.035);
    place(cap,form(kw*.95,kh*.84,.075,0xf0c64f,.045),0,0,.05);
    const top=new T.Mesh(new T.PlaneGeometry(kw*.9,kh*.7),keyCap(k.text,Math.round(kw*500),Math.round(kh*500)));top.position.z=.112;cap.add(top);
    cap.position.y=y;
    keys.push({cap,rest:cap.position.z,travel:.062,baseY:y});
  }

  const ahead=rear("ahead");
  const aheadFace=tuck(ahead.group,at.ahead,4.0,.92,.04,.10,.03);
  const aheadLayer=aheadSign();
  paintedPlate(aheadFace,aheadOutline,2.3,1.15,aheadLayer.material,0x79616b);
  rail(aheadFace,-.28,0,-.11,1.66);
  for(const [x,y] of [[-1.09,.25],[-1.09,-.25],[.17,.25],[.17,-.25]])bolt(aheadFace,[x,y,.085],[0,0,1],.026);
  const root0=onFace(aheadFace,-.98,0,-.17),mid=onFace(aheadFace,.3,0,-.15);
  arm(ahead.group,[saddle(ahead.group,4.0,root0),root0],.07);
  flange(ahead.group,root0,[0,0,1],.12);
  brace(ahead.group,saddle(ahead.group,4.89,mid,.16),mid,.028);
  cable(ahead.group,[onFace(aheadFace,-.5,-.26,-.1),...drawn("ahead",[[1.72,3.28,.72],[1.0,3.0,.56],[.42,3.3,.36]]),[.14,3.82,.2]],.022);
  surface(ahead,aheadFace,.10,2.3,1.15);

  const phone=rear("phone");
  const phoneFace=tuck(phone.group,at.phone,3.38,.82,-.025,-.13,-.025);
  place(phoneFace,form(1.02,2.76,.06,0x8d8792,.09),0,0,-.225);
  for(const y of [1.29,-1.29]){
    for(const x of [-.36,.36])bolt(phoneFace,[x,y,-.19],[0,0,1],.03);
    const end=onFace(phoneFace,0,y,-.28);
    arm(phone.group,[saddle(phone.group,end[1],end),end],.072);
    flange(phone.group,end,[0,0,1],.13);
  }
  const low=onFace(phoneFace,0,-1.29,-.28);
  brace(phone.group,saddle(phone.group,1.62,low,.16),[low[0]*.55,low[1]-.02,low[2]*.55+.12],.028);
  junction(phone.group,[0,1.9,.22]);
  cable(phone.group,[onFace(phoneFace,.3,-1.2,-.08),...drawn("phone",[[-1.3,1.82,.62],[-.55,1.66,.46]]),[-.12,1.73,.27]],.028);
  cable(phone.group,[onFace(phoneFace,-.2,-1.2,-.08),...drawn("phone",[[-2.0,1.36,.5],[-1.05,.92,.46],[-.3,1.3,.34]]),[-.08,1.73,.27]],.019);
  payphone(phoneFace);surface(phone,phoneFace,.61,1.38,2.38);

  const voltage=rear("voltage");
  const voltageFace=tuck(voltage.group,at.voltage,1.80,.80,-.02,.07,-.045);
  const signW=1.46,signH=signW*danger.height/danger.width,R=.07,rim:XY[]=[];
  for(const [cx,cy,a0] of [[signW/2-R,signH/2-R,0],[-signW/2+R,signH/2-R,Math.PI/2],[-signW/2+R,-signH/2+R,Math.PI],[signW/2-R,-signH/2+R,Math.PI*1.5]] as const)
    for(let i=0;i<=5;i++){const a=a0+i*Math.PI/10;rim.push([cx+Math.cos(a)*R,cy+Math.sin(a)*R]);}
  place(voltageFace,polygon(rim,.05,0x8b7a52,.012),0,0,0);
  const panel=new T.ShapeGeometry(new T.Shape(rim.map(([x,y])=>new T.Vector2(x,y)))),spot=panel.getAttribute("position"),artUv=panel.getAttribute("uv");
  for(let i=0;i<spot.count;i++)artUv.setXY(i,spot.getX(i)/signW+.5,spot.getY(i)/signH+.5);
  const artMap=new T.Texture(danger);artMap.colorSpace=T.SRGBColorSpace;artMap.anisotropy=8;artMap.needsUpdate=true;
  const artMaterial=new T.MeshStandardMaterial({map:artMap,color:0xffffff,flatShading:true});artMaterial.userData.repaint=true;artMaterial.userData.loosen=.9;
  place(voltageFace,new T.Mesh(panel,artMaterial),0,0,.039);
  for(const y of [.62,-.62]){
    rail(voltageFace,-.1,y,-.07,1.34);
    for(const x of [-1,1])bolt(voltageFace,[x*(signW/2-.075),y,.045],[0,0,1],.026);
    const end=onFace(voltageFace,-.55,y,-.12);
    arm(voltage.group,[saddle(voltage.group,end[1],end,.18),end],.056);
    flange(voltage.group,end,[0,0,1],.1);
  }
  surface(voltage,voltageFace,.05,signW,signH);

  if(tall)for(const p of parts)for(const child of p.group.children)child.position.y+=drops[p.key]??0;
  weld(root);
  root.updateWorldMatrix(true,true);
  const full=new T.Box3().setFromObject(root);
  const size=full.getSize(new T.Vector3());const unit=1/Math.max(size.x,size.y,size.z);
  for(const p of parts){p.bounds.setFromObject(p.group);p.group.traverse(object=>{if(object instanceof T.Mesh)p.meshes.push(object);});}
  const source=parts.flatMap(p=>p.meshes.flatMap(m=>Array.isArray(m.material)?m.material:[m.material]));
  applyPainterly(renderer,root,{loosen:.45});
  for(const material of source)material.dispose();
  for(const p of parts){
    const alongY=p.key==="spine";
    // Reveal the visible area first; the lower shaft is deliberately cropped.
    const lower=(alongY?Math.max(p.bounds.min.y,tall?-2.6:.5):p.bounds.min.x)*unit;
    const upper=(alongY?p.bounds.max.y:p.bounds.max.x)*unit;
    for(const mesh of p.meshes){
      const mat=mesh.material as T.ShaderMaterial;
      mat.uniforms.saturation={value:1};mat.uniforms.paintProgress={value:0};mat.uniforms.paintRange={value:new T.Vector2(lower,upper)};mat.uniforms.paintAxis={value:alongY?1:0};
      mat.fragmentShader=mat.fragmentShader.replace("uniform float loosen;","uniform float loosen; uniform float paintProgress; uniform vec2 paintRange; uniform float paintAxis; uniform float saturation;").replace("gl_FragColor=vec4(c+","float along=mix(vR.x,vR.y,paintAxis); float edge=(along-paintRange.x)/max(.0001,paintRange.y-paintRange.x); float rough=(big.x-.5)*.16+(small.z-.5)*.035; if (paintProgress < 1. && edge+rough > paintProgress*1.18-.09) discard; c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,saturation); gl_FragColor=vec4(c+");
      mat.needsUpdate=true;p.paint.push(mat);
      const geo=new T.EdgesGeometry(mesh.geometry,18);geo.setDrawRange(0,0);
      const line=new T.LineSegments(geo,new T.LineBasicMaterial({color:new T.Color().setHex(0x5074bc,T.LinearSRGBColorSpace),transparent:true,opacity:.85,depthTest:false}));
      line.position.copy(mesh.position);line.quaternion.copy(mesh.quaternion);line.scale.copy(mesh.scale);line.renderOrder=5;
      // Keep each wireframe on the sign's real, independently angled plane.
      mesh.parent?.add(line);p.wires.push(line);mesh.visible=false;
    }
  }
  const springs:Partial<Record<MastKey,[number,number]>>={name:[6,.055],identity:[5.2,.05],socials:[4.2,.06],work:[4.8,.045],clock:[4,.045],art:[4.5,.05],motto:[6.5,.045],ahead:[5,.055],phone:[3.8,.04],voltage:[5.4,.05]};
  const plucks:Partial<Record<MastKey,ReturnType<typeof pluckable>>>={};
  for(const p of parts){
    const spring=springs[p.key];if(!spring)continue;
    const center=p.group.worldToLocal(p.bounds.getCenter(new T.Vector3()));
    plucks[p.key]=pluckable(p.group,center,...spring);
  }
  const leaves=parts.flatMap(p=>p.paint.filter(m=>m.defines.BREEZE).map(m=>m.uniforms.breeze.value as T.Vector2));
  const blow=(seconds:number,strength:number)=>{for(const leaf of leaves)leaf.set(seconds,strength);};
  return {root,parts,plucks,blow,setAlias:tag.redraw,eye:mascot.eye,head:mascot.plate,updateSignal:signal.update,lamps,keys,graffiti:{art:artLayer,ahead:aheadLayer}};
}

export function disposeMast(root:T.Object3D){
  root.traverse(object=>{if(object instanceof T.Mesh||object instanceof T.LineSegments){object.geometry.dispose();for(const mat of Array.isArray(object.material)?object.material:[object.material]){if(mat instanceof T.ShaderMaterial && mat.uniforms.map?.value instanceof T.Texture)mat.uniforms.map.value.dispose();if(mat instanceof T.ShaderMaterial)(mat.uniforms.painted?.value as T.Texture|undefined)?.dispose();mat.dispose();}}});
}
