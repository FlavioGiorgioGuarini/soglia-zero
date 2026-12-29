import type {Sound} from './audio'

// A separate transport keeps menu playback out of checkpoints, chapter
// timecodes, the analyser and the vocal cues. Only the master gain is shared.
export class MenuMusic {
  private audio?:HTMLAudioElement
  private gain?:GainNode
  private spectrum?:AnalyserNode
  private bands=new Uint8Array(128)
  private lastFrame=-1
  private timer=0
  private active=false
  private enabled=true
  constructor(private sound:Sound){}
  private get wanted(){
    return this.active&&this.enabled&&!document.hidden&&!this.sound.muted&&this.sound.volume>0
  }
  private get playing(){
    return !!this.audio&&!this.audio.paused&&!this.audio.error&&
      (!this.gain||this.sound.ctx?.state==='running')
  }
  private label=()=>{
    const button=document.getElementById('menuMusic')
    if(!button)return
    const on=this.playing&&this.wanted
    const silent=this.sound.muted||!this.sound.volume
    if(!on)button.querySelectorAll('b').forEach(bar=>bar.style.height='')
    button.setAttribute('aria-pressed',String(on))
    button.title=on?'Spegni la musica del menu':silent?'Apri Opzioni e audio':'Ascolta Fluttuo, orbito · Strumentale'
    button.querySelector('span')!.textContent=silent?'Audio disattivato':on?'Fluttuo, orbito':
      this.audio?.error?'Riprova audio':this.enabled?'Attiva musica':'Musica off'
  }
  private ramp(level:number){
    const g=this.gain
    if(!g){if(this.audio)this.audio.volume=level*this.sound.volume;return}
    const now=g.context.currentTime
    g.gain.cancelScheduledValues(now)
    g.gain.setTargetAtTime(level,now,level ? .14 : .045)
  }
  configure(enabled:boolean){
    this.enabled=enabled
    this.sync()
  }
  enter(){
    this.active=true
    this.sync()
  }
  leave(fade:boolean){
    this.active=false
    clearTimeout(this.timer)
    if(!this.audio||this.audio.paused)return
    this.ramp(0)
    if(fade&&this.gain)this.timer=window.setTimeout(()=>this.audio?.pause(),240)
    else this.audio.pause()
  }
  sync(){
    if(!this.active)return
    clearTimeout(this.timer)
    if(!this.wanted){
      this.ramp(0)
      this.audio?.pause()
      this.label()
      return
    }
    const s=this.sound
    s.unlock()
    if(!this.audio){
      const a=this.audio=new Audio('./menu/fluttuo-orbito.m4a')
      a.loop=true
      a.preload='auto'
      if(s.ctx&&s.master){
        const gain=this.gain=s.ctx.createGain()
        gain.gain.value=0
        const meter=this.spectrum=new AnalyserNode(s.ctx,{fftSize:256,smoothingTimeConstant:.69})
        s.ctx.createMediaElementSource(a).connect(gain).connect(meter).connect(s.master)
        s.ctx.addEventListener('statechange',this.label)
      }
      for(const type of ['playing','pause','error'])a.addEventListener(type,this.label)
    }
    this.ramp(.72)
    const a=this.audio
    if(a.error)a.load()
    if(a.paused)void a.play().then(this.label,this.label)
    this.label()
  }
  frame(time:number){
    if(!this.spectrum||!this.wanted||!this.playing||time-this.lastFrame<1/15)return
    this.lastFrame=time
    this.spectrum.getByteFrequencyData(this.bands)
    const edges=[0,2,7,23,70]
    document.querySelectorAll<HTMLElement>('#menuMusic b').forEach((bar,i)=>{
      let peak=0
      for(let f=edges[i];f<edges[i+1];f++)peak=Math.max(peak,this.bands[f])
      bar.style.height=2+2*Math.round(7*(peak/255)**2)+'px'
    })
  }
  // An autoplay rejection is normal on a fresh browser profile. Retry only
  // on a gesture, and keep a visible, keyboard-accessible play control.
  gesture(){
    if(this.wanted&&!this.playing)this.sync()
  }
  toggle(){
    if(this.wanted&&!this.playing)return true
    return !this.enabled
  }
}
