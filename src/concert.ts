import {chorus} from './chorus'
import {Sequence} from './story'
import type {Stage} from './stage'
import {sprite} from './sprites'
import {relic} from './relics'

// Coordinates describe the centre of each object. At its measured beat it
// crosses the vertical guide. Moving off the guide trades accuracy for reach.
const guide=156, floor=298, road=floor-31, apex=road-119
const {round,abs,cos,sin,PI}=Math
const limit=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
const red='#ff674f', gold='#ffdc78', light='#e5fbff', ink='#0b102b'
type Note={at:number,y:number,danger:boolean,star:boolean,used:boolean,part:Part}
type Part={start:number,kind:number,target:number,progress:number}
const motifs=[
  [0,1,2,1,0,1,2,1], [1,1,0,0,1,2,2,1], [2,1,0,1,1,1,2,2],
  [2,1,2,0,1,1,0,1], [1,0,1,2,1,1,2,1], [2,1,1,0,1,2,1,2],
  [1,2,1,0,1,0,1,2], [0,1,0,1,2,1,2,1], [1,2,2,1,0,0,1,2],
  [0,1,2,1,2,1,0,1], [1,1,0,1,2,1,0,0], [1,2,2,1,0,1,0,1],
  [2,1,0,1,0,1,2,1], [2,2,1,0,1,0,1,2]
]
const verbs=['Segui gli echi','Accendi le idee','Rianima il vulcano','Dissolvi la pece',
  'Disegna la rotta','Arma le matite','Riempi il calamaio','Cattura la luce',
  'Attingi alla fonte','Ricomponi il ritmo','Recupera i ricordi','Assorbi gli urti',
  'Accorda la voce','Riunisci le perle']

export class Concert{
  sequence=new Sequence()
  points=0
  combo=0
  objective=''
  private notes:Note[]=[]
  private parts:Part[]=[]
  private speed=186
  private section=-1
  private cursor=0
  private clock=-1
  private mapped=false
  private miss=0
  private win=0

  reset(s:Stage){
    this.sequence.reset()
    this.points=Math.max(0,Number(s.run.points)||0)
    this.combo=this.cursor=this.miss=this.win=0
    this.section=this.clock=-1
    this.notes=[];this.parts=[];this.mapped=false
    this.objective=verbs[s.n-1]
    this.speed=172+s.n*3
    s.x=guide;s.y=s.air?232:floor;s.vy=0
    s.ground=!s.air;s.auto=s.face=false
    s.scroll=0
  }

  // The official chapters use the analysed beat and section timestamps.
  // Local replacement music has no score, so it gets a simple practice route.
  private chart(s:Stage,now:number,length:number){
    const data=s.sound.score.data
    const beats=data?.beats??Array.from({length:Math.min(12000,Math.ceil(length/.75))},(_,j)=>j*.75)
    const sections=data?.sections??Array.from({length:Math.ceil(beats.length/24)},(_,j)=>j*18)
    this.mapped=!!data
    const firstBeat=now+1.6
    this.notes=[];this.parts=[]
    this.cursor=0;this.section=-1
    let j=0,last=-1,high=-2
    const pattern=motifs[s.n-1]
    for(const [i,at] of beats.entries()){
      if(at>=length-.28)break
      if(!this.parts.length||at>=(sections[this.parts.length]??Infinity)){
        const k=this.parts.length
        this.parts.push({start:sections[k]??0,kind:(s.n+k-1)%4,target:0,progress:0})
        j=0
      }
      if(at-last<.43)continue
      const part=this.parts[this.parts.length-1]
      const k=part.kind
      const lane=pattern[(j+this.parts.length-1)%8]
      const danger=(k===1?(j%3===1):(k===2?j%5===3:k===3?j%4===2:j%7===5))
      const star=!danger&&(k===2?j%2===0:j%6===0)
      let y=road
      if(s.air)y=128+lane*70
      else if(!danger&&at-high>1.18&&(lane===0||j%5===2)){
        y=apex;high=at
      }
      // A low pickup immediately after an apex must allow time to land.
      if(!s.air&&!danger&&at>high&&at-high<.54)y=road-46
      if(at>=firstBeat){
        this.notes.push({at,y,danger,star,used:false,part})
        if(k===1?danger:k===2?star:!danger)part.target++
      }
      last=at;j++
    }
    for(const p of this.parts)p.target=Math.ceil(p.target*.58)
  }

