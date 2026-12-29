// No network requests or recorded material are required.
const library=import.meta.glob<string>('./licensed/*.mp3',{eager:true,query:'?inline',import:'default'})
export class Sound {
  ctx?:AudioContext
  master?:GainNode
  song?:HTMLAudioElement
  volume=.45
  unlock(){
    try{
      if(!this.ctx){
        this.ctx=new AudioContext()
        this.master=this.ctx.createGain()
        this.master.connect(this.ctx.destination)
        this.set(this.volume)
      }
      if(this.ctx.state==='suspended')void this.ctx.resume().catch(()=>{})
    }catch{}
  }
  set(value:number){
    this.volume=value
    if(this.master)this.master.gain.value=value*.35
    if(this.song)this.song.volume=value*.65
  }
  track(n:number){
    this.song?.pause()
    this.song=undefined
    const url=library['./licensed/'+String(n).padStart(2,'0')+'.mp3']
    if(url){
      this.song=new Audio(url)
      this.song.loop=true
      this.set(this.volume)
      void this.song.play().catch(()=>{})
    }
  }
  ping(freq=450,time=.13,end=freq*.63,type:OscillatorType='sine',delay=0){
    const c=this.ctx
    if(!this.master||!c||!this.volume)return
    const start=c.currentTime+delay,o=c.createOscillator(),v=c.createGain()
    o.type=type
    o.frequency.setValueAtTime(freq,start)
    o.frequency.exponentialRampToValueAtTime(end,start+time)
    v.gain.setValueAtTime(.0001,start)
    v.gain.exponentialRampToValueAtTime(.75,start+.012)
    v.gain.exponentialRampToValueAtTime(.0001,start+time)
    o.connect(v).connect(this.master)
    o.start(start)
    o.stop(start+time+.025)
  }
  effect(id:'gate'|'alarm'|'step'|'get'|'bad'|'tap'){
    if(id==='gate'){this.ping(82,2.1,160);this.ping(980,1.18,1010,'sine',.26)}
    if(id==='alarm'){this.ping(150,1.7,30,'triangle');this.ping(55,2.6,112,'sine',.42)}
    if(id==='get'){this.ping(550,.42,590);this.ping(970,.41,1010,'sine',.08)}
    if(id==='step')this.ping(86,.14,33,'triangle')
    if(id==='bad')this.ping(124,.35,44,'triangle')
    if(id==='tap')this.ping(680,.067,280)
  }
}
