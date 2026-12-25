import * as T from "three";
import { paintMural, type Move } from "./mural";

const cell = .08, rest = .3, lens = .06, cans = { red: "#e2222d", ink: "#17131b", chalk: "#fffaf2" };

function planTimes(renderer: T.WebGLRenderer, moves: Move[], width: number, height: number) {
  const target = new T.WebGLRenderTarget(width / 2, height / 2, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const spot: number[] = [], path: number[] = [], clock: number[] = [], layer: number[] = [], index: number[] = [];
  for (const { from, to, radius, start, end, bend, layer: kind } of moves) {
    const base = spot.length / 2;
    for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      spot.push(x ? Math.max(from[0], to[0]) + radius : Math.min(from[0], to[0]) - radius, y ? Math.max(from[1], to[1]) + radius : Math.min(from[1], to[1]) - radius);
      path.push(...from, ...to); clock.push(start, end, bend, radius); layer.push(kind);
    }
    index.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(spot, 2)); geometry.setAttribute("path", new T.Float32BufferAttribute(path, 4));
  geometry.setAttribute("clock", new T.Float32BufferAttribute(clock, 4)); geometry.setAttribute("layer", new T.Float32BufferAttribute(layer, 1)); geometry.setIndex(index); geometry.boundingSphere = new T.Sphere();
  const material = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, side: T.DoubleSide, transparent: true,
    blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor,
    uniforms: { sheet: { value: new T.Vector2(width, height) } },
    vertexShader: `attribute vec4 path, clock; attribute float layer; uniform vec2 sheet; varying vec2 at; varying vec4 vPath, vClock; varying float vLayer;
      void main(){ at=position.xy; vPath=path; vClock=clock; vLayer=layer; gl_Position=vec4(at.x/sheet.x*2.-1.,1.-at.y/sheet.y*2.,0.,1.); }`,
    fragmentShader: `varying vec2 at; varying vec4 vPath, vClock; varying float vLayer;
      void main(){
        vec2 run=vPath.zw-vPath.xy; float h=clamp(dot(at-vPath.xy,run)/dot(run,run),0.,1.);
        vec2 off=at-vPath.xy-run*h, way=normalize(run); float far=length(vec2(dot(off,vec2(-way.y,way.x)),dot(off,way)*1.4))/vClock.w; if(far>1.) discard;
        float when=mix(vClock.x,vClock.y,1.-pow(1.-h,1./vClock.z))+.13*far*far;
        gl_FragColor=mix(vec4(99.),vec4(when),vec4(equal(vec4(floor(vLayer+.5)),vec4(0.,1.,2.,3.))));
      }`,
  });
  const blank = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: "void main(){ gl_Position=vec4(position.xy,0.,1.); }", fragmentShader: "void main(){ gl_FragColor=vec4(99.); }" }));
  const strokes = new T.Mesh(geometry, material), scene = new T.Scene();
  for (const mesh of [blank, strokes]) { mesh.frustumCulled = false; scene.add(mesh); }
  blank.renderOrder = -1;
  renderer.setRenderTarget(target); renderer.render(scene, new T.Camera()); renderer.setRenderTarget(null);
  for (const mesh of [blank, strokes]) { mesh.geometry.dispose(); mesh.material.dispose(); }
  return target;
}

export type Spray = { x: number; y: number; paint: "red" | "ink" | "chalk"; away: number };