  private resolve(s:Stage,note:Note,x:number){
    const horizontal=x-s.x,vertical=abs(note.y-(s.y-31))
    // A hit can arrive just before a section changes. Credit its own phrase.
    const {part,danger}=note
    const power=this.sequence.power
    const blast=danger&&((s.attack>0&&horizontal>=-25&&horizontal<103&&vertical<65)||
      (power==='blast'&&horizontal>-25&&horizontal<210)||(power==='shield'&&abs(horizontal)<29))
    const pull=!danger&&power==='magnet'&&abs(horizontal)<60
    if(!blast&&!pull&&(abs(horizontal)>24||vertical>(danger?26:39)))return
    note.used=true
    if(danger&&!blast){
      if(s.hurt>0)return
      this.combo=0;this.points=Math.max(0,this.points-25);this.miss=.28;s.hurt=.75
      s.burst(x,note.y,red,'-25');s.sound.fx('hit')
      return
    }
    const clean=abs(this.clock-note.at)<.145
    const value=(blast?120:note.star?150:60)+(clean?40:0)+10*Math.min(this.combo,15)
    this.points+=power==='double'?2*value:value;this.combo++
    let label=clean?'A TEMPO!':'+'+value
    if(this.combo%10===0)label='COMBO ×'+this.combo
    if(part.target&&part.progress<part.target&&
      (part.kind===1?blast:part.kind===2?note.star:!danger)){
      part.progress++
      if(part.progress===part.target){
        this.win=1.2;this.points+=500;label='BONUS +500'
      }
    }
    s.burst(x,note.y,note.star?gold:s.accent,label)
    s.sound.fx(blast?'hit':'pick')
  }

  tick(s:Stage,dt:number){
    const audio=s.sound.song, now=audio?.currentTime??0
    const length=audio?.duration||s.sound.score.data?.duration||0
    if(!Number.isFinite(length)||length<=0)return
    this.sequence.update(s)
    if(!this.parts.length||this.mapped!==!!s.sound.score.data)this.chart(s,now,length)
    if(!this.parts.length)return
    // A resumed checkpoint, a seek or a spoken scene must not spawn a wall
    // of missed hazards. Never advance the chart with the animation clock.
    if(this.clock>=0&&(now<this.clock-.08||now-this.clock>.8)){
      this.cursor=0
      while(this.cursor<this.notes.length&&this.notes[this.cursor].at<now+.35)this.cursor++
      s.dust=[];s.duration=0
    }
    this.clock=now
    let index=0
    while(index+1<this.parts.length&&this.parts[index+1].start<=now)index++
    if(index!==this.section){this.section=index;this.win=0}
    const part=this.parts[this.section]
    const title=[verbs[s.n-1],'Impulso Z sui nemici','Prendi gli anelli dorati',s.air?'Vola tra i segnali':'Salta tra i segnali'][part.kind]
    this.objective=this.cursor>=this.notes.length?'Ultime battute':part.target?title+'　'+part.progress+'/'+part.target+(part.progress===part.target?' ✓':''):verbs[s.n-1]
    this.miss=Math.max(0,this.miss-dt);this.win=Math.max(0,this.win-dt)
    const key=s.keys
    let dx=+key.has('right')-+key.has('left'),dy=+key.has('down')-+key.has('up')
    if(dx||dy)s.auto=false
    if(key.has('fire'))s.fire()
    if(s.auto){
      dx=limit((guide-s.x)*.1,-1,1)
      for(let j=this.cursor;j<this.notes.length;j++){
        const note=this.notes[j],ahead=note.at-now
        if(note.used||ahead<-.1)continue
        if(ahead>1.45)break
        if(s.air)dy=limit((note.y+31-s.y)*.07,-1,1)
        if(note.danger&&ahead<.38)s.fire()
        if(!s.air&&note.y===apex&&ahead<.56&&ahead>.16)s.jump()
        break
      }
    }
    s.x=limit(s.x+dx*dt*219,66,312)
    if(s.air)s.y=limit(s.y+dy*dt*268,129,306)
    else{
      if(key.has('up')&&s.ground)s.jump()
      s.vy+=dt*885;s.y+=s.vy*dt;s.ground=false
      if(s.y>=floor){s.y=floor;s.vy=0;s.ground=true}
    }
    s.scroll=470-470*cos(now*.064)
    if(!audio?.seeking&&!audio?.paused){
      for(let j=this.cursor;j<this.notes.length;j++){
        const note=this.notes[j],x=guide+(note.at-now)*this.speed
        if(x>420)break
        if(!note.used&&x<s.x-25){
          if(!note.danger)this.combo=0
          note.used=true
        }
        if(!note.used)this.resolve(s,note,x)
        if(note.used&&j===this.cursor)this.cursor++
      }
    }
    for(const p of s.dust){
      p.age+=dt;p.x+=(p.vx-55)*dt;p.y+=p.vy*dt;p.vy+=180*dt
    }
    s.dust=s.dust.filter(p=>p.age<p.life)
  }

