import * as T from 'three'
import {bosses} from './story'

const tau=Math.PI*2
// A different physical response to sound for each transmission.
export function resonance(shell:T.Group,n:number,col:number,warm:number){
  const rig=new T.Group()
  shell.add(rig)
  const obj=new T.Object3D()
  const tone=new T.MeshStandardMaterial({color:0x9ab3bb,metalness:.64,roughness:.27,emissive:col,emissiveIntensity:.23})
  const beacon=new T.MeshBasicMaterial({color:new T.Color(warm).multiplyScalar(1.7)})
  const ribs=new T.InstancedMesh(n===14?new T.OctahedronGeometry(1,1):new T.BoxGeometry(),tone,48)
  const tips=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),beacon,48)
  ribs.frustumCulled=tips.frustumCulled=false
  rig.add(ribs,tips)
  const wires=new T.Group()
  rig.add(wires)
  for(let i=0;i<3;i++){
    const ring=new T.Mesh(new T.TorusGeometry(2.94+.34*i,.018,5,96),i%2?tone:beacon)
    wires.add(ring)
  }
  const markers=new T.Group()
  shell.add(markers)
  const shards=new T.InstancedMesh(new T.IcosahedronGeometry(.15,1),new T.MeshStandardMaterial({
    metalness:.53,roughness:.22,color:0xfff0cc,emissive:col,emissiveIntensity:.42}),14)
  shards.frustumCulled=false
  markers.add(shards)
  return (time:number,state:string,progress:number,completed:number)=>{
    markers.visible=state==='gate'||state==='done'
    if(markers.visible){
      let j=0
      for(let i=0;i<14;i++){
        if(!(completed&(1<<i))&&i!==n-1)continue
        const a=tau*i/14+time*.28
        const radius=1.42+.1*Math.sin(time+a*4)
        obj.position.set(radius*Math.cos(a),radius*Math.sin(a),.58+.28*Math.sin(3*a+time))
        obj.rotation.set(a,a+time,0)
        obj.scale.setScalar(i===n-1?1.57:1)
        obj.updateMatrix()
        shards.setMatrixAt(j++,obj.matrix)
      }
      shards.count=j
      shards.instanceMatrix.needsUpdate=true
    }
    rig.visible=!!bosses[n]&&(state==='alarm'||state==='boss')
    if(!rig.visible)return
    const t=time
    const f=state==='boss'?1:T.MathUtils.smoothstep(progress,.22,.71)
    rig.scale.setScalar(.04+f*.96)
    rig.rotation.z=n===7?t*.58:n===11?-t*.44:.16*Math.sin(.71*t)
    rig.position.z=.29
    for(const [j,wire] of wires.children.entries()){
      wire.rotation.y=(n===7?1.12:.45)*Math.cos(.54*t+j)
      wire.rotation.x=.64*Math.sin(t*.38+j*2)
    }
    for(let i=0;i<48;i++){
      const a=i/48*tau
      const pulse=.5+.5*Math.sin(3.1*t+a*5)
      const length=n===1?.26+pulse*.78:n===4?(i%4?.4:1.55)+pulse*.24:n===7?.44+.4*Math.cos(a*4):n===11?.92+.84*Math.cos(a*3+2*t):.4+pulse*.54
      const r=2.61+length*.51
      const z= Math.sin(a*6+t)*(n===11?1.24:.32)
      obj.position.set(-r*Math.sin(a),r*Math.cos(a),z)
      obj.rotation.set(.28*Math.cos(t*2+a),n===14?a*t*.2:.3,a+(n===7?.79:.06))
      obj.scale.set(n===4?.31:.12,length,.13)
      obj.updateMatrix()
      ribs.setMatrixAt(i,obj.matrix)
      obj.position.set(-(r+length*.5)*Math.sin(a),(r+length*.5)*Math.cos(a),z)
      obj.scale.setScalar(n===14?.135:.049+pulse*.026)
      obj.updateMatrix()
      tips.setMatrixAt(i,obj.matrix)
    }
    ribs.instanceMatrix.needsUpdate=tips.instanceMatrix.needsUpdate=true
  }
}
