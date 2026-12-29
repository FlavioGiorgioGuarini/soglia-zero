import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import receiver from './receiver.glb?url&inline'
import {resonance} from './resonance'
import {scenery} from './scenery'
import {chapters, stations} from './story'

const {sin,cos,PI}=Math
const TAU=2*PI
const glow=(color:number,k=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(k)})
const metal=(color:number)=>new T.MeshStandardMaterial({color,roughness:.43,metalness:.52})
function add(parent:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const mesh=new T.Mesh(g,m)
  mesh.position.set(x,y,z)
  parent.add(mesh)
  return mesh
}
function hoop(p:T.Object3D,r:number,width:number,mat:T.Material,z=0){
  return add(p,new T.TorusGeometry(r,width,6,64),mat,0,0,z)
}
function radial(p:T.Object3D,count:number,r:number,size:number[],mat:T.Material,z=0,offset=0){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(...size),mat,count)
  const o=new T.Object3D()
  for(let i=0;i<count;i++){
    const a=TAU*(i+offset)/count
    o.position.set(-r*sin(a),r*cos(a),z)
    o.rotation.z=a
    o.updateMatrix()
    mesh.setMatrixAt(i,o.matrix)
  }
  p.add(mesh)
  return mesh
}
function dispose(root:T.Object3D){
  const trash=new Set<{dispose:()=>void}>()
  root.traverse(obj=>{
    const mesh=obj as T.Mesh & {dispose?:()=>void}
    if(mesh.geometry)trash.add(mesh.geometry)
    if(typeof mesh.dispose==='function')trash.add(mesh as {dispose:()=>void})
    if(mesh.material)for(const m of [mesh.material].flat()){
      trash.add(m)
      for(const field of Object.values(m))if(field instanceof T.Texture)trash.add(field)
    }
  })
  for(const item of trash)item.dispose()
}

