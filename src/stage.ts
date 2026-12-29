import {portrait,comicAct,respond} from './troupe'
import {performanceAt} from './acting'
import {chorus} from './chorus'
import {Concert} from './concert'
import {horizon} from './horizon'
import {relic,speaker} from './relics'
import {backdrop} from './backdrop'
import {sprite} from './sprites'
import {comic} from './comic'
import type {Sound} from './audio'

export const fly=(n:number)=>[1,7,8,12,13].includes(n)
export type Phase='roam'|'concert'|'boss'|'clear'|'done'
export type Save={mask:number,phase:Phase,at?:number,points?:number,pages?:number,entered?:number}
export const fresh=():Save=>({mask:0,phase:'roam'})
export const clamp=(n:number,l:number,h:number)=>Math.max(l,Math.min(h,n))
export const pad=(n:number)=>('0'+n).slice(-2)
export const palette=['#ffe778','#95ffc3','#fff191','#ffa88f','#9afaff','#ffdf99','#e7fa79','#a1fff1','#ffe58c','#a5feff','#fea9e5','#f8ca87','#70ecff','#ffdb95']
const {abs,sin,cos,round}=Math
const TAU=Math.PI*2
type Particle={x:number,y:number,vx:number,vy:number,age:number,life:number,color:string}
type Shot={x:number,y:number,vx:number,vy:number,evil:boolean}
export class Stage{
  concert=new Concert()
  x=54;y=304;vy=0;ground=true;scroll=0;face=false;time=0;auto=false;walk=false
  hp=5;enemyHp=6;hit=0;hurt=0;cool=0;attack=0;enemyCool=.95
  shots:Shot[]=[];dust:Particle[]=[];pop='';duration=0;popX=0;popY=0
  art:Record<string,HTMLImageElement>={}
  keys=new Set<string>()
  n=1;run=fresh();speed=0
  constructor(public c:CanvasRenderingContext2D,public sound:Sound,public event:(type:string)=>void){}
  get data(){return comic[this.n-1]}
  get air(){return fly(this.n)}
  get accent(){return palette[this.n-1]}
  spot(i:number){
    const x=310+i*373+round(sin(this.n*2+i)*54)
    const y=this.air?151+round(sin(this.n+i*2)*76):304-54-((this.n*13+i*29)%50)
    return {x,y}
  }
  load(n:number,save:Save){
    this.n=n;this.run=save
    this.reset()
  }
  reset(){
    this.keys.clear()
    this.x=this.run.phase==='boss'?1060:this.run.phase==='clear'?1280:64
    this.y=this.air?(this.run.phase==='roam'?264:210):304
    this.ground=!this.air;this.auto=this.walk=this.face=false;this.vy=0
    this.hit=this.hurt=this.cool=this.attack=this.duration=0
    this.enemyCool=1.35;this.hp=5;this.enemyHp=this.n===11?8:6
    this.shots=[];this.dust=[];this.scroll=clamp(this.x-215,0,940)
    if(this.run.phase==='concert')this.concert.reset(this)
  }
  get goal(){
    if(this.run.phase==='clear')return {x:1502,y:this.air?194:304}
    for(let i=0;i<3;i++)if(!(this.run.mask&(1<<i)))return this.spot(i)
    return {x:1330,y:this.air?214:304}
  }
  jump(){
    if(!this.air&&this.ground){this.vy=-477;this.ground=false;this.sound.fx('up')}
  }
  burst(x:number,y:number,color:string,label:string){
    this.pop=label;this.duration=.59;this.popX=x;this.popY=y
    for(let i=0;i<20;i++)this.dust.push({x,y,vx:sin(i*2.7)*115,vy:cos(i*2.7)*96-38,age:0,life:.32+(i%5)*.084,color})
  }
  get orbit(){return this.sound.score?.data?this.sound.clock:this.time}
  get bossY(){return (this.air?190:270)+sin(this.orbit*2.5)*23-(this.sound.score?.pulse||0)*6}
  obstacle(i:number){return this.air?185+sin(this.orbit*2+i)*83:287-(this.sound.score?.pulse||0)*9}
  fire(){
    if(this.cool>0)return
    this.cool=.24;this.attack=.19;this.sound.fx('blast')
    if(this.run.phase==='concert')return
    const y=this.y-32,delta=this.run.phase==='boss'?this.bossY-36-y:0
    const a=this.run.phase==='boss'?Math.atan2(delta,1410-this.x):this.face?Math.PI:0
    this.shots.push({x:this.x,y,vx:cos(a)*615,vy:sin(a)*615,evil:false})
  }
  use(){
    if(this.run.phase==='concert'){this.auto=!this.auto;return}
    if(this.run.phase==='boss'){this.fire();return}
    const target=this.goal
    if(this.run.mask===7&&abs(this.x-target.x)<87&&abs(this.y-target.y)<85){
      this.auto=false
      this.event(this.run.phase==='clear'?'exit':'talk')
    }else this.auto=!this.auto
  }
  damage(){
    if(this.hurt>0)return
    this.hurt=1.22;this.hp--
    this.burst(this.x,this.y-32,'#ff815e','OUCH!')
    this.sound.fx('hit')
    if(this.hp===0){this.reset();this.event('retry')}
  }
  tick(dt:number){
    const a=this.air, boss=this.run.phase==='boss', k=this.keys
    this.time+=dt
    for(const v of ['hit','hurt','cool','attack','duration'] as const)this[v]=Math.max(0,this[v]-dt)
    if(this.run.phase==='concert'){
      if(this.sound.song?.ended){this.event('lastNote');return}
      this.concert.tick(this,dt)
      return
    }
    let dx=+k.has('right')-+k.has('left'),dy=+k.has('down')-+k.has('up')
    if(dx||dy)this.auto=false
    const to=this.goal
    if(!boss&&this.auto){
      const diff=to.x-this.x
      dx=abs(diff)>4?Math.sign(diff):0
      if(a)dy=clamp((to.y-this.y)*.07,-1,1)
      if(!a&&abs(diff)<135&&this.run.mask!==7&&this.y>to.y+5)this.jump()
      if(this.run.mask===7&&abs(diff)<50&&abs(this.y-to.y)<78){this.use();return}
    }
    if(!a&&k.has('up')&&this.ground)this.jump()
    if(k.has('fire'))this.fire()
    this.walk=!!dx
    if(dx)this.face=dx<0
    if(boss)this.face=false
    this.x=clamp(this.x+dx*dt*(this.auto?362:242),boss?965:24,boss?1310:1548)
    const oldY=this.y
    if(a)this.y=clamp(this.y+dy*dt*274,104,300)
    else{
      this.vy+=dt*885
      this.y+=this.vy*dt
      this.ground=false
      let level=304
      if(!boss)for(let i=0;i<3;i++){
        const s=this.spot(i)
        if(abs(this.x-s.x)<85&&oldY<=s.y+.1&&this.vy>=0)level=Math.min(level,s.y)
      }
      if(this.y>=level){this.y=level;this.vy=0;this.ground=true}
    }
    this.scroll=boss?940:clamp(this.x-210,0,940)
    if(!boss&&this.run.phase==='roam'){
      for(let i=0;i<3;i++){
        const p=this.spot(i)
        if(!(this.run.mask&(1<<i))&&abs(this.x-p.x)<39&&abs(this.y-p.y)<52){
          this.run.mask|=1<<i;this.sound.fx('pick');this.burst(p.x,p.y-32,this.accent,'PING!')
          this.event('pick')
        }
        const X=p.x+161,Y=this.obstacle(i)
        if(abs(X-this.x)<27&&abs(Y-this.y+24)<27&&!(this.run.mask===7&&i===2))this.damage()
      }
    }
    if(!boss&&this.run.mask===7&&abs(this.goal.x-this.x)<40&&abs(this.goal.y-this.y)<78){this.auto=false;this.event(this.run.phase==='clear'?'exit':'talk');return}
    if(boss){
      this.enemyCool-=dt
      if(this.enemyCool<0){
        const sc=this.sound.score
        this.enemyCool=sc?.data&&sc.bpm>0?clamp((2-sc.phase)*60/sc.bpm,.8,1.55):1.45-this.n*.027
        for(let i=0;i<(this.n>=9?2:1);i++){
          const angle=Math.atan2(this.y-28-(this.bossY-30),this.x-1410)+i*.28
          this.shots.push({x:1410,y:this.bossY-30,vx:cos(angle)*188,vy:sin(angle)*188,evil:true})
        }
      }
    }
    for(const shot of this.shots){
      shot.x+=shot.vx*dt;shot.y+=shot.vy*dt
      if(shot.evil&&Math.hypot(shot.x-this.x,shot.y-this.y+32)<28){shot.x=-400;this.damage()}
      if(!shot.evil&&boss&&Math.hypot(shot.x-1410,shot.y-this.bossY+38)<63){
        shot.x=-400;this.hit=.17;this.enemyHp--;this.sound.fx('hit');this.burst(1410,this.bossY-61,'#ffe57d',this.enemyHp?'KRAK!':'BOOM!')
        if(this.enemyHp<=0){this.event('win');return}
      }
    }
    this.shots=this.shots.filter(p=>p.x>-80&&p.x<1670&&p.y>-40&&p.y<400)
    for(const p of this.dust){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt}
    this.dust=this.dust.filter(p=>p.age<p.life)
  }
  rect(x:number,y:number,w:number,h:number,color:string){
    const c=this.c;c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))
  }
  label(text:string,x:number,y:number,size=11,color='#fff4c8'){
    const c=this.c;c.font='bold '+size+'px monospace';c.textAlign='center'
    c.fillStyle='#140d26';c.fillText(text,round(x)+1,round(y)+2);c.fillStyle=color;c.fillText(text,round(x),round(y))
  }
  glow(x:number,y:number,r:number,color:string){
    const c=this.c
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color+'96');g.addColorStop(1,color+'00')
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  paint(t:number,mode:string,elapsed:number,reduce:boolean,line=''){
    const c=this.c,s=this.sound,n=this.n,a=this.air,hero=mode==='menu'||mode==='levels'
    if(s.song&&mode==='play')t=s.clock+(reduce?0:s.beat*.078+s.mid*.12)
    const sc=s.score,voice=sc.data?sc.voice:s.mid
    const k=reduce?t*.23:t
    const boss=this.run.phase==='boss',scroll=hero?150+sin(k*.15)*99:this.scroll
    const bass=reduce?0:Math.min(1,s.bass+s.beat*.4)
    c.save()
    c.imageSmoothingEnabled=false
    c.fillStyle='#100e29';c.fillRect(0,0,640,360)
    if(!reduce&&mode==='play'&&sc.data)c.translate(0,round(-1.5*sc.pulse-sc.turn*2))
    if(!reduce&&this.hurt>.94&&mode==='play')c.translate(round(sin(t*97)*2),round(cos(t*82)*2))
    c.save()
    const film=['intro','dialog','alarm','outro','ending','broadcast'].includes(mode)
    const plate=this.art[hero?'cover':n===1?'menu':'scene'+(n>3?n+1:n)]
    if(film&&n===13)horizon(c,k,reduce)
    else if((hero||film)&&plate?.complete&&plate.naturalWidth){
      const offset=round((reduce?0:sin(k*.23))*6)
      const w=round(650+(hero?6:14)+(reduce?0:bass*9))
      // Keep within the coloured field of the cavern panel.
      const inset=n===4&&!hero?84:6
      const sw=plate.naturalWidth-2*inset,sh=round(sw*9/16)
      c.drawImage(plate,inset,round((plate.naturalHeight-sh)/2),sw,sh,round(320-w/2)+offset,round(180-w*9/32),w,round(w*9/16))
    }else backdrop(c,n,k,round(scroll),bass,s.mid,s.high)
    c.restore()
    for(let i=0;i<46;i++){
      const x=((i*103+1900-scroll*.26-k*(3+i%6))%640+640)%640
      const y=30+(i*113+sin(k+i)*12)%267
      const w=(i%4===0?2:1)+bass*1.6
      this.rect(x,y-bass*12,w+s.high*4,w+s.high*3,i%4?'#fffbd288':'#fffdea')
    }
    if(mode==='broadcast'&&sc.cut){
      const offset=s.clock-sc.cut.start
      const view=reduce?0:Math.floor(offset/2.1)%2
      const x=round((view?221:416)+(reduce?0:16*sin(offset*.8)))
      this.rect(0,0,640,360,'#0b153447')
      this.rect(0,0,640,20,'#060c1c')
      this.rect(0,312,640,48,'#060c1c')
      this.glow(x,178,132+voice*60,this.accent)
      if(sc.cut.actor==='speaker')speaker(c,x,164,k,voice,2.4)
      else if((sc.cut.actor!=='capa'&&sc.cut.actor!=='captain')||!s.showSingers||s.song?.error)sprite(c,sc.cut.actor,x,sc.cut.actor==='ship'?203:260,k,'talk',!view,sc.cut.actor==='ship'?2.65:view?3.7:2.9,voice)
      for(let j=0;j<52;j++){
        const h=round((2+voice*38)*(1+sin(j*3.14/5+t*12))*.47)
        this.rect((view?352:65)+j*4,160-h,3,1+2*h,this.accent)
      }
      chorus(this,reduce,!view)
      c.restore();return
    }
    if(hero){c.restore();return}
    if(mode==='play'&&this.run.phase!=='concert')chorus(this,reduce)
    if(this.run.phase==='concert'&&!film){
      this.concert.paint(this,t,reduce)
      c.restore()
      return
    }
    if(!film){
    c.save()
    c.translate(-round(scroll),0)
    if(!boss){
      for(let i=0;i<3;i++){
        const {x,y}=this.spot(i)
        if(!a){
          this.rect(x-81,y,162,15,'#201833')
          for(let j=0;j<9;j++){
            this.rect(x-80+j*18,y,17,5,this.accent)
            this.rect(x-80+j*18,y-1,16,-bass*(2+5*cos(k*8+j)**2),this.accent+'ac')
            this.rect(x-80+j*18,y+6,17,5,'#78657e')
          }
        }
        if(!(this.run.mask&(1<<i))){
          const cy=y-31+round(sin(k*3+i)*4)
          this.glow(x,cy,32+bass*9,this.accent)
          relic(c,n>3?n+1:n,x,cy,k,bass,reduce?0:s.mid)
          this.label(pad(i+1),x,cy-21)
        }
        if(this.run.phase==='roam'&&!(this.run.mask===7&&i===2)){
          const X=x+161,Y=this.obstacle(i)
          sprite(c,'enemy',X,Y+15,t,'walk',true,.66)
        }
      }
      const gate=1502,gy=a?192:270
      this.glow(gate,gy,76+bass*22,this.accent)
      for(let j=0;j<28;j++){
        const r=j/28*TAU+k*.79
        this.rect(gate+cos(r)*33,gy+sin(r)*50,4,6,this.run.phase==='clear'?this.accent:'#ef957e99')
      }
      if(this.run.phase==='clear')this.label('VARCO',gate,gy-65)
      if(n===13)speaker(c,1330,190,k,s.mid,1.05)
      else sprite(c,this.data.ally,1330,a?216+sin(k)*5:304,t,mode==='dialog'?'talk':'idle',true,1.15)
      this.label(this.run.mask===7?'!':'…',1330,a?133:202,17)
    }else{
      this.glow(1410,this.bossY-54,110,'#ff394b')
      sprite(c,this.data.foe||'enemy',1410,this.bossY+20,t,this.hit?'hit':'attack',true,1.7)
      this.label(this.data.foe.toUpperCase(),1410,85,12)
      for(let i=0;i<this.enemyHp;i++)this.rect(1364+i*13,91,11,6,'#ff5b50')
    }
    if(this.hurt===0||reduce||Math.floor(this.hurt*8)%2===0){
      if(s.song&&sc.data&&!reduce){
        this.glow(this.x,this.y-31,22+28*sc.age+23*sc.pulse,this.accent)
        if(sc.age>.05)for(let j=0;j<16;j++){
          const r=20+42*(1-sc.age),q=j*TAU/16+k*.45
          this.rect(this.x+r*cos(q),this.y-30+r*sin(q),2,3,this.accent)
        }
      }
      const pose=this.attack?'attack':this.hurt>.97?'hit':!a&&!this.ground?'jump':this.walk?'walk':'idle'
      sprite(c,a?'ship':n===14?'terra':'capa',round(this.x),round(this.y),t+s.mid*.12,pose,this.face,a?1.18:1)
    }
    for(const b of this.shots){
      this.glow(b.x,b.y,23,b.evil?'#ff433c':'#67edff')
      this.rect(b.x-6,b.y-3,13,6,b.evil?'#ff6458':'#fff5b2')
      this.rect(b.x-8,b.y,16,1,'#ffffff')
    }
    for(const d of this.dust)this.rect(d.x,d.y,3+2*bass,3+2*bass,d.color)
    if(this.duration>0)this.label(this.pop,this.popX,this.popY-35+this.duration*28,18,this.accent)
    if(mode==='play'&&!reduce&&s.hit>.6&&this.duration===0)this.label('TIK!',this.x+24,this.y-61,10)
    if(mode==='play'&&!boss){
      const g=this.goal
      if(g.x>scroll+605||g.x<scroll+36)this.label((g.x>scroll+605?'▶':'◀')+' '+Math.round(abs(g.x-this.x)/10),scroll+(g.x>scroll+605?591:48),144,13)
    }
    c.restore()
    }
    if(film){
      const p=reduce?1:clamp(elapsed/.55,0,1)
      const id=mode==='outro'&&n===14?'yanuhk':mode==='outro'&&n===12?'pearl':mode==='alarm'?this.data.foe:mode==='intro'?(n===1||n===14?'terra':'capa'):mode==='ending'?'terra':this.data.ally
      this.rect(0,0,640,18,'#100d21');this.rect(0,340,640,20,'#100d21')
      this.glow(456,190,158+bass*24,this.accent)
      const active=!!(s.song&&!s.song.ended&&!s.song.error&&s.id===n&&!s.urls[n]&&s.showSingers)
      const who=id||'capa'
      const face=active?respond(who,n,performanceAt(n,s.clock,sc.phase,voice,sc.pulse,reduce),sc.phase,voice,reduce):comicAct(who,n,elapsed,line,mode,reduce)
      if(id==='speaker')speaker(c,455,159,k,s.mid,2.4)
      else if(!portrait(c,who,round(452+(1-p)**2*200),141,mode==='alarm'?201:184,face,reduce,who==='terra'||who==='capa'))
        sprite(c,who,round(455+(1-p)**2*200),234+sin(k*2)*3,t,mode==='alarm'?'attack':'talk',true,2.45,voice)
      if(mode==='dialog'&&id!=='capa')sprite(c,n===14?'terra':'capa',113,229,t,'idle',false,2.42)
      if(mode==='outro'&&n===2)sprite(c,'idea',165,207+sin(k*3)*6,t,'talk',false,2.6)
      if(mode==='outro'&&n===4)sprite(c,'magmarana',160,230,t,'attack',false,2.8)
      if(mode==='outro'&&n===8)sprite(c,'blond',130,232,t,'talk',false,2.4)
      if(mode==='outro'&&n===14)sprite(c,'terra',148,231,t,'talk',false,2.5)
      if(mode==='ending')for(let j=0;j<5;j++)sprite(c,'pearl',round(191+100*cos(k*.55+j*1.25)),round(166+41*sin(k*.55+j*1.25)),t+j,'idle',false,.7)
      if(mode==='intro'&&n===1||mode==='ending')this.rect(0,0,640,360,'#eda55a24')
      if(!reduce&&elapsed<.5)for(let i=0;i<18;i++)this.rect(0,i*20,clamp((1-elapsed*2)*810-i*9,0,640),20,'#170f25')
    }
    c.restore()
  }
}