  paint(s:Stage,t:number,reduce:boolean){
    const c=s.c,sc=s.sound.score,accent=s.accent
    const clock=Math.max(0,this.clock), beat=reduce?0:Math.max(s.sound.beat,sc.pulse)
    const shift=reduce?0:round(clock*this.speed)
    const x=round(s.x),y=round(s.y-31),air=s.air
    c.save()
    this.sequence.paint(s,reduce)
    chorus(s,reduce)
    // The thin horizon and moving guide lights leave the chapter art visible.
    if(!air){
      s.rect(0,floor,640,18,ink)
      s.rect(0,floor,640,3,accent)
      for(let j=0;j<21;j++){
        const xx=j*32-shift%32
        s.rect(xx,floor+4,30,7,'#355579')
        s.rect(xx+2,floor+5,18,3,accent+'80')
        s.rect(xx+21,floor+5,6,3,beat>.2?light:'#13243f')
      }
    }else{
      for(let j=0;j<3;j++)for(let m=0;m<13;m++)
        s.rect(m*54-shift%54,128+70*j,13,1,accent+'72')
    }
    if(this.sequence.active){
      const label={magnet:'ATTRAZIONE',blast:'ONDA D’URTO',shield:'SCUDO',double:'PUNTI ×2'}[this.sequence.power||'double']
      s.label(label,331,313,10,accent)
      s.rect(281,319,100,2,'#19152c')
      s.rect(281,319,100*this.sequence.remaining,2,accent)
    }
    for(let i=0;i<38;i++){
      const u=(i*173-shift*(i%3+1)*.32)%700
      s.rect((u+700)%700-28,95+(i*79)%196,3+i%7+beat*6,1,accent+'82')
    }
    // A graduated hit line and dashes beneath upcoming objects communicate
    // both height and arrival time without covering the player's silhouette.
    for(let j=92;j<296;j+=9)s.rect(guide-1,j,2,4,accent+'88')
    for(let j=0;j<5;j++)s.rect(guide-8+j*2,88+j*2,17-j*4,2,light)
    s.glow(guide,floor,24+beat*12,accent)
    s.rect(guide-15,floor,31,3,light)
    for(let j=this.cursor;j<this.notes.length;j++){
      const note=this.notes[j]
      if(note.used)continue
      const u=round(guide+(note.at-clock)*this.speed),v=note.y
      if(u>680)break
      if(u< -24)continue
      const tone=note.danger?red:note.star?gold:accent
      s.glow(u,v,25+beat*12,tone)
      s.rect(u-7,floor-3,15,3,tone)
      if(note.danger){
        sprite(c,'enemy',u,v+15,t,'walk',true,.75)
        s.rect(u-2,v-33,4,7,red);s.rect(u-2,v-24,4,3,light)
        s.rect(u+20,v-3,18,2,red);s.rect(u+24,v+2,9,2,red)
      }else{
        if(note.star){
          for(let a=0;a<24;a++){
            const angle=PI*a/12+(reduce?0:clock*1.6)
            s.rect(u+21*cos(angle)-1,v+21*sin(angle)-1,3,3,a%3?gold:light)
          }
        }
        relic(c,s.n>3?s.n+1:s.n,u,v,t,beat,reduce?0:s.sound.mid)
        if(!air&&v===apex){
          s.rect(u-14,v+28,28,2,accent);s.rect(u-8,v+31,16,2,light)
        }
      }
    }
    if(!air){
      const size=round(22-(floor-s.y)*.085)
      s.rect(x-size,floor-2,size*2,4,ink+'bf')
    }else if(!reduce){
      for(let j=0;j<7;j++){
        const w=(clock*132+j*17)%90
        s.rect(x-31-w,y+sin(j*3.1+w*.12)*7,8+beat*7,2,j%2?light:accent)
      }
    }
    if(s.attack>0){
      const radius=99-(s.attack/.19)*46
      for(let j=-13;j<=13;j++){
        s.rect(x+cos(j*.074)*radius,y+sin(j*.074)*radius*.84,4,4,j%3?accent:light)
      }
      s.glow(x+46,y,54,accent)
    }
    const pose=s.hurt>.55?'hit':s.attack?'attack':air?'idle':s.ground?'walk':'jump'
    sprite(c,air?'ship':s.n===14?'terra':'capa',x,s.y,t,pose,false,air?1.14:1)
    if(!reduce){
      for(const p of s.dust)s.rect(p.x,p.y,3,3,p.color)
      if(this.miss>0)s.rect(0,0,640,360,'#ff453418')
    }
    if(s.duration>0)s.label(s.pop,s.popX,Math.max(92,s.popY-38+s.duration*17),12,this.miss>0?red:light)
    // Progress is local to the current musical phrase. Missing a bonus
    // never resets the music or the chapter.
    const part=this.parts[this.section]
    if(part?.target){
      const w=104
      s.rect(510,82,w+4,9,ink)
      s.rect(512,84,w,5,'#40516d')
      s.rect(512,84,w*part.progress/part.target,5,part.progress===part.target?gold:accent)
      s.label(this.win>0?'BONUS +500':'SEZ. '+(this.section+1)+' / '+this.parts.length,564,76,10,this.win>0?gold:light)
    }
    c.restore()
  }
}