// One low-cost pass for highlights, grain, split toning and camera streaks.
const grade = new T.ShaderMaterial({
  uniforms:{frame:{value:null},amount:{value:0},pixel:{value:new T.Vector2()}},
  vertexShader:`varying vec2 v;void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;uniform sampler2D frame;uniform float amount;uniform vec2 pixel;
    void main(){
      vec2 dir=v-.5;
      vec3 a=texture2D(frame,v).rgb;
      vec3 blur=vec3(0.),halo=vec3(0.);
      for(int i=1;i<=8;i++){
        float f=float(i);
        vec2 shift=vec2(sin(f*2.4),cos(f*2.4))*pixel*(1.3*f);
        vec3 sampleLight=texture2D(frame,v+shift).rgb;
        halo+=max(sampleLight-.62,vec3(0.));
        if(amount>0.)blur+=texture2D(frame,v+dir*amount*f).rgb;
      }
      if(amount>0.)a=mix(a,blur*.125,.54);
      a+=halo*.096;
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
      a=(a+vec3(.001,.004,.008))*vec3(1.05,1.,.98);
      a*=1.-.72*dot(dir,dir);
      gl_FragColor=vec4(a+grain*.004,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
})
export class World{
  renderer:T.WebGLRenderer
  camera=new T.PerspectiveCamera(66,1,.045,160)
  scene=new T.Scene()
  screen=new T.Scene()
  ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
  target=new T.WebGLRenderTarget(1,1,{depthBuffer:true})
  quality=1
  scale=1
  n=0
  animate=(t:number,mask:number,state:string,progress:number,choice:number,completed:number)=>{}
  constructor(public canvas:HTMLCanvasElement){
    this.renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'})
    this.renderer.toneMapping=T.ACESFilmicToneMapping
    this.renderer.toneMappingExposure=1.18
    this.screen.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
    grade.uniforms.frame.value=this.target.texture
    this.resize()
  }
  resize(){
    const w=innerWidth,h=innerHeight
    this.camera.aspect=w/h
    this.camera.fov=w<h?78:65
    this.camera.updateProjectionMatrix()
    const ratio=Math.min(devicePixelRatio,[.78,1.15,1.6][this.quality],Math.sqrt(2350000/(w*h)))*this.scale
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(w,h,false)
    const v=this.renderer.getDrawingBufferSize(new T.Vector2())
    this.target.setSize(v.x,v.y)
    grade.uniforms.pixel.value.set(1/v.x,1/v.y)
  }
  async load(n:number,q:number){
    if(n===this.n&&this.quality===q)return
    this.n=n
    this.quality=q
    this.scale=1
    this.resize()
    dispose(this.scene)
    const s=this.scene=new T.Scene()
    const [,,col,warm]=chapters[n-1]
    s.background=new T.Color(0x051421)
    s.fog=new T.FogExp2(new T.Color(0x0f2231).lerp(new T.Color(col),.042),.023)
    const sun=new T.DirectionalLight(0xffdfbd,2.52)
    sun.position.set(-6,12,5)
    const rim=new T.DirectionalLight(col,2.4)
    rim.position.set(1,6,-9)
    s.add(sun,rim,new T.HemisphereLight(0xbde7ff,0xa58278,1.45))
    const update=scenery(s,n,col,warm,q===2)
    const steel=metal(0x40525d),black=metal(0x10212a),brass=metal(0xc45624),bone=metal(0xb2b9ae)
    const tint=glow(col,1.7),heat=glow(warm,1.7),heart=glow(0xff5528,2.7),light=glow(0xfff0cc,1.7)
    const shell=new T.Group()
    shell.position.set(0,2.42,-7)
    s.add(shell)
    hoop(shell,2.35,.21,black)
    hoop(shell,2.12,.072,brass,.1)
    hoop(shell,2.05,.024,heat,.12)
    radial(shell,40,2.36,[.31,.45,.48],steel)
    radial(shell,80,2.4,[.033,.32,.021],bone,.25)
    radial(shell,16,2.34,[.215,.06,.02],heat,.26)
    for(const dir of [-1,1]){
      add(shell,new T.BoxGeometry(.78,1.8,.87),steel,dir*1.95,-1.51)
      add(shell,new T.BoxGeometry(.28,1.22,.93),brass,dir*2.06,-1.58)
    }
    const engine=new T.Group()
    shell.add(engine)
    const count=[12,10,8,7,9][n%5]
    radial(engine,count,1.57,[.53,1.31,.45],black)
    radial(engine,count,1.54,[.35,1.21,.47],n%2?bone:brass)
    radial(engine,count,1.58,[.23,.7,.5],steel)
    radial(engine,count,1.65,[.064,.51,.51],heat)
    radial(engine,count,1.54,[.105,1.56,.3],brass,.06,.5)
    const eye=new T.Group()
    shell.add(eye)
    add(eye,new T.SphereGeometry(1.07,24,16),black)
    hoop(eye,1.12,.105,brass,.22)
    hoop(eye,1.003,.04,heart,.52)
    hoop(eye,.85,.155,steel,.6)
    hoop(eye,.69,.078,black,.79)
    hoop(eye,.53,.031,heat,.94)
    radial(eye,32,.855,[.049,.229,.047],bone,.751)
    const pupil=add(eye,new T.IcosahedronGeometry(.44,2),heart,0,0,.94)
    hoop(eye,.26,.055,light,1.29)
    const iris=add(eye,new T.SphereGeometry(.14,16,10),black,0,0,1.36)
    const ring=new T.Group()
    shell.add(ring)
    hoop(ring,1.92,.1,tint)
    radial(ring,64,1.75,[.022,.33,.07],light)
    const portalLight=glow(col,.5)
    const tunnel=add(ring,new T.CircleGeometry(1.9,48),portalLight,0,0,-.7)
    const lamps=new T.PointLight(warm,19,9)
    lamps.position.set(0,2.5,-4.7)
    s.add(lamps)
    // Articulated cables pull the receiver out of the floor.
    for(let i=0;i<8;i++){
      const side=i%2?1:-1,r=1.8+(i>>1)*.52
      const curve=new T.CatmullRomCurve3([
        new T.Vector3(side*1.9,1.15,-.15),new T.Vector3(side*r,2.42,-.8),
        new T.Vector3(side*(r+1),.3+i*.12,-1),new T.Vector3(side*(r+1.6),-2.37,-.5)])
      add(shell,new T.TubeGeometry(curve,22,.046+.013*(i%3),6,false),i%3===0?brass:black)
    }
    const data=await new GLTFLoader().parseAsync(Uint8Array.from(atob(receiver.split(',')[1]),x=>x.charCodeAt(0)).buffer,'')
    const beacons=stations(n).slice(0,3).map(([x,z],i)=>{
      const base=data.scene.clone()
      base.position.set(x,0,z)
      s.add(base)
      const gem=add(base,[new T.OctahedronGeometry(.335),new T.BoxGeometry(.459,.459,.459),new T.IcosahedronGeometry(.325)][i],tint,0,1.68)
      const socket=hoop(base,.49,.024,tint)
      socket.rotation.x=PI/2
      socket.position.y=1.17
      const arc=hoop(base,.47,.018,light)
      arc.position.y=1.67
      arc.rotation.z=.2
      const halo=hoop(base,.95,.033,tint)
      halo.rotation.x=PI/2
      halo.position.y=.045
      return {base,gem,socket,arc,halo}
    })
    const extras=resonance(shell,n,col,warm)
    this.animate=(t,mask,state,progress,choice,completed)=>{
      extras(t,state,progress,completed)
      update(t)
      for(const [i,b] of beacons.entries()){
        b.base.visible=state!=='menu'
        b.gem.position.y=1.71+sin(t*1.6+i)*.12
        b.gem.rotation.set(.65+t*.38,t*1.2,i*.7)
        b.arc.rotation.y=t*1.2+i
        b.arc.position.y=b.gem.position.y
        b.arc.visible=b.gem.visible=b.halo.visible=!(mask&(1<<i))
        b.socket.material=b.gem.visible?tint:heat
      }
      const clear=state==='gate'||state==='done'
      const angry=state==='boss'||state==='alarm'
      ring.visible=clear
      engine.visible=eye.visible=!clear
      engine.rotation.z=t*(angry?.45:.11)
      engine.scale.setScalar(state==='alarm'?.48+.52*Math.min(progress*2,1):1)
      eye.rotation.y=.27*sin(t*1.05)
      eye.rotation.x=.12*cos(t*.72)
      pupil.scale.setScalar(1+sin(t*3)*.08)
      iris.scale.y=1+.8*sin(t*1.5)
      ring.rotation.z=t*.37
      tunnel.scale.setScalar(1+.033*sin(t*4))
      const tintValue=choice===-1?warm:choice===1?0x79ffd2:col
      portalLight.color.setHex(tintValue).multiplyScalar(.62)
      lamps.color.setHex(clear?tintValue:angry?0xff4922:warm)
      lamps.intensity=(clear?38:angry?33:16)+sin(t*3)*3
    }
  }
  frame(t:number,mask:number,state:string,progress:number,blur:number,choice:number,completed:number){
    this.animate(t,mask,state,progress,choice,completed)
    const r=this.renderer
    if(!this.quality){r.render(this.scene,this.camera);return}
    grade.uniforms.amount.value=blur
    r.setRenderTarget(this.target)
    r.render(this.scene,this.camera)
    r.setRenderTarget(null)
    r.render(this.screen,this.ortho)
  }
}
