import {MenuMusic} from './menuMusic'
import {Score} from './score'
// The audio bus analyses both the selected original master and the live game sounds.

export const trackNames=Array.from({length:14},(_,i)=>String(i+1).padStart(2,'0'))
export class Sound{
  showSingers=true
  score=new Score()
  menu=new MenuMusic(this)
  ctx?:AudioContext
  master?:GainNode
  analyser?:AnalyserNode
  song?:HTMLAudioElement
  node?:MediaElementAudioSourceNode
  bands=new Uint8Array(512)
  samples=new Float32Array(1024)
  bass=0;mid=0;high=0;rms=0;beat=0;hit=0;clock=0
  avg=.01;previous=0;last=-2;lastLow=-2;floor=.01;volume=.58;muted=false;id=0
  urls:Record<number,string>={}
  cueIndex=0
  cues:Record<number,{time:number,label:string}[]>={}
  onCue=(label:string)=>{}
  unlock(){
    try{
      if(!this.ctx){
        const c=this.ctx=new AudioContext()
        this.master=c.createGain()
        this.analyser=c.createAnalyser()
        this.analyser.fftSize=1024
        this.analyser.smoothingTimeConstant=.48
        this.analyser.connect(this.master).connect(c.destination)
        this.mix()
      }
      if(this.ctx.state!=='running'&&this.ctx.state!=='closed')void this.ctx.resume().catch(()=>{})
    }catch{}
  }
  mix(){if(this.song&&!this.master)this.song.volume=this.muted?0:this.volume;if(this.master)this.master.gain.setTargetAtTime(this.muted?0:this.volume, this.ctx!.currentTime,.01)}
  attach(n:number,file:File,start=true){
    if(this.urls[n])URL.revokeObjectURL(this.urls[n])
    this.urls[n]=URL.createObjectURL(file)
    if(start)this.track(n)
  }
  // Only pause the transport. An asynchronous context suspension can
  // otherwise finish after the next menu or chapter has already resumed.
  pause(){this.song?.pause()}
  resume(){this.unlock();if(this.song&&!this.song.ended)void this.song.play().catch(()=>{})}
  track(n:number,offset=0){
    if(n>0)this.menu.leave(false)
    const previous=this.song
    this.node?.disconnect()
    this.score.dispose()
    if(previous){
      previous.pause()
      previous.removeAttribute('src')
      previous.load()
    }
    this.song=undefined
    this.node=undefined
    this.beat=this.bass=this.mid=this.high=this.rms=this.hit=this.previous=0
    this.cueIndex=0
    this.clock=0
    this.id=n
    const path=this.urls[n]||(n>0?'./album/'+trackNames[n-1]+'.m4a':'')
    if(path){
      const a=this.song=new Audio(path)
      a.loop=false
      a.preload='auto'
      if(this.ctx&&this.analyser){
        this.node=this.ctx.createMediaElementSource(a)
        if(!this.urls[n])this.score.connect(this.ctx,this.node,this.analyser)
        else this.node.connect(this.analyser)
      }else this.mix()
      if(!this.urls[n])void this.score.load(n)
      if(offset>0&&Number.isFinite(offset)){
        a.addEventListener('loadedmetadata',()=>{
          if(a===this.song&&Number.isFinite(a.duration))a.currentTime=Math.max(0,Math.min(offset,a.duration-.25))
        },{once:true})
      }
      void a.play().catch(()=>{})
    }
  }
  sample(dt:number,mode:string){
    if(!this.analyser||!this.ctx||this.ctx.state!=='running'){
      this.clock=this.song?.currentTime||0
      return
    }
    const a=this.analyser
    a.getByteFrequencyData(this.bands)
    a.getFloatTimeDomainData(this.samples)
    const hz=this.ctx.sampleRate/a.fftSize
    const level=(lo:number,hi:number)=>{
      let sum=0,k=0
      for(let j=Math.ceil(lo/hz);j<Math.min(this.bands.length,Math.ceil(hi/hz));j++){sum+=this.bands[j]**2;k++}
      return Math.sqrt(sum/Math.max(1,k))/255
    }
    this.bass=level(25,240);this.mid=level(240,2600);this.high=level(2600,14000)
    let sum=0
    for(const s of this.samples)sum+=s*s
    this.rms=Math.sqrt(sum/this.samples.length)
    const flux=Math.max(0,this.rms-this.previous)
    const t=this.ctx.currentTime
    this.previous=this.rms
    this.beat=Math.max(0,this.beat-dt*3)
    this.hit=Math.max(0,this.hit-dt*4.5)
    if(flux>Math.max(.009,this.avg*1.72)&&t-this.last>.115){this.hit=1;this.last=t}
    if(this.bass>Math.max(.095,this.floor*1.28)&&t-this.lastLow>.22){this.beat=1;this.lastLow=t}
    this.avg+=(flux-this.avg)*Math.min(1,dt*2.7)
    this.floor+=(this.bass-this.floor)*Math.min(1,dt*2.2)
    const now=this.song?.currentTime??this.clock+dt
    if(now<this.clock)this.cueIndex=0
    this.clock=now
    if(this.song&&this.score.data){
      this.score.update(now,mode)
      this.beat=Math.max(this.beat*.52,this.score.pulse)
      this.hit=Math.max(this.hit,this.score.transient)
    }
    const list=this.cues[this.id]||[]
    while(this.song&&this.cueIndex<list.length&&list[this.cueIndex].time<=now)this.onCue(list[this.cueIndex++].label)
  }
  fx(kind:'pick'|'up'|'blast'|'hit'|'tap'|'warp'|'voice'){
    if(this.song)this.score.trigger(kind)
    const c=this.ctx
    if(!c||!this.analyser||this.song||kind==='voice')return
    const [f,to,d,v]=({pick:[630,1720,.28,.16],up:[175,510,.16,.11],blast:[1300,85,.21,.115],hit:[130,39,.32,.26],tap:[720,340,.07,.07],warp:[68,224,1.15,.22],voice:[286,238,.055,.034]})[kind]
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime
    o.type=kind==='blast'?'square':'triangle'
    o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d)
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d)
    o.connect(g).connect(this.analyser)
    o.start();o.stop(t+d+.02)
  }
}