export function createWall(renderer: T.WebGLRenderer, tone: string, tall = false) {
  const depth = tall ? .15 : .5;
  const target = new T.WebGLRenderTarget(1, 1, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  const mural = paintMural(tall), plan = planTimes(renderer, mural.moves, mural.width, mural.height);
  const [colour, detail] = [mural.colour, mural.detail].map(canvas => {
    const texture = new T.CanvasTexture(canvas);
    texture.generateMipmaps = true; texture.minFilter = T.LinearMipmapLinearFilter; texture.anisotropy = 8; texture.colorSpace = T.NoColorSpace; texture.premultiplyAlpha = true;
    return texture;
  });
  const uniforms = {
    size: { value: new T.Vector2(1, 1) }, pixel: { value: new T.Vector2(1, 1) }, pan: { value: new T.Vector2() },
    zoom: { value: 1 }, shown: { value: 0 }, clock: { value: 0 }, density: { value: 1 }, lift: { value: 1 }, strength: { value: 1 }, plain: { value: 0 },
    tone: { value: new T.Color().setStyle(tone, T.LinearSRGBColorSpace) },
    model: { value: target.texture }, colour: { value: colour }, detail: { value: detail }, plan: { value: plan.texture }, sheet: { value: new T.Vector2(mural.width, mural.height) },
    nozzles: { value: mural.trails.map(() => new T.Vector4()) }, paints: { value: mural.trails.map(() => new T.Color()) }, spot: { value: new T.Vector4() },
  };
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 at; void main(){ at=position.xy; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      uniform vec2 size, pixel, pan; uniform vec2 sheet; uniform float density, lift; uniform float zoom, shown, clock, strength, plain; uniform vec3 tone, paints[${mural.trails.length}]; uniform sampler2D model, colour, detail, plan; uniform vec4 spot, nozzles[${mural.trails.length}]; varying vec2 at;
      float grain(vec2 p){ return fract(sin(dot(floor(p),vec2(12.9898,78.233)))*43758.5453); }
      float shade(vec2 uv, vec2 drop, float blur){
        float sum=0.;
        for(int i=0;i<8;i++){ float a=float(i)*.7853982+.3; sum+=textureLod(model,uv+(drop+vec2(cos(a),sin(a))*blur)*pixel,log2(max(1.,blur*density))).a; }
        return sum/8.;
      }
      void main(){
        vec2 uv=at*.5+.5;
        vec4 front=textureLod(model,uv,0.);
        vec2 p=at*size*.5;
        p*=1.-${lens}*dot(p,p)/dot(size*.5,size*.5);
        vec2 q=(p/zoom+pan)/size.y;
        vec2 c=q/${cell};
        vec2 edge=clamp(sin(c*3.14159265)/(3.14159265*fwidth(c)),-1.,1.);
        float light=(.5+.5*edge.x*edge.y)*shown*(1.-plain)*smoothstep(-1.,-.62,at.y);
        vec3 back=mix(tone,vec3(1.),light);
        vec2 m=(q-spot.xy)/spot.zw+.5;
        float inside=step(0.,m.x)*step(m.x,1.)*step(0.,m.y)*step(m.y,1.);
        vec4 when=texture2D(plan,m);
        vec2 place=vec2(m.x,1.-m.y)*sheet;
        float speck=grain(place/3.2);
        float coat=smoothstep(0.,.1,clock-when.r-speck*.16);
        vec4 trim=texture2D(detail,m);
        vec3 hue=trim.rgb/max(trim.a,.001);
        float turn=hue.g>.5||hue.b-hue.r>.045||hue.r>.5&&hue.b>.225?when.b:hue.r>.5?when.a:when.g+speck*.07;
        trim*=smoothstep(0.,.07,clock-turn);
        vec4 tag=(trim+texture2D(colour,m)*coat*(1.-trim.a))*inside;
        for(int i=0;i<${mural.trails.length};i++){
          vec4 nozzle=nozzles[i]; if(nozzle.z<=0.) continue;
          float d=distance(place,nozzle.xy)/nozzle.w;
          float fog=nozzle.z*(exp(-d*d*3.2)*.3+step(1.-.2*exp(-d*d*1.5),grain(place/3.6+clock*61.))*.55*smoothstep(1.7,.4,d));
          tag=vec4(paints[i]*fog,fog)+tag*(1.-fog);
        }
        tag*=strength*(1.-plain);
        back=back*(1.-tag.a)+tag.rgb;
        if(front.a<.999){
          float near=shade(uv,vec2(-3.,5.)*lift,4.*lift), far=shade(uv,vec2(-11.,19.)*lift,15.*lift);
          back*=1.-vec3(.86,.94,.84)*(1.-(1.-near*.34)*(1.-far*.36));
        }
        gl_FragColor=vec4(front.rgb+back*(1.-front.a),1.);
      }`,
  });
  const scene = new T.Scene(), view = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false; scene.add(quad);
  return {
    resize(width: number, height: number) {
      const buffer = renderer.getDrawingBufferSize(new T.Vector2());
      target.setSize(buffer.x, buffer.y);
      uniforms.size.value.set(width, height); uniforms.pixel.value.set(1 / width, 1 / height); uniforms.density.value = buffer.x / width;
      uniforms.spot.value.set(0, 0, width / height * .965, .975);
    },
    follow(x: number, y: number, push: number) { uniforms.pan.value.set(x, y).multiplyScalar(depth); uniforms.zoom.value = 1 + (push - 1) * depth; uniforms.lift.value = (tall ? .72 : 1) * (1 + (push - 1) * 2.4); },
    ends: mural.ends, dry: mural.dry,
    reveal(shown: number, clock: number): Spray[] {
      uniforms.shown.value = shown; uniforms.clock.value = clock >= mural.dry ? 999 : clock;
      const { size, pan, zoom, spot } = uniforms, half = Math.hypot(size.value.x, size.value.y) / 2;
      return mural.trails.map((trail, i) => {
        const next = trail.findIndex(m => m.end > clock), move = trail[next < 0 ? trail.length - 1 : next], last = trail[Math.max(0, next - 1)];
        const spraying = next >= 0 && clock >= move.start;
        const along = Math.max(0, Math.min(1, spraying ? (clock - move.start) / (move.end - move.start) : next < 0 ? 1 : next ? (clock - last.end) / (move.start - last.end) : 0));
        const [from, to] = spraying || next < 0 ? [move.from, move.to] : next ? [last.to, move.from] : [move.from, move.from];
        const reach = spraying ? along : along * along * (3 - 2 * along);
        const x = from[0] + (to[0] - from[0]) * reach, y = from[1] + (to[1] - from[1]) * reach;
        const paint: Spray["paint"] = move.layer === 1 || move.crown ? "ink" : move.layer === 2 && !move.frame ? "chalk" : "red";
        uniforms.nozzles.value[i].set(x, y, spraying ? 1 : 0, Math.min(move.radius, 90)); uniforms.paints.value[i].setStyle(cans[paint], T.LinearSRGBColorSpace);
        const px = ((spot.value.x + (x / mural.width - .5) * spot.value.z) * size.value.y - pan.value.x) * zoom.value, py = ((spot.value.y + (.5 - y / mural.height) * spot.value.w) * size.value.y - pan.value.y) * zoom.value;
        let bow = 1;
        for (let k = 0; k < 4; k++) bow = 1 / (1 - lens * ((px * bow) ** 2 + (py * bow) ** 2) / half ** 2);
        const entering = Math.max(0, 1 - clock / mural.begins + (trail[0].start - mural.begins) / mural.begins), leaving = Math.max(0, clock - trail[trail.length - 1].end) / .4;
        return { x: size.value.x / 2 + px * bow, y: size.value.y / 2 - py * bow, paint, away: Math.min(1, next < 0 ? leaving * leaving : entering * entering) };
      });
    },
    prime(model: T.Scene, camera: T.Camera) {
      renderer.setRenderTarget(target); void renderer.compileAsync(model, camera).catch(() => {}); renderer.setRenderTarget(null);
    },
    recede(amount: number) { uniforms.strength.value = 1 - amount * (1 - rest); },
    clear(amount: number) { uniforms.plain.value = amount; },
    render(model?: T.Scene, camera?: T.Camera) {
      renderer.setRenderTarget(target); renderer.clear(); if (model && camera) renderer.render(model, camera);
      renderer.setRenderTarget(null); renderer.render(scene, view);
    },
    dispose() { quad.geometry.dispose(); material.dispose(); colour.dispose(); detail.dispose(); plan.dispose(); target.dispose(); },
  };
}
