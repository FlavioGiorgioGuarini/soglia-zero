// The audio file supplies the only transport. Masks and envelopes come from
// the two offline stems. At unity gain the complementary branches cancel.
export type Cut={start:number,end:number,actor:string,note:string}
type Data={track:number,duration:number,bpm:number,beats:number[],onsets:number[],sections:number[],lead:string,bed:string,mask:string,cues:Cut[]}
const crossovers=[150,300,600,1200,2400,4800,9600]
const bytes=(s:string)=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function locate(arr:number[],t:number){
  let lo=0,hi=arr.length
  while(lo<hi){
    const mid=(lo+hi)>>1
    if(arr[mid]<=t)lo=mid+1
    else hi=mid
  }
  return lo-1
}
export class Score {
  data?:Data
  lead=new Uint8Array(0) as Uint8Array
  bed=new Uint8Array(0) as Uint8Array
  mask=new Uint8Array(0) as Uint8Array
  voice=0;back=0;pulse=0;transient=0;turn=0;phase=0;bpm=0;bar=0;clock=0
  cut?:Cut
  pending?:AbortController
  channels:GainNode[]=[]
  filters:BiquadFilterNode[]=[]
  action='';age=0;queued=-1;cueTime=0;amount=1
  dispose(){
    this.pending?.abort()
    for(const node of [...this.channels,...this.filters])node.disconnect()
    this.channels=[];this.filters=[]
    this.data=this.cut=undefined
    this.pulse=this.voice=this.back=this.transient=this.turn=this.phase=this.bpm=this.bar=this.age=this.clock=0
    this.queued=-1;this.action=''
  }
  async load(id:number){
    const request=new AbortController()
    this.pending=request
    try{
      const response=await fetch('./stems/'+String(id).padStart(2,'0')+'.json',{signal:request.signal})
      if(!response.ok)return
      const d:Data=await response.json()
      if(request.signal.aborted||d.track!==id||!d.beats?.length||!d.cues)return
      const lead=bytes(d.lead),bed=bytes(d.bed),mask=bytes(d.mask)
      if(lead.length!==bed.length||lead.length*8!==mask.length)return
      this.lead=lead;this.bed=bed;this.mask=mask
      this.data=d
    }catch{ /* The FFT remains live if the timing data cannot be retrieved. */ }
  }
  connect(c:AudioContext,src:AudioNode,target:AudioNode){
    // G7*x + sum((Gi-Gi+1)*LPi(x)). With all Gi=1 this equals x exactly.
    const direct=c.createGain()
    src.connect(direct).connect(target)
    this.channels.push(direct)
    for(const hz of crossovers){
      const f=c.createBiquadFilter(),g=c.createGain()
      f.type='lowpass';f.frequency.value=hz;f.Q.value=-3
      g.gain.value=0
      src.connect(f).connect(g).connect(target)
      this.filters.push(f);this.channels.push(g)
    }
  }
  trigger(kind:string){
    if(!this.data||!this.amount)return
    const t=this.clock
    const beats=this.data.beats
    const next=beats[locate(beats,t)+1]
    this.action=kind
    this.queued=next!==undefined&&next-t<.13?next:t
    this.cueTime=this.queued
  }
  update(t:number,mode:string){
    const data=this.data
    if(!data)return
    if(t<this.clock-.05||Math.abs(t-this.clock)>1)this.queued=-1
    this.clock=t
    const frame=Math.min(this.lead.length-1,Math.floor(t*50))
    this.voice=this.lead[frame]/255
    this.back=this.bed[frame]/255
    const j=locate(data.beats,t),beat=data.beats[j]??-2
    const elapsed=t-beat
    const span=j>=0?Math.max(.18,(data.beats[j+1]??(beat+60/data.bpm))-beat):.5
    this.bpm=60/span
    this.bar=j
    this.phase=elapsed<span?elapsed/span:1
    this.pulse=Math.exp(-10*this.phase)*Math.min(1,this.back*3+.18)
    this.transient=Math.exp(-15*(t-(data.onsets[locate(data.onsets,t)]??-2)))
    this.turn=Math.exp(-2.2*(t-(data.sections[locate(data.sections,t)]??-2)))
    this.cut=data.cues.find(v=>t>=v.start&&t<v.end)
    const length=this.action==='warp'?.72:.32
    this.age=this.queued<0||t<this.cueTime?0:Math.max(0,1-(t-this.cueTime)/length)
    const hit=this.age*this.amount
    const speech=this.cut?1:mode==='dialog'?.46:mode==='puzzle'?.30:0
    const voiceGain=1+.025*speech*this.amount
    const baseGain=1-this.amount*.32*speech-hit*(this.action==='hit'?.32:this.action==='warp'?.23:.12)
    const gain=(i:number)=>baseGain+(voiceGain-baseGain)*this.mask[frame*8+i]/255
    if(!this.channels.length)return
    const now=this.channels[0].context.currentTime
    this.channels[0].gain.setTargetAtTime(gain(7),now,.023)
    for(let i=0;i<7;i++)this.channels[i+1].gain.setTargetAtTime(gain(i)-gain(i+1),now,.023)
  }
}
