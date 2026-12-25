import * as T from 'three'

type Calm = { center: [number, number, number]; radius: [number, number, number] }

const skinned = `
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
`

const surfaceVertex = `
  uniform mat4 toRest;
  varying vec3 vN, vP, vR, vC; varying vec2 vUv;
  #ifdef BREEZE
  attribute vec2 sway; uniform vec2 breeze;
  #endif
  #include <skinning_pars_vertex>
  void main(){
    ${skinned}
    #ifdef BREEZE
    float gust=(sin(breeze.x*1.7-sway.y)+.45*sin(breeze.x*3.3-sway.y*1.9))*breeze.y*sway.x;
    transformed+=vec3(gust,-abs(gust)*.3+.35*gust*cos(sway.y*3.),gust*.6);
    #endif
    vUv=uv; vR=(toRest*vec4(position,1.)).xyz; vC=vec3(1.);
    #ifdef USE_COLOR
    vC=color.rgb;
    #endif
    vec4 mv=modelViewMatrix*vec4(transformed,1.);
    vP=mv.xyz; vN=normalMatrix*objectNormal;
    gl_Position=projectionMatrix*mv;
  }
`

const surfaceFragment = `
  uniform vec3 tint; uniform sampler2D map, painted;
  uniform vec3 calmCenter, calmRadius;
  uniform float loosen; uniform float glitchAmount, glitchPhase;
  varying vec3 vN, vP, vR, vC; varying vec2 vUv;
  vec3 toSRGB(vec3 c){ return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(vec3(.0031308),c)); }
  float hash1(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
  vec3 hash3(vec3 p){ return vec3(hash1(p),hash1(p+17.3),hash1(p+41.9)); }
  float grain(vec3 p){
    vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash1(i),hash1(i+vec3(1,0,0)),f.x),mix(hash1(i+vec3(0,1,0)),hash1(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash1(i+vec3(0,0,1)),hash1(i+vec3(1,0,1)),f.x),mix(hash1(i+vec3(0,1,1)),hash1(i+1.),f.x),f.y),f.z);
  }
  vec3 plane(vec3 p){
    vec3 i=floor(p),f=fract(p); float best=9.; vec3 id=i;
    for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) for(int z=-1;z<=1;z++){
      vec3 g=vec3(float(x),float(y),float(z));
      vec3 d=abs(g+hash3(i+g)-f);
      float q=max(d.x,max(d.y,d.z))+.45*(d.x+d.y+d.z);
      if(q<best){ best=q; id=i+g; }
    }
    return hash3(id+7.7);
  }
  void main(){
    vec3 n=normalize(vN);
    #ifdef FLAT
    n=normalize(cross(dFdx(vP),dFdy(vP)));
    #else
    if(!gl_FrontFacing) n=-n;
    #endif
    float calm=1.-smoothstep(.70,1.15,length((vR-calmCenter)/calmRadius));
    vec3 base=toSRGB(tint*vC);
    #ifdef MAPPED
    vec2 uv=vUv;
    #ifdef GLITCH_PRINT
    float band=floor(uv.y*18.);
    float jitter=(hash1(vec3(band, floor(glitchPhase*18.),2.))-.5);
    uv.x=clamp(uv.x+jitter*glitchAmount*.22,0.,1.);
    #endif
    vec4 texel=texture2D(map,uv);
    if(texel.a<.5) discard;
    #ifdef REPAINT
    base*=mix(texture2D(painted,vUv).rgb,toSRGB(texel.rgb),calm);
    #else
    base*=toSRGB(texel.rgb);
    #endif
    #endif
    vec3 toEye=normalize(-vP);
    float loose=(1.-calm)*loosen;
    vec3 slant=vec3(vR.x+vR.y*.35,vR.y,vR.z-vR.y*.3);
    vec3 big=plane(slant*vec3(17.,9.,17.));
    vec3 small=plane(slant*vec3(38.,22.,38.)+11.);
    vec3 pn=normalize(n+((big-.5)*.46+(small-.5)*.16)*loose);
    float d=dot(pn,normalize(vec3(-.55,.6,.58)));
    float lum=dot(base,vec3(.3,.59,.11));
    vec3 shade=base*vec3(.64,.38,.62)+vec3(.085,.012,.105)*(.35+lum);
    vec3 middle=base*vec3(.93,.87,.89)+vec3(.006,0.,.012);
    vec3 high=base*vec3(1.06,1.03,.97)+vec3(.055,.034,.032);
    vec3 c=mix(shade,middle,smoothstep(-.07,.085,d));
    c=mix(c,high,smoothstep(.50,.64,d));
    float turn=(1.-smoothstep(.03,.11,abs(d-.015)))*step(.5,small.y)*loose;
    c=mix(c,base*vec3(1.12,.60,.54)+vec3(.085,.006,.035),turn*.55);
    c*=1.+(big.z-.5)*.085*loose;
    c=mix(c,c*vec3(1.045,.955,1.05),step(.78,big.x)*loose);
    c=mix(c,c*vec3(1.035,1.015,.93),step(big.x,.2)*loose);
    float rim=pow(1.-max(dot(n,toEye),0.),2.2);
    c=mix(c,vec3(1.,.63,.36)*(.5+base*.6),smoothstep(.42,.62,rim+(small.z-.5)*.3)*smoothstep(.05,.2,n.x)*.55);
    c*=1.+(grain(slant*vec3(420.,60.,420.))-.5)*.065*loose;
    #ifdef MAPPED
    float stroke=grain(vec3(vR.x*.8+vR.y*.6,vR.y*.8-vR.x*.6,vR.z)*vec3(70.,520.,70.));
    c=mix(c,c*vec3(.86,.72,.9)+vec3(.045,.004,.055),step(.66,small.x)*loose*.62);
    c=mix(c,c*vec3(1.08,1.02,.9)+vec3(.075,.04,.018),step(small.x,.3)*loose*.62);
    c*=1.+(smoothstep(.25,.75,stroke)-.5)*.11*loose;
    #endif
    #ifdef GLITCH_PRINT
    c=mix(c,vec3(c.g,c.b,c.r),glitchAmount*.22*step(.44,fract(vUv.y*18.)));
    #endif
    gl_FragColor=vec4(c+(grain(vR*900.)-.5)*.03,1.);
  }
`

