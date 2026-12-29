import * as T from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'

const P = Math.PI, TAU = 2 * P
const { sin, cos } = Math
const ink = 0x202c38, steel = 0x607079, rust = 0x946043, ivory = 0xe6d6ad
type Tick = (t: number) => void
function canvas(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = size
  draw(tile.getContext('2d')!)
  const tex = new T.CanvasTexture(tile)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Architectural motifs use one batch per geometry, shader and moving parent.
class Batch {
  private bins = new Map<T.Object3D, Map<string, {geometry:T.BufferGeometry, mat:T.Material, transforms:T.Matrix4[], colors:number[]}>>()
  private solid = new T.MeshStandardMaterial({roughness: .65,metalness:.29})
  private lit = new T.MeshBasicMaterial({toneMapped:false})
  private object = new T.Object3D()
  readonly cube = new T.BoxGeometry()
  readonly orb = new T.IcosahedronGeometry(1,1)
  readonly gem = new T.OctahedronGeometry()
  readonly rod = new T.CylinderGeometry(1,1,1,12)
  readonly tooth = new T.ConeGeometry(1,1,5)
  readonly ring = new T.TorusGeometry(1,.026,6,56)
  readonly filament = new T.TorusGeometry(1,.0055,4,80)
  constructor(readonly root:T.Object3D) {}
  stamp(geometry:T.BufferGeometry, color:number, x:number,y:number,z:number, w:number,h:number,d:number, rx=0,ry=0,rz=0, light=false, parent=this.root) {
    const obj=this.object
    obj.position.set(x,y,z)
    obj.rotation.set(rx,ry,rz)
    obj.scale.set(w,h,d)
    obj.updateMatrix()
    this.record(parent,geometry,light,color)
  }
  private record(parent:T.Object3D, geometry:T.BufferGeometry, light:boolean, color:number) {
    const mat=light?this.lit:this.solid, key=geometry.uuid+mat.uuid
    if(!this.bins.has(parent)) this.bins.set(parent,new Map())
    const bins=this.bins.get(parent)!
    if(!bins.has(key)) bins.set(key,{geometry,mat,transforms:[],colors:[]})
    const bin=bins.get(key)!
    bin.transforms.push(this.object.matrix.clone())
    bin.colors.push(color)
  }
  beam(a:number[],b:number[],thick:number,c:number,lit=false,parent=this.root) {
    const u=new T.Vector3(...a),v=new T.Vector3(...b)
    const obj=this.object
    obj.position.lerpVectors(u,v,.5)
    obj.scale.set(thick,u.distanceTo(v),thick)
    obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize())
    obj.updateMatrix()
    this.record(parent,this.cube,lit,c)
  }
  flush() {
    this.bins.forEach((bins,parent)=>bins.forEach(({geometry,mat,transforms,colors})=>{
      const mesh=new T.InstancedMesh(geometry,mat,transforms.length)
      transforms.forEach((m,i)=>{
        mesh.setMatrixAt(i,m)
        mesh.setColorAt(i,new T.Color(colors[i]))
      })
      parent.add(mesh)
    }))
    this.bins.clear()
  }
}