function repaint(renderer: T.WebGLRenderer, map: T.Texture) {
  const size = 1024
  const target = new T.WebGLRenderTarget(size, size, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  target.texture.anisotropy = 8
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { map: { value: map } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `
      uniform sampler2D map; varying vec2 vUv;
      vec3 toSRGB(vec3 c){ return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(vec3(.0031308),c)); }
      void main(){
        vec3 sum[4]; vec3 squares[4]; float count[4];
        for(int q=0;q<4;q++){ sum[q]=vec3(0.); squares[q]=vec3(0.); count[q]=0.; }
        for(int x=-6;x<=6;x++) for(int y=-6;y<=6;y++){
          vec3 c=toSRGB(textureLod(map,vUv+vec2(float(x),float(y))/${size}.,1.).rgb);
          if(max(c.r,max(c.g,c.b))<.06) continue;
          for(int q=0;q<4;q++){
            bool right=q==1||q==3, up=q>1;
            if((right?x>=0:x<=0)&&(up?y>=0:y<=0)){ sum[q]+=c; squares[q]+=c*c; count[q]+=1.; }
          }
        }
        vec3 best=toSRGB(textureLod(map,vUv,1.).rgb); float least=1e3;
        for(int q=0;q<4;q++){
          if(count[q]<8.) continue;
          vec3 mean=sum[q]/count[q];
          float spread=dot(abs(squares[q]/count[q]-mean*mean),vec3(1.));
          if(spread<least){ least=spread; best=mean; }
        }
        gl_FragColor=vec4(best,1.);
      }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  const before = renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  renderer.render(new T.Scene().add(quad), new T.Camera())
  renderer.setRenderTarget(before)
  target.texture.addEventListener('dispose', () => target.dispose())
  quad.geometry.dispose()
  material.dispose()
  return target.texture
}

export function applyPainterly(renderer: T.WebGLRenderer, root: T.Object3D, { calm, loosen = 1 }: { calm?: Calm; loosen?: number } = {}) {
  root.updateWorldMatrix(true, true)
  const toRoot = root.matrixWorld.clone().invert()
  const meshes: T.Mesh[] = []
  root.traverse((object) => { if (object instanceof T.Mesh) meshes.push(object) })
  const bounds = new T.Box3()
  for (const mesh of meshes) {
    mesh.geometry.computeBoundingBox()
    bounds.union(mesh.geometry.boundingBox!.clone().applyMatrix4(toRoot.clone().multiply(mesh.matrixWorld)))
  }
  const extent = bounds.getSize(new T.Vector3())
  const unit = 1 / Math.max(extent.x, extent.y, extent.z)
  const repainted = new Map<T.Texture, T.Texture>()
  for (const mesh of meshes) {
    const toRest = new T.Matrix4().makeScale(unit, unit, unit).multiply(toRoot).multiply(mesh.matrixWorld)
    const restyle = (source: T.MeshStandardMaterial) => {
      if (source.map && source.userData.repaint && !repainted.has(source.map)) repainted.set(source.map, repaint(renderer, source.map))
      const face = source.userData.calm as { at: [number, number, number]; radius: [number, number, number] } | undefined
      return new T.ShaderMaterial({
        side: source.side,
        vertexColors: source.vertexColors,
        defines: { ...(source.map && { MAPPED: 1 }), ...(source.userData.repaint && { REPAINT: 1 }), ...(source.flatShading && { FLAT: 1 }), ...(source.userData.glitchPrint && { GLITCH_PRINT: 1 }), ...(source.userData.breeze && { BREEZE: 1 }) },
        uniforms: {
          toRest: { value: toRest },
          tint: { value: source.color ?? new T.Color(1, 1, 1) },
          map: { value: source.map },
          painted: { value: source.map ? repainted.get(source.map) : null },
          glitchAmount: { value: 0 }, glitchPhase: { value: 0 }, breeze: { value: new T.Vector2() },
          loosen: { value: source.userData.loosen ?? loosen },
          calmCenter: { value: face ? new T.Vector3(...face.at).applyMatrix4(toRest) : new T.Vector3(...(calm?.center ?? [0, 1e4, 0])) },
          calmRadius: { value: new T.Vector3(...(face?.radius ?? [1, 1, 1])).multiplyScalar(face ? unit : 1).max(new T.Vector3(1e-4, 1e-4, 1e-4)) },
        },
        vertexShader: surfaceVertex,
        fragmentShader: surfaceFragment,
      })
    }
    const source = mesh.material as T.MeshStandardMaterial | T.MeshStandardMaterial[]
    mesh.material = Array.isArray(source) ? source.map(restyle) : restyle(source)
    if (mesh instanceof T.SkinnedMesh) mesh.frustumCulled = false
  }
}

export function painterlyBackdrop(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const paint = canvas.getContext('2d')!
  paint.fillStyle = '#d4d8d7'
  paint.fillRect(0, 0, width, height)
  paint.fillStyle = '#dfcfc0'
  paint.beginPath()
  paint.roundRect(width * 0.04, height * 0.11, width * 0.92, height * 0.74, Math.min(width, height) * 0.07)
  paint.fill()
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function painterlyFloorStroke(subjectHeight: number) {
  const points = [[0.16, 0.2], [-0.12, 0.3], [-0.5, 0.2], [-1.05, 0.34], [-1.0, 0.12], [-1.3, -0.02], [-0.62, -0.1], [-0.1, -0.24], [0.18, -0.14]]
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y).multiplyScalar(subjectHeight / 1.72)))
  const stroke = new T.Mesh(new T.ShapeGeometry(shape), new T.MeshBasicMaterial({ color: 0xe3b578, toneMapped: false }))
  stroke.rotation.x = -Math.PI / 2
  return stroke
}