function decks(s:T.Scene, b:Batch, n:number, col:number, warm:number, random:()=>number, high:boolean) {
  const shiny=n===9 || n===11 || n===14
  const patina=new T.Color(col).lerp(new T.Color(shiny?0x718393:0x36434c),.87)
  const map=canvas(512,c=>{
    c.fillStyle='#242634'
    c.fillRect(0,0,512,512)
    c.fillStyle='#9c9b9e'
    c.fillRect(5,5,502,502)
    c.fillStyle='#d5d3cf'
    c.fillRect(9,9,494,494)
    c.fillStyle='#f0ece9'
    c.fillRect(8,8,2,490)
    c.fillRect(8,8,490,2)
    for(const x of [25,487]) for(const y of [25,487]){
      for (const [radius,shade] of [[9,'#eeeeef'],[7,'#333339'],[4,'#aaa9a1']] as const){
        c.fillStyle=shade
        c.beginPath(); c.arc(x,y,radius,0,TAU); c.fill()
      }
    }
    for(let i=0;i<11;i++){
      c.fillStyle='#77777c'
      c.fillRect(182+i*14,466,8,22)
      c.fillStyle='#47484f'
      c.fillRect(182+i*14,466,5,18)
    }
    for(let i=0;i<1600;i++){
      const x=random()*512, y=random()*512
      c.fillStyle=i%2?'rgba(130,100,80,.12)':'rgba(250,248,241,.27)'
      c.fillRect(x,y,random()*7,random()*2)
      if(i<380) c.fillRect(x,10+random()**3*40,random()*12,random()*4)
    }
    c.strokeStyle='rgba(16,23,29,.28)';c.lineWidth=2
    c.strokeRect(46,45,420,420)
    c.fillStyle='rgba(42,40,43,.56)'
    c.font='18px monospace';c.fillText('S'+String(n).padStart(2,'0')+' / '+String(37*n),62,74)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(n%2?9:6,10)
  const floor=new T.Mesh(new T.PlaneGeometry(18.6,20.6),new T.MeshStandardMaterial({
    color:patina, map, bumpMap:map,bumpScale:.035,roughness:shiny ? .35:.69,metalness:shiny ? .46:.23,
    emissive:patina,emissiveIntensity:.12,emissiveMap:map
  }))
  floor.rotation.x=-P/2
  s.add(floor)
  // Worn floor stencil masks and broken paint sit just above the actual deck.
  const mark=canvas(512,c=>{
    c.fillStyle='#f3e7cf'
    c.font='900 260px sans-serif';c.textAlign='center'
    c.fillText(String(n).padStart(2,'0'),256,337)
    c.fillRect(80,98,352,12)
    c.fillRect(80,376,352,12)
    for(let i=0;i<25;i++) c.fillRect(85+i*14,404,3+random()*6,22)
    c.globalCompositeOperation='destination-out'
    for(let i=0;i<840;i++) c.fillRect(random()*512,random()*512,random()*20,random()*4)
  })
  const decal=new T.Mesh(new T.PlaneGeometry(3.2,3.2),new T.MeshBasicMaterial({map:mark,transparent:true,opacity:.35,depthWrite:false}))
  decal.rotation.x=-P/2;decal.position.set(0,.009,3.8);s.add(decal)
  const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0,on=false)=>
    b.stamp(b.cube,c,x,y,z,w,h,d,rx,ry,rz,on)
  for(const sign of [-1,1]){
    for (let i=0;i<10;i++){
      const z=2*i-9
      box(ink,sign*9.22,.19,z,.36,.38,1.975)
      box(i%3===0?warm:col,sign*9.04,.21,z,.025,.054,1.48,0,0,0,true)
      box(ink,sign*8.46,.004,z,.2,.008,1.97)
      box(col,sign*8.46,.011,z,.05,.009,i%2 ? .46:1.75,0,0,0,true)
      if(n===11) continue
      box(steel,sign*9.23,.56,z+1,.085,1.08,.085)
      box(ink,sign*9.23,.97,z,.12,.08,2)
      box(steel,sign*9.23,.74,z,.04,.04,2)
    }
    for (let i=0;i<9;i++){
      const x=2*i-8
      box(ink,x,.18,sign*10.19,1.96,.36,.35)
      box(col,x,.356,sign*10.11,1.4,.02,.08,0,0,0,true)
    }
    for(let i=0;i<37;i++){
      const z=i*.52-9.5
      box(i%5===0?warm:ink,sign*8.13,.01,z,.3,.012,.16,0,sign*.55,0,i%5===0)
    }
    if([1,3,7,10,13].includes(n)){
      box(ink,sign*1.78,.01,0,.25,.02,20)
      for(let i=-9;i<=9;i++) box(i%3===0?col:steel,sign*1.78,.024,i,.09,.014,.85,0,0,0,i%3===0)
    }
  }
  if(n===9 && high){
    const glass=new Reflector(new T.PlaneGeometry(11,10),{textureWidth:256,textureHeight:256,color:0x444951,clipBias:.002,multisample:0})
    glass.rotation.x=-P/2;glass.position.set(0,.014,-3);s.add(glass)
    for(const side of [-1,1]) box(col,side*5.53,.022,-3,.03,.01,10,0,0,0,true)
  }
}

function cosmos(s:T.Scene, n:number, col:number, warm:number, random:()=>number, high:boolean, ticks:Tick[]) {
  // Vertex-coloured hemisphere keeps the horizon readable with no postprocessing.
  const sphere=new T.SphereGeometry(77,96,44)
  const pos=sphere.attributes.position, rgb:number[]=[]
  const color=new T.Color(col), sun=new T.Color(warm)
  const night=new T.Color(n===4?0x0b0510:0x020415)
  const haze=color.clone().multiplyScalar(n===11 ? .09:.18)
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i)/77,y=pos.getY(i)/77,z=pos.getZ(i)/77
    const stripe=y+.27*x-.17*z+.028*sin(14*z+n)+.02*sin(26*x)
    const gas=(.54+.19*cos(18*x+z*13)+.18*sin(50*y+25*z)) * Math.exp(-16*stripe*stripe)
    const horizon=Math.exp(-18*(y+.04)**2)
    const tint=night.clone().lerp(haze,horizon*.85)
    tint.add(sun.clone().multiplyScalar(gas*.045)).add(color.clone().multiplyScalar(gas**2*.066))
    rgb.push(tint.r,tint.g,tint.b)
  }
  sphere.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  s.add(new T.Mesh(sphere,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,depthWrite:false,fog:false,toneMapped:false})))

  const stars:number[]=[], starColors:number[]=[]
  for(let i=0;i<(high?2500:1350);i++){
    const a=TAU*random(), y=random()*1.85-.85, radius=Math.sqrt(1-y*y)
    stars.push(66*radius*sin(a),66*y,66*radius*cos(a))
    const star=new T.Color(0xffffff).lerp(i%2?color:sun,random()*.66).multiplyScalar(.12+random()**3)
    starColors.push(star.r,star.g,star.b)
  }
  const field=new T.BufferGeometry()
  field.setAttribute('position',new T.Float32BufferAttribute(stars,3))
  field.setAttribute('color',new T.Float32BufferAttribute(starColors,3))
  s.add(new T.Points(field,new T.PointsMaterial({vertexColors:true,fog:false,sizeAttenuation:false,size:high?1.7:1.35,
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})))

  const offset=[-14,15,-9,0,16,-14,-13,15,0,-12,0,-18,18,0][n-1]
  const height=[10,13,12,11,9,10,7,10,13,15,14,9,12,15][n-1]
  const radius=[12.3,9.5,15,11,9,12,12,13,10,13,7,10,16,14][n-1]
  const planet=new T.Group()
  planet.position.set(offset,height,-43)
  s.add(planet)
  const dark=n===4 || n===11
  const atmosphere=new T.ShaderMaterial({
    uniforms:{
      tone:{value:n%2?color:sun}, dusk:{value:n%2?sun:color},seed:{value:n*.914},
      tilt:{value:Math.cos(n*.74)*.72}, eclipse:{value:dark ? .055:1}
    },
    vertexShader:`
    varying vec3 vPoint;
    varying vec3 vN;
    varying vec3 vEye;
    void main() {
      vPoint=position;
      vN=normalMatrix*normal;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      vEye=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`
    varying vec3 vPoint;
    varying vec3 vN;
    varying vec3 vEye;
    uniform vec3 tone;
    uniform vec3 dusk;
    uniform float tilt;
    uniform float seed;
    uniform float eclipse;
    void main(){
      vec3 p=normalize(vPoint);
      vec3 n=normalize(vN);
      float facing=max(0.,dot(n,normalize(vEye)));
      float v=p.y+tilt*p.x+.035*sin(6.*p.x+p.z*5.+seed)+.014*cos(p.y*18.-p.x*13.+seed);
      float cloud=.67+.14*sin(16.*v+seed)+.094*sin(v*61.)+.06*cos(v*156.+4.*p.z)+.03*cos(295.*v);
      float sun=smoothstep(-.26,.62,dot(p,normalize(vec3(.64*cos(seed),.7,-.36))));
      vec3 land=mix(tone,dusk,.12+.25*sin(8.*v+seed));
      vec3 rgb=vec3(.004,.006,.014)+land*(.019+.81*sun)*cloud*eclipse;
      rgb+=pow(1.-facing,3.)*mix(dusk,vec3(1.),.24)*(.46+.8*sun);
      rgb+=pow(1.-facing,11.)*vec3(.8);
      gl_FragColor=vec4(rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  const body=new T.Mesh(new T.SphereGeometry(radius,64,44),atmosphere)
  planet.add(body)
  ticks.push(t=>{body.rotation.y=.008*t})
  if([1,3,7,8,12,14].includes(n)){
    const rings=new T.Group()
    rings.rotation.order='ZXY';rings.rotation.set(1.34+.1*cos(n),0,.38*sin(2*n))
    planet.add(rings)
    for(const [inner,outer,alpha] of [[1.14,1.22,.19],[1.24,1.55,.29],[1.57,1.58,.85],[1.66,1.7,.32],[1.74,1.75,.63]]){
      const orbit=new T.Mesh(new T.RingGeometry(radius*inner,radius*outer,96),
        new T.MeshBasicMaterial({color:n%2?warm:col,opacity:alpha,transparent:true,side:T.DoubleSide,
          blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}))
      rings.add(orbit)
    }
  }

  const glow=canvas(128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(255,255,255,.92)')
    g.addColorStop(.24,'rgba(255,255,255,.42)')
    g.addColorStop(.61,'rgba(255,255,255,.1)')
    g.addColorStop(1,'rgba(255,255,255,0)')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
  const halo=new T.Sprite(new T.SpriteMaterial({map:glow,transparent:true,color:dark?warm:col,
    opacity:dark ? .78:.4,fog:false,depthWrite:false,blending:T.AdditiveBlending}))
  halo.scale.setScalar(radius*4.2);halo.position.z=-radius*.35;planet.add(halo)

  // Slow motes at the periphery, separated from prominent interactive objects.
  const dust:number[]=[]
  for(let i=0;i<(high?390:170);i++) {
    dust.push((random()-.5)*23,random()*10-1,(random()-.5)*25)
  }
  const dots=new T.BufferGeometry()
  dots.setAttribute('position',new T.Float32BufferAttribute(dust,3))
  const motes=new T.Points(dots,new T.PointsMaterial({color:n%3?warm:col,opacity:.59,size:.034,transparent:true,
    depthWrite:false,blending:T.AdditiveBlending}))
  s.add(motes)
  ticks.push(t=>{
    motes.rotation.y=.015*t
    motes.position.y=.6*sin(.42*t)
    motes.material.opacity=.52+.12*cos(t*.62)
  })
  return glow
}

function luminaires(s:T.Scene, b:Batch, n:number, col:number, warm:number, glow:T.Texture) {
  // Truncated translucent shafts fade from the emitter along their length.
  const beam=new T.CylinderGeometry(.28,2.4,8.5,18,1,true)
  const p=beam.getAttribute('position'), colors:number[]=[]
  for(let i=0;i<p.count;i++){
    const c=p.getY(i)>0 ? .12:.001
    colors.push(c,c,c)
  }
  beam.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const light=n%2?warm:col
  const shaft=new T.MeshBasicMaterial({color:light,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const flare=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,color:light,opacity:.67,blending:T.AdditiveBlending})
  const pool=new T.MeshBasicMaterial({map:glow,transparent:true,color:light,opacity:.38,blending:T.AdditiveBlending,depthWrite:false})
  const plane=new T.PlaneGeometry(5.5,5.5)
  for(const sign of [-1,1]) for(const z of [-8,4]){
    const x=sign*7.8
    b.stamp(b.rod,ink,x,8.27,z,.52,.7,.52)
    b.stamp(b.rod,light,x,7.89,z,.39,.09,.39,0,0,0,true)
    b.beam([x,8.45,z],[sign*9.9,8.45,z],.18,steel)
    const lightCone=new T.Mesh(beam,shaft)
    lightCone.position.set(x,3.7,z)
    const emitter=new T.Sprite(flare)
    emitter.position.set(x,7.8,z);emitter.scale.setScalar(2.6)
    const spot=new T.Mesh(plane,pool)
    spot.rotation.x=-P/2;spot.position.set(x,.034,z)
    s.add(lightCone,emitter,spot)
  }
}

export function scenery(scene:T.Scene, chapter:number, color:number, warm:number, high:boolean):Tick {
  const b=new Batch(scene), updates:Tick[]=[]
  let seed=chapter*137+86
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  decks(scene,b,chapter,color,warm,rnd,high)
  const stageSeed=seed
  const glow=cosmos(scene,chapter,color,warm,rnd,high,updates)
  // Vary the particle budget independently of the stage layout.
  seed=stageSeed
  if([1,4,5,6,9,10,13].includes(chapter)) luminaires(scene,b,chapter,color,warm,glow)

  const box=(c:number,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0,on=false,p:T.Object3D=scene)=>
    b.stamp(b.cube,c,x,y,z,w,h,d,rx,ry,rz,on,p)
  const ball=(c:number,x:number,y:number,z:number,size:number,on=false,p:T.Object3D=scene)=>
    b.stamp(b.orb,c,x,y,z,size,size,size,0,0,0,on,p)
  const loop=(c:number,x:number,y:number,z:number,r:number,rx=0,ry=0,rz=0,on=true,p:T.Object3D=scene,thin=false)=>
    b.stamp(thin?b.filament:b.ring,c,x,y,z,r,r,r,rx,ry,rz,on,p)
  const group=(x:number,y:number,z:number)=>{
    const g=new T.Group()
    g.position.set(x,y,z);scene.add(g)
    return g
  }
  const cable=(a:number[],end:number[],sag:number,width=.06,c=ink,on=false)=>{
    let last=a
    for(let i=1;i<=16;i++) {
      const t=i/16
      const next=a.map((v,k)=>(end[k]-v)*t+v-(k===1?sag*4*t*(1-t):0))
      b.beam(last,next,width,c,on)
      last=next
    }
  }
  const rib=(z:number,span:number,h:number,c:number)=>{
    for(const side of [-1,1]){
      const x=side*span
      box(ink,x,h*.4-1,z,.87,h*.97+2,1.3)
      box(steel,x-side*.44,h*.4-1,z,.09,h*.93,1.18)
      box(c,x-side*.52,h*.39,z,.065,h*.72,.13,0,0,0,true)
      b.beam([x,h*.78,z],[x*.65,h,z],.82,steel)
      b.beam([x,h*.78,z+.51],[x*.65,h,z+.51],.11,c,true)
      box(ink,x*.65,h,z,.56,1.07,1.51)
      for(let j=0;j<4;j++) box(rust,x,1.5+j*.28,z,1.05,.15,1.42)
    }
    box(ink,0,h,z,span*1.3,.77,1.1)
    box(c,0,h-.4,z,span*.7,.058,.15,0,0,0,true)
  }
  const tower=(x:number,y:number,z:number,w:number,c:number)=>{
    box(ink,x,y*.5-5,z,w,y+10,w)
    box(steel,x,y-.25,z,w*1.14,.42,w*1.1)
    box(ink,x,y+.55,z,w*.65,1.24,w*.65)
    const m=Math.max(3,Math.floor(y*.9))
    for(let k=0;k<m;k++){
      const amber=k%3===0
      box(amber?warm:c,x,y-1.42-k,z+w*.502,w*(k%2 ? .64:.84),amber ? .12:.04,.03,0,0,0,true)
    }
    b.beam([x,y,z],[x,y+3,z],.1,steel)
    ball(c,x,y+3,z,.109,true)
  }
  const wheel=(x:number,y:number,z:number,r:number,c:number,speed:number)=>{
    const g=group(x,y,z)
    loop(ink,0,0,0,r,0,0,0,false,g)
    loop(c,0,0,.063,r*.95,0,0,0,true,g,true)
    loop(steel,0,0,0,r*1.06,0,0,0,false,g)
    for(let i=0;i<32;i++){
      const a=i/32*TAU
      box(i%2?steel:ink,cos(a)*r,sin(a)*r,0,r*.092,r*.149,r*.16,0,0,a,false,g)
      box(i%4?c:warm,cos(a)*r,sin(a)*r,r*.085,r*.036,r*(i%4 ? .04:.13),.04,0,0,a,true,g)
    }
    updates.push(t=>{g.rotation.z=t*speed})
    return g
  }

  switch(chapter){
    case 1: { // Terminal in orbit, exposed dock and habitation wheel
      for(const z of [-10.45,-4,4,10.45]) rib(z,9.96,9.68,color)
      for(const d of [-1,1]){
        for(let i=0;i<7;i++){
          const z=-9+3*i
          box(ink,d*10.4,1.04,z,1.7,2.1,2.93)
          box(steel,d*9.55,1.13,z,.16,1.39,2.57)
          for(let j=0;j<6;j++) box(ink,d*9.45,1.56-.17*j,z,.05,.083,1.83)
          box(i%2?warm:color,d*9.45,1.96,z,.045,.089,2,0,0,0,true)
          box(ink,d*10.4,7.15,z,2.13,1.3,2.89)
        }
        for(const z of [-10,-4,4]){
          cable([d*8.4,8,z],[d*8.4,8,z+6],1.2,.085)
          cable([d*8.22,8,z],[d*8.22,8,z+6],.79,.04,rust)
        }
        for(const i of [0,1,2]) {
          const x=d*(7.95+.34*i)
          b.beam([x,8.85,-10],[x,8.85,10],.24,i===1?rust:ink)
        }
        for(let i=0;i<4;i++) tower(d*(8+i*3.1),rnd()*5-1,-14-i*2.7,1.7,color)
      }
      const dock=wheel(8.7,6.1,-21.5,6.3,warm,.075)
      dock.rotation.y=-.63
      for(let i=0;i<3;i++){
        const a=i*TAU/3
        b.beam([0,0,0],[6.3*cos(a),6.3*sin(a),0],.28,steel,false,dock)
      }
      b.stamp(b.rod,steel,0,0,0,1.08,4.14,1.08,P/2,0,0,false,dock)
      ball(color,0,0,2.05,.6,true,dock)
      break
    }
    case 2: { // Polyhedral foundry, surveying arms and articulated forms
      for(const d of [-1,1]){
        for(let i=0;i<5;i++){
          const z=-9+i*4.5, x=d*(11.7+rnd())
          b.stamp(b.rod,steel,x,-2,z,1.75,5,1.75)
          loop(i%2?warm:color,x,.55,z,1.63,P/2)
          const arm=group(x,3.8,z)
          const r=.8+rnd()*.46
          b.stamp([b.gem,b.orb,b.cube][i%3],i%2?ivory:rust,0,0,0,r,r,r,.51,.5,0,false,arm)
          loop(color,0,0,0,1.69,0,P/2,0,true,arm)
          loop(warm,0,0,0,1.97,.45,.6,0,true,arm,true)
          updates.push(t=>{arm.rotation.y=t*.27+i;arm.position.y=3.63+.58*sin(.64*t+i)})
        }
      }
      // A doorway without walls, still attached to its copper leads.
      const threshold=group(6,1.3,-13.6)
      threshold.rotation.y=-.32
      box(steel,0,-.17,0,4,.34,2,0,0,0,false,threshold)
      for(const d of [-1,1]){
        box(rust,d*1.41,2.52,0,.37,5.04,.63,0,0,0,false,threshold)
        box(warm,d*1.41,2.52,.33,.13,4.78,.036,0,0,0,true,threshold)
      }
      box(ivory,0,5.1,0,3.14,.42,.55,0,0,0,false,threshold)
      box(steel,-2.14,2.38,1.11,2.48,4.76,.19,0,1.05,0,false,threshold)
      ball(warm,-2.52,2.17,2.11,.135,true,threshold)
      cable([6,1.22,-13.6],[11.52,.61,-9],1.29,.115,rust)
      cable([6,1.22,-13.6],[-6.64,4.7,-16],3.05,.057,warm,true)
      const puzzle=group(-6.64,6.43,-16)
      const lozenges:T.Group[]=[]
      for(let k=0;k<3;k++){
        const layer=new T.Group()
        layer.position.y=(k-1)*2.1
        puzzle.add(layer);lozenges.push(layer)
        for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++){
          box((k+i+j)%2?ivory:steel,2.1*i,0,2.1*j,1.88,1.88,1.88,0,0,0,false,layer)
          box(color,2.1*i,0,2.1*j,1.98,.2,1.98,0,0,0,true,layer)
        }
      }
      updates.push(t=>{
        puzzle.rotation.set(.38,t*.1,.33)
        lozenges.forEach((g,i)=>{g.rotation.y=.72*sin(t*.4+i)})
      })
      for(let i=0;i<32;i++){
        const x=(rnd()-.5)*53,y=1+rnd()*14,z=-20-rnd()*12
        const r=.12+rnd()*.48
        b.stamp(i%2?b.gem:b.cube,i%3?color:warm,x,y,z,r,r,r,rnd(),rnd(),rnd(),true)
      }
      break
    }
    case 3: { // Multiple rail lines with traffic on independent trajectories
      const routes=[[-10,1.9,-12,1,2.8],[5,4.4,-20,-1,3.1],[-12,8.3,-25,-1,3.9]]
      routes.forEach(([x,y,z,d,H],i)=>{
        const curve=(u:number)=>[x+u*42,y+H*sin(3*u+i),z+d*6*sin(u*3.56)]
        const shift=(point:number[],h:number)=>[point[0],point[1]+h,point[2]]
        for(let k=-15;k<24;k++){
          const a=curve(k/24),p=curve((k+1)/24)
          // Frontmost track curves away before approaching the deck.
          if(Math.max(a[2],p[2])>-11.5){a[2]=Math.min(-11.5,a[2]);p[2]=Math.min(-11.5,p[2])}
          b.beam(a,p,.61,steel)
          b.beam(shift(a,.32),shift(p,.32),.14,i%2?warm:color,true)
          if(k%4===0) {
            b.beam(a,shift(a,-15),.41,ink)
            ball(color,a[0],a[1],a[2],.37,true)
          }
        }
        const train=group(0,0,0)
        for(let j=0;j<4;j++){
          box(ink,j*1.65,0,0,1.6,.94,.99,0,0,0,false,train)
          box(warm,j*1.65,.12,.499,1.41,.2,.04,0,0,0,true,train)
        }
        updates.push(t=>{
          const u=((t*(.045+i*.009)+i*.35)%1)*1.5-.56
          const a=curve(u)
          train.position.set(a[0],a[1]+.83,Math.min(-11.5,a[2]))
          train.rotation.z=Math.atan(H*3*cos(3*u+i)/42)
        })
      })
      for(const d of [-1,1]) for(let i=-2;i<=2;i++){
        const x=d*10.5,z=i*4.6
        b.beam([x,0,z],[x*1.6,10,z+4],.52,ink)
        b.beam([x,0,z+.42],[x*1.6,10,z+4.42],.09,color,true)
      }
      break
    }
    case 4: { // Acoustic baffles and the suspended black sun
      for(const d of [-1,1]) {
        for(let i=0;i<17;i++){
          const z=i*1.3-10.4,h=9+2.6*cos(i*.8)
          box(ink,d*11.74,h/2,z,3.82,h,1.2,0,0,d*.055)
          for(let j=0;j<7;j++){
            b.stamp(b.tooth,j%2?steel:rust,d*10.19,j*1.42,z,.64,1.46,.64,0,0,d*P/2)
          }
          box(color,d*9.74,h-.24,z,.12,.22,.93,0,0,0,true)
        }
        for(let i=0;i<9;i++){
          const x=d*(3.74+i*1.3), h=2+i*.86
          b.stamp(b.tooth,ink,x,h*.5-1,-12,1.2,h+6,1.2,0,0,d*.19)
          b.beam([x,0,-11.45],[x-d*.32,h*.8,-11.55],.073,warm,true)
        }
      }
      for(let i=0;i<4;i++){
        const z=8-i*6
        cable([-10,9,z],[10,9,z-.5],1.6+i*.39,.115)
        for(let j=0;j<11;j++) {
          const t=j/10
          b.stamp(b.tooth,ink,20*t-10,9-4*t*(1-t)*(1.6+i*.39),z-t*.5,.34,1.2,.34,P)
        }
      }
      // One seat in a theatre of empty boxes.
      const seat=group(-6.15,1,-11.83)
      seat.rotation.y=.27
      box(ink,0,-.37,0,3.72,.74,2.71,0,0,0,false,seat)
      box(color,0,-.12,1.36,3.44,.05,.024,0,0,0,true,seat)
      for(const x of [-.61,.61]){
        for(const z of [-.51,.51])box(steel,x,.52,z,.135,1.04,.135,0,0,0,false,seat)
        box(steel,x,1.4,0,.14,.56,1.38,0,0,0,false,seat)
      }
      box(rust,0,1.09,0,1.54,.34,1.34,0,0,0,false,seat)
      box(rust,0,1.85,-.63,1.56,1.69,.34,-.14,0,0,false,seat)
      box(warm,0,2.54,-.54,1.52,.04,.05,-.14,0,0,true,seat)
      const iris=wheel(0,7.4,-16,4.45,color,-.085)
      for(let i=0;i<36;i++){
        const a=i*TAU/36
        b.stamp(b.tooth,steel,4.5*cos(a),4.5*sin(a),0,.38,i%3 ? .84:2.61,.38,0,0,a+P/2,false,iris)
      }
      break
    }
    case 5: { // Open book stacks, floating leaves, broken library vault
      for(const d of [-1,1]) {
        for(let i=0;i<6;i++){
          const z=i*3.5-9,h=i%2?6:9
          box(ink,d*11.08,h*.53,z,1.91,h*1.14,3.45)
          for(let j=0;j<h;j++){
            box(rust,d*10.11,j+.35,z,.88,.12,3.49)
            for(let k=0;k<12;k++) {
              const c=[ivory,steel,rust,ink,color][Math.floor(rnd()*5)]
              box(c,d*10.16,j+.75,z+1.5-.271*k,.63,.59+rnd()*.25,.22,rnd()*.12,0,0,c===color)
            }
          }
        }
        for(let i=0;i<7;i++){
          const a=i*.211
          box(i%2?ivory:rust,d*10*cos(a),1.2+10*sin(a),-13.6,2.22,1.86,3,0,0,d*a)
          box(warm,d*8.7*cos(a),1.2+8.7*sin(a),-12.5,.17,1.56,.19,0,0,d*a,true)
        }
        for(let i=0;i<4;i++) tower(d*(4.4+i*3.2),rnd()*8,-23+rnd()*4,3.05,warm)
      }
      const leaves=group(0,6.52,-12.56)
      for(let i=0;i<68;i++){
        const x=(rnd()-.5)*29
        box(i%5?ivory:color,x,(rnd()-.5)*3+sin(x*.48),rnd()*4.1-2,.66,.91,.022,rnd()*2,rnd()*3,rnd()*3,i%5===0,leaves)
      }
      updates.push(t=>{leaves.position.y=6.52+.42*sin(t);leaves.rotation.z=.09*cos(.48*t)})
      break
    }
    case 6: { // A square for voices, with suspended horns and distant tenements
      for(const d of [-1,1]){
        for(let i=0;i<6;i++) tower(d*(4.7+i*3.1),3+rnd()*11,-19-rnd()*8,2.7,warm)
        for(let i=0;i<4;i++){
          const x=d*10.34,z=8-i*6
          b.stamp(b.rod,steel,x,4,z,.18,12,.18)
          box(ink,x,6.52,z,.76,1.9,.8)
          box(color,x,5.45,z,.8,.14,.83,0,0,0,true)
          if(i>0) cable([x,8.52,z],[x,8.52,z+6],1.53,.042)
        }
        const podium=d*6.66
        box(ink,podium,3.8,-12.84,3.4,8.3,1.86)
        for(let i=0;i<3;i++){
          const y=1+i*2.7
          b.stamp(b.rod,steel,podium,y,-11.83,1.23,.29,1.23,P/2)
          b.stamp(b.rod,ink,podium,y,-11.57,1.085,.28,1.085,P/2)
          loop(i===1?color:warm,podium,y,-11.41,1.05)
          ball(steel,podium,y,-11.49,.62)
          loop(color,podium,y,-11.1,.53)
        }
        for(const z of [-8,4]){
          const bell=new T.CylinderGeometry(1.37,.33,1.72,12,1,true)
          const mouth=new T.Mesh(bell,new T.MeshStandardMaterial({color:rust,roughness:.71,side:T.DoubleSide}))
          mouth.position.set(d*9.4,6.52,z);mouth.rotation.z=d*(P/2+.24)
          scene.add(mouth)
          b.stamp(b.rod,ink,d*9.82,6.61,z,.35,.92,.35,0,0,d*(P/2+.24))
          loop(warm,d*8.57,6.32,z,1.37,0,P/2,d*.24)
        }
      }
      for(let j=0;j<3;j++){
        const z=4-j*6
        cable([-10.34,8.56,z],[10.34,8.56,z],2.08,.055)
        for(let i=1;i<20;i++) {
          const t=i/20
          b.stamp(b.gem,i%2?warm:color,(t-.5)*20.68,8.19-2.08*4*t*(1-t),z,.17,.41,.17,0,.4,0,true)
        }
      }
      for(let i=0;i<3;i++){
        const echo=group(0,4.87,-17-i*2.3)
        loop(warm,0,0,0,2.7,0,0,0,true,echo,true)
        updates.push(t=>{echo.scale.setScalar(1.7+.56*sin(t*.89+i*1.41))})
      }
      break
    }
    case 7: { // Counter-rotating orbital drive
      for(let j=0;j<5;j++) {
        const z=-19+j*6.6,r=10.4+(j%2)*2.5
        const ring=wheel(0,.35,z,r,j%2?warm:color,(j%2?1:-1)*(.08+j*.025))
        for(let i=0;i<8;i++){
          const a=i*TAU/8
          box(ink,r*cos(a),r*sin(a),0,1.86,1.39,3,0,0,a,false,ring)
          box(warm,r*cos(a),r*sin(a),1.52,1.44,.19,.09,0,0,a,true,ring)
        }
      }
      for(const d of [-1,1]){
        for(let j=0;j<5;j++){
          const a=.38*j-.56
          b.beam([d*15*cos(a),15*sin(a),-27],[d*15*cos(a),15*sin(a),12],.67,steel)
          b.beam([d*14.64*cos(a),14.64*sin(a),-27],[d*14.64*cos(a),14.64*sin(a),12],.071,warm,true)
        }
      }
      break
    }
    case 8: { // Segmented planetarium, paired tracking telescopes
      const dome=new T.IcosahedronGeometry(17.3,2)
      const grid=new T.LineSegments(new T.WireframeGeometry(dome),new T.LineBasicMaterial({color,transparent:true,opacity:.27,depthWrite:false}))
      scene.add(grid);dome.dispose()
      for(let i=0;i<3;i++) {
        const a=i*.34
        loop(ink,0,17.42*sin(a),0,17.42*cos(a),P/2,0,0,false,scene,true)
      }
      for(const d of [-1,1]) {
        const x=d*8.75,z=-14
        b.stamp(b.rod,steel,x,-.62,z,1.93,6,1.93)
        loop(warm,x,2.38,z,1.93,P/2)
        const scope=group(x,3.83,z)
        b.stamp(b.rod,steel,0,1.4,0,1.4,6.4,1.4,0,0,0,false,scope)
        b.stamp(b.rod,ink,0,4.1,0,1.61,1.07,1.61,0,0,0,false,scope)
        b.stamp(b.rod,color,0,4.67,0,1.4,.09,1.4,0,0,0,true,scope)
        for(let i=0;i<4;i++)loop(i%2?ink:warm,0,3.84-i*1.35,0,1.43,P/2,0,0,i%2===0,scope)
        updates.push(t=>scope.rotation.set(.21+.08*cos(t*.23),0,d*(.86+.25*sin(t*.2))))
      }
      // Last survey satellite. Two scratched photovoltaic wings, one broken.
      const probe=group(-5.41,5.74,-11.74)
      b.stamp(b.rod,ivory,0,0,0,.52,1.64,.52,0,0,0,false,probe)
      b.stamp(b.tooth,steel,0,.84,0,.97,.72,.97,P,0,0,false,probe)
      loop(warm,0,1.21,0,.98,P/2,0,0,true,probe)
      b.beam([0,1.06,0],[0,1.77,0],.073,ink,false,probe)
      ball(color,0,1.78,0,.092,true,probe)
      for(const d of [-1,1]){
        const count=d<0?6:3
        b.beam([0,0,0],[d*(.66+.39*count),0,0],.12,steel,false,probe)
        for(let i=0;i<count;i++) {
          const x=d*(.81+.39*i)
          box(0x263361,x,0,.11,.364,1.04,.083,0,0,0,false,probe)
          box(color,x,.52,.11,.364,.035,.086,0,0,0,true,probe)
        }
      }
      updates.push(t=>probe.rotation.set(.26,.26*sin(.38*t),-.47+.16*cos(.41*t)))
      const constellation=[[-12,10,-16],[-6,7,-17],[-2,10,-19],[3,6,-17],[7,10,-18],[9,9,-18]]
      constellation.forEach((v,i)=>{
        ball(i%2?warm:color,v[0],v[1],v[2],.23,true)
        if(i>0)b.beam(constellation[i-1],v,.038,color,true)
      })
      break
    }
    case 9: { // Optical hall, offset mirrors and crystalline optics
      for(const d of [-1,1]){
        for(let j=0;j<10;j++){
          const z=j*2.55-12,h=5+3*sin(j*.81)+2
          b.stamp(b.gem,j%3?steel:ivory,d*11.12,2,z,1.42,h,1.23,0,.61,d*.048)
          b.beam([d*9.88,2,z],[d*11.7,h+2,z],.05,j%2?color:warm,true)
        }
        for(let i=0;i<9;i++){
          const a=i/8*1.26
          const x=d*11*cos(a),y=11*sin(a)
          b.stamp(b.gem,i%2?ink:steel,x,y,-15,1.2,2.52,1.73,0,.4,d*(a-P/2))
          loop(color,x,y,-13.68,.56,0,0,0,true,scene,true)
        }
      }
      ball(warm,0,4.46,-13.67,.6,true)
      const lens=group(0,6.2,-19)
      b.stamp(b.gem,ivory,0,0,0,1.55,2.7,1.55,0,.23,0,false,lens)
      loop(warm,0,0,0,3.61,.12,0,0,true,lens)
      loop(color,0,0,0,3.95,.11,P/2,0,true,lens)
      loop(color,0,0,0,4.48,.78,-.63,0,true,lens,true)
      updates.push(t=>{lens.rotation.y=.27*t;lens.rotation.z=.12*sin(t*.75)})
      for(let i=0;i<8;i++) {
        const a=i/8*TAU
        b.beam([5*cos(a),6.2+5*sin(a),-19],[14*cos(a),6.2+14*sin(a),-22],.061,i%2?color:warm,true)
      }
      break
    }
    case 10: { // Piston factory, bars pump to a shared phase
      for(const d of [-1,1]) {
        for(let i=0;i<7;i++){
          const z=3.3*i-10.5
          b.stamp(b.rod,steel,d*11.57,2,z,1.51,13,1.51)
          for(let k=0;k<4;k++){
            loop(k===3?warm:ink,d*11.57,k*2.2+1,z,1.56,P/2,0,0,k===3)
          }
          b.beam([d*11.57,8.1,z],[d*11.57,11.1,z+3.3],.41,rust)
          b.beam([d*10.01,7.44,z],[d*10.01,1,z],.12,color,true)
        }
      }
      const bars=group(0,0,-12.55)
      const count=33, geom=new T.BoxGeometry()
      const pistons=new T.InstancedMesh(geom,new T.MeshStandardMaterial({roughness:.36,metalness:.37}),count)
      const tips=new T.InstancedMesh(geom,new T.MeshBasicMaterial({color}),count)
      const m=new T.Matrix4()
      for(let i=0;i<count;i++) pistons.setColorAt(i,new T.Color(i%2?steel:rust))
      bars.add(pistons,tips)
      // Moving bounds are small enough to leave the entire strip visible.
      pistons.frustumCulled=tips.frustumCulled=false
      updates.push(t=>{
        for(let i=0;i<count;i++){
          const h=1+Math.abs(i-16)*(.23+.16*sin(2.77*t+i*.47)+.044*cos(t*4.4+i*.26))
          pistons.setMatrixAt(i,m.makeScale(.72,h+1,.82).setPosition((i-16)*.79,h/2-.5,0))
          tips.setMatrixAt(i,m.makeScale(.72,.12,.87).setPosition((i-16)*.79,h,0))
        }
        pistons.instanceMatrix.needsUpdate=tips.instanceMatrix.needsUpdate=true
      })
      for(const d of [-1,1]){
        const rotor=wheel(d*7,8.24,-18.74,4.33,warm,d*.29)
        for(let j=0;j<5;j++) box(steel,0,0,0,8.5,.4,.7,0,0,P*j/5,false,rotor)
        ball(rust,0,0,.25,1.17,false,rotor)
        cable([d*10.6,10,5],[d*6.76,8.55,-18.3],2.3,.14)
      }
      break
    }
    case 11: { // Unmoored stairs and a recursive path to the void
      for(const d of [-1,1]){
        for(let j=0;j<32;j++){
          const a=j*.175
          const x=d*16.5*cos(a),z=16.5*sin(a)
          const h=(j-10)*.49
          box(j%4?ivory:steel,x,h,z,4.6,.29,1.95,0,-a*d,0)
          box(color,x,h+.17,z,4.6,.07,.11,0,-a*d,0,true)
        }
        for(let i=0;i<14;i++){
          const x=d*(11+rnd()*8),y=rnd()*19-4,z=(rnd()-.5)*25
          box(ivory,x,y,z,1.3,1.3,1.3,rnd(),rnd(),rnd())
        }
      }
      // Empty pressure suit, sealed visor, paired wrist joints and breathing tank.
      const suit=group(-5.9,4.16,-12.49)
      ball(ivory,0,1.25,0,.79,false,suit)
      b.stamp(b.orb,0x0b1628,0,1.26,.46,.701,.51,.42,0,0,0,false,suit)
      loop(steel,0,.69,0,.71,P/2,0,0,false,suit)
      box(ivory,0,0,0,1.46,1.57,.96,0,0,0,false,suit)
      box(ink,0,.11,.5,1.12,.74,.16,0,0,0,false,suit)
      box(steel,0,.08,-.77,1.39,1.78,.75,0,0,0,false,suit)
      box(warm,0,-.51,0,1.51,.14,1.02,0,0,0,true,suit)
      const beacon=new T.Mesh(new T.IcosahedronGeometry(.17,1),new T.MeshBasicMaterial({color}))
      beacon.position.set(.28,.11,.61)
      suit.add(beacon)
      for(const d of [-1,1]){
        ball(steel,d*.85,.45,0,.374,false,suit)
        b.beam([d*.9,.4,0],[d*1.45,-.04,.19],.49,ivory,false,suit)
        ball(ink,d*1.43,-.04,.19,.3,false,suit)
        b.beam([d*1.43,-.07,.19],[d*1.73,-.71,.59],.45,ivory,false,suit)
        ball(steel,d*1.73,-.71,.59,.312,false,suit)
        b.beam([d*.38,-.72,0],[d*.54,-1.62,.24],.58,ivory,false,suit)
        ball(ink,d*.54,-1.62,.24,.359,false,suit)
        b.beam([d*.54,-1.62,.24],[d*.52,-2.57,-.1],.54,ivory,false,suit)
        box(steel,d*.52,-2.58,.11,.61,.41,.88,0,0,0,false,suit)
      }
      updates.push(t=>{
        suit.position.y=4.16+.35*cos(t*.53)
        suit.rotation.set(.08,.14+.3*sin(t*.4),-.49+.21*cos(t*.33))
        beacon.scale.setScalar(.7+.43*cos(t*2.7))
      })
      for(let i=0;i<8;i++) {
        const frame=group(0,5,-12.5-i*3)
        const w=5.28+i*.38
        for(const d of [-1,1]){
          box(i%2?color:warm,d*w,0,0,.11,w*2,.11,0,0,0,true,frame)
          box(i%2?color:warm,0,d*w,0,w*2,.11,.11,0,0,0,true,frame)
        }
        updates.push(t=>{frame.rotation.z=.25*i+.19*sin(t*.34+i*.31)})
      }
      break
    }
    case 12: { // The two resonators are coupled by a double travelling wave
      for(const d of [-1,1]){
        const c=d<0?color:warm,x=d*8.15
        box(ink,x,3.8,-14.5,2.77,14,2.72)
        for(let i=0;i<8;i++){
          const h=1.24*i
          box(steel,x,h,-14.5,3.73,.91,3.66,0,d*.22*i)
          box(c,x,h+.47,-14.5,3.78,.09,3.68,0,d*.22*i,0,true)
        }
        ball(c,x,11.44,-14.5,1.08,true)
        loop(c,x,11.44,-14.5,1.7)
        loop(c,x,11.44,-14.5,2.04,0,0,0,true,scene,true)
        for(let i=0;i<6;i++) {
          const y=2+2*sin(.78*i),z=i*4-10
          b.stamp(b.rod,steel,d*11.05,y-2.63,z,1.3,5.24,1.3)
          loop(c,d*11.05,y,z,1.29,P/2)
          const pendulum=group(d*11.05,y+2,z)
          b.stamp(b.gem,c,0,0,0,.57,1.02,.57,0,0,0,true,pendulum)
          updates.push(t=>{pendulum.position.y=y+2+.7*cos(t*.81+i*d*.55);pendulum.rotation.y=t*.66})
        }
      }
      const wave=group(0,6.17,-14.5)
      for(let j=0;j<=32;j++) {
        const a=j*.33,x=j*.44-7.04,y=1.7*cos(a),z=1.7*sin(a)
        ball(color,x,y,z,.17,true,wave)
        ball(warm,x,-y,-z,.17,true,wave)
        b.beam([x,y,z],[x,-y,-z],.065,steel,false,wave)
        if(j>0) for(const d of [-1,1]){
          b.beam([x,d*y,d*z],[x-.44,d*1.7*cos(a-.33),d*1.7*sin(a-.33)],.087,d>0?color:warm,true,wave)
        }
      }
      updates.push(t=>{wave.rotation.x=t*.55})
      break
    }
    case 13: { // Spaceport wreckage and exposed cargo hulls
      for (const d of [-1,1]) {
        const hull=group(d*13.8,1,1)
        hull.rotation.set(.16*d,.11,.14*d)
        for(let i=0;i<9;i++){
          const z=i*2.7-12
          loop(i%2?rust:steel,0,0,z,2.96,0,0,0,false,hull)
          for(let j=0;j<10;j++){
            if(rnd()<.42)continue
            const a=j*TAU/10
            box(j%4?ink:rust,2.89*cos(a),2.89*sin(a),z,.23,1.77,2.6,0,0,a,false,hull)
          }
        }
        b.stamp(b.rod,steel,0,0,0,1.72,22,1.72,P/2,0,0,false,hull)
        for(const y of [-.7,.7]) box(warm,-d*1.71,y,0,.2,.13,20,0,0,0,true,hull)
        for(let i=0;i<3;i++) {
          const x=d*(11+i*2.9),z=-12-i*4,tip=x-d*6
          b.beam([x,-4,z],[x,10-i,z],.41,steel)
          b.beam([x,8-i,z],[tip,8-i,z],.45,rust)
          b.beam([x,10-i,z],[tip,8-i,z],.09,ink)
          b.beam([tip,8-i,z],[tip,5.6-i,z],.06,ink)
          ball(warm,tip,5.6-i,z,.22,true)
          box(ink,x,7.36-i,z,2.24,1.41,1.59)
          box(color,x,7.52-i,z+.801,1.84,.32,.067,0,0,0,true)
        }
      }
      const derelict=group(-4,6,-22)
      derelict.rotation.set(.34,-.88,.18)
      b.stamp(b.rod,steel,0,0,0,1.68,12,1.68,P/2,0,0,false,derelict)
      for(const j of [-5,-3,1,2,4,5,6])loop(j===5?warm:rust,0,0,j,1.82,0,0,0,j===5,derelict)
      for(const d of [-1,1]) {
        box(ink,d*5.4,0,0,7.85,.45,3.54,.56,0,0,false,derelict)
        for(let j=0;j<8;j++)box(steel,d*(2+j),0,0,.077,.51,3.63,.56,0,0,false,derelict)
      }
      const shards=group(0,5,-18)
      for(let i=0;i<120;i++){
        const w=rnd()*.68+.07
        b.stamp(i%2?b.orb:b.cube,i%4?steel:rust,(rnd()-.5)*53,rnd()*17-6,rnd()*9-4,w,w*.46,w*.84,
          rnd()*3,rnd()*3,rnd()*3,false,shards)
      }
      updates.push(t=>{derelict.rotation.z=.18+.06*t;shards.rotation.z=.16*sin(t*.17)})
      break
    }
    case 14: { // A shell opens into fourteen luminous petals
      const shell=group(0,7.16,-21.5)
      const pearl=new T.Mesh(new T.SphereGeometry(2.98,44,28),new T.MeshStandardMaterial({
        color:ivory,emissive:warm,emissiveIntensity:.39,roughness:.21,metalness:.18
      }))
      shell.add(pearl)
      for(let j=0;j<14;j++){
        const a=j*TAU/14
        b.stamp(b.gem,j%2?ivory:steel,7*cos(a),7*sin(a),0,4.76,1.37,1.95,0,.21,a,false,shell)
        b.beam([3*cos(a),3*sin(a),1.24],[11.3*cos(a),11.3*sin(a),1],.083,j%2?color:warm,true,shell)
        ball(j%2?color:warm,10.6*cos(a),10.6*sin(a),1,.38,true,shell)
      }
      loop(warm,0,0,1.67,3.41,0,0,0,true,shell)
      loop(color,0,0,1.48,4.22,0,0,0,true,shell,true)
      loop(steel,0,0,0,9.52,0,0,0,false,shell)
      updates.push(t=>{shell.rotation.z=t*.047;pearl.scale.setScalar(1+.036*sin(t*.82))})
      for(const d of [-1,1]){
        for(let j=0;j<7;j++){
          const x=d*10.54,z=9-j*3.2,h=5.1+j*.74
          b.stamp(b.rod,ivory,x,h/2-2,z,.79,h+4,.79)
          b.stamp(b.rod,rust,x,h,z,1.17,.43,1.17)
          loop(color,x,h+.26,z,1.17,P/2)
          ball(warm,x,h+1.57,z,.8,true)
          if(j%2===0) {
            b.beam([x,h+.33,z],[x*.21,h+4,z],.32,ivory)
            b.beam([x,h+.54,z],[x*.21,h+4.21,z],.09,warm,true)
          }
        }
      }
      for(let k=0;k<64;k++){
        const a=k*.38,r=12.4+rnd()*3
        ball(k%2?color:warm,r*cos(a),k*.31-3,r*sin(a),rnd()*.18+.035,true)
      }
      break
    }
  }
  b.flush()
  return t=>{for(const update of updates)update(t)}
}
