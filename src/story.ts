import {panelMood} from './panelActing'
import {comicAct,portrait,respond} from './troupe'
import {performanceAt} from './acting'
import {players,realId} from './ensemble'
import {cameos} from './cameos'
import {storyA} from './storyA'
import {storyB} from './storyB'
import {storyC} from './storyC'
import type {Stage} from './stage'
import {sprite} from './sprites'
import {speaker} from './relics'

export const cast:Record<string,string>={capa:'Cosmonauta',terra:'Michele',idea:'Idea',darktar:'Darktar',magmarana:'Magmarana',frog:'Magmarana',pater:'Pater',blond:'Il Biondo',yanuhk:'Yanùhk',captain:'Capitan Fumetto',empedocle:'Empedocle',speaker:'Universo',soldier:'Soldato matita',matita:'Soldato matita',ozmoroth:'Ozmoroth',pearl:'Perla',perla:'Perla',ship:'Airstream',enemy:'Catrame'}
const colors={
  stage:['#361447','#ec543b','#ffe398'],orbit:['#090c33','#274f9d','#65fbff'],
  magma:['#3b0f3e','#bf1954','#ffcb59'],ink:['#100c24','#482752','#d49bd8'],
  paper:['#43213d','#e69f52','#fff9d6'],storm:['#180c36','#3a2a82','#bba8ff'],
  light:['#052a4d','#238693','#fffcaa'],echo:['#360d46','#932867','#f694cf'],
  waves:['#092a4a','#125aa3','#a0fdff'],time:['#281435','#c67434','#ffdf9a'],
  pearl:['#281441','#b4546f','#ffecc3'],signal:['#081538','#1c7586','#9bf8cf']
} as const
export type Motif=keyof typeof colors
export type Panel=readonly [number,string,Motif,string,string]
export const chapters:readonly (readonly Panel[])[]=[...storyA,...storyB,...storyC]
const {sin,cos,round,abs,min,max,PI}=Math
const TAU=2*PI
const loop=(x:number,r:number)=>(x%r+r)%r
type C=CanvasRenderingContext2D
// Page turns land on real attacks. Prefer nearby phrase boundaries and keep
// at least half the nominal interval between consecutive turns.
export function pageTimes(duration:number,beats:number[],sections:number[],start=0){
  const first=min(duration*.2,max(0,start))
  const span=(duration-first)/8
  const closest=(xs:number[],x:number,window:number)=>{
    let best=x,dist=window
    for(const v of xs){if(v>x+window)break;if(abs(v-x)<dist){best=v;dist=abs(v-x)}}
    return best
  }
  return Array.from({length:8},(_,i)=>{
    if(!i)return 0
    const target=first+i*span
    const part=closest(sections,target,span*.21)
    return closest(beats,part,min(1,span*.035))
  })
}
export class Sequence{
  index=0
  next=0
  times:number[]=[]
  private scored=false
  private pending=-1
  private fired=-1
  private origin=0
  private delay=0
  private mark=0
  private page?:Panel
  private time=0
  reset(){
    this.times=[];this.index=0;this.next=0;this.page=undefined
    this.pending=this.fired=-1;this.origin=this.time=this.delay=this.mark=0
    this.scored=false
  }
  get active(){return !!this.page&&this.fired>=0&&this.time>=this.fired&&this.time<this.fired+this.delay}
  get action(){return this.page?.[2]}
  get queued(){return this.pending>=0}
  get status(){return this.mark}
  get panel(){return this.page}
  get elapsed(){return this.time-this.origin}
  get remaining(){return this.active?1-this.age/this.delay:0}
  get age(){return this.time-this.fired}
  trigger(s:Stage){
    if(!this.page||this.queued||this.mark||s.sound.song?.paused||s.sound.song?.ended)return
    const now=s.sound.song?.currentTime??0,sc=s.sound.score
    const next=sc.data?.beats.find(t=>t>=now)
    const at=next!==undefined&&next<now+.64&&next<this.next-.05?next:now
    this.pending=at
  }
  update(s:Stage){
    const audio=s.sound.song
    if(!audio||audio.seeking||audio.ended||!Number.isFinite(audio.duration))return
    const t=audio.currentTime,sc=s.sound.score.data
    if(!this.times.length||this.scored!==!!sc){
      this.scored=!!sc
      this.times=pageTimes(audio.duration,sc?.beats??[],sc?.sections??[],s.run.entered)
    }
    const idx=this.times.reduce((j,x,i)=>x<=t?i:j,0)
    if(!this.page||this.index!==idx||t<this.time-.08){
      this.page=chapters[s.n-1][idx]
      this.index=idx;this.origin=t;this.next=this.times[idx+1]??audio.duration
      this.pending=this.fired=-1
      this.mark=((s.run.pages||0)>>idx)&1
    }
    this.time=t
    if(s.auto&&!this.mark&&!this.queued&&this.elapsed>3.5&&!s.sound.score.cut)this.trigger(s)
    if(this.pending>=0&&t>=this.pending){
      this.pending=-1
      this.mark=1;this.fired=t
      this.delay=min(5,max(2.5,6*60/(sc?.bpm||90)))
      s.run.pages=(s.run.pages||0)|(1<<idx)
      s.concert.points+=250
      s.sound.fx('warp')
      s.burst(s.x,s.y-24,colors[this.page[2]][2],'+250')
      s.event('page')
    }
  }
  // Powers affect the playable lane only. They never alter the audio transport.
  get power(){
    if(!this.active)return ''
    switch(this.action){
      case 'orbit':case 'light':case 'pearl':return 'magnet'
      case 'magma':case 'ink':case 'storm':return 'blast'
      case 'paper':case 'signal':case 'time':return 'shield'
      default:return 'double'
    }
  }
  paint(s:Stage,reduce:boolean){
    if(!this.active||!this.page)return
    const c=s.c,sc=s.sound.score,k=this.age
    const a=colors[this.page[2]][2],r=min(1,k*6,(this.delay-k)*3)
    const x=round(s.x),y=round(s.y-31)
    c.save()
    c.globalAlpha=r
    if(!reduce){
      c.save()
      c.globalAlpha=r*.72
      c.translate(0,40)
      c.scale(4,3.4)
      detail(c,this.page[2],this.time,sc.pulse,s.sound.high,sc.voice)
      c.restore()
      for(let j=0;j<52;j++){
        const angle=j/52*TAU+k*.55
        const length=(this.power==='magnet'?89-54*loop(k,1):52)+sc.pulse*8+9*sin(angle*5+k*5)
        s.rect(x+length*cos(angle),y+length*sin(angle),3,3,j%3?a:'#fff6ca')
      }
      // A slanted panel breaks into the scene for the first two beats.
      const slide=1-min(1,k*6,max(0,2.4-k)*4)
      if(slide<1&&!s.sound.showSingers){
        c.save();c.translate(round(420+230*slide),91)
        c.beginPath();c.moveTo(28,0);c.lineTo(220,0);c.lineTo(220,137);c.lineTo(0,137);c.closePath()
        c.clip()
        c.scale(1.38,1.72)
        paintStory(c,this.page,this.time,false,sc.pulse,sc.voice,s.sound.high,true)
        c.restore()
      }
    }
    c.restore()
  }
}

function detail(c:C,key:Motif,t:number,b:number,h:number,v:number){
  const [,tone,lit]=colors[key]
  const rect=(x:number,y:number,w:number,z:number,col:string)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(z))}
  const ring=(x:number,y:number,r:number,ratio:number,col:string)=>{
    for(let i=0;i<64;i++){const a=i*TAU/64;rect(x+r*cos(a),y+ratio*r*sin(a),2,1,col)}
  }
  if(key==='stage'){
    for(let j=0;j<7;j++){
      const origin=j*28-3
      for(let i=0;i<18;i++)rect(origin+i*1.6*sin(t*2+j)-i*.33,i*4,1+i*.7,4,tone+'66')
      rect(origin-3,1,6,3,lit)
    }
    for(let i=0;i<20;i++)rect(i*8,79,6,-5-abs(sin(t*4+i))*9-b*11,lit)
  }else if(key==='orbit'){
    for(let j=0;j<3;j++)ring(81,41,26+j*17,.39,lit+'8c')
    for(let j=0;j<5;j++){
      const a=t*(.35+j*.16)+j*2,r=25+j%3*17
      rect(80+r*cos(a),41+r*.39*sin(a),3+j,3+j,j%2?tone:lit)
    }
  }else if(key==='magma'||key==='ink'){
    const hot=key==='magma'
    for(let j=0;j<40;j++){
      const x=j*4,height=5+9*b+6*sin(3*t+j*.32)+4*sin(t*6-j*.68)
      rect(x,hot?80:0,4,(hot?-1:1)*(height+6),tone)
      const k=loop(t*(12+j%7)+j*123.8,53)
      rect(x+cos(t+j)*3,hot?77-k:5+k,2,(hot?-1:1)*(j%6+1),lit)
    }
  }else if(key==='paper'){
    for(let i=0;i<19;i++){
      const x=loop(i*49-t*34,184)-12,y=loop(i*33+t*9,88)-6
      const w=2+abs(9*cos(t*4+i))
      rect(x,y,w,8,lit);rect(x+1,y+2,w*.68,1,tone);rect(x+1,y+4,w*.45,1,tone)
    }
  }else if(key==='storm'){
    for(let j=0;j<5;j++){
      const s=Math.floor(t*4)+j*51
      for(let i=0;i<29;i++){
        const x=18+j*35+sin(i*.46+s)*7+cos(i*.9)*3
        rect(x,3*i,4,3,tone);if(b>.16||j%3===0)rect(x,3*i,2,2,lit)
      }
    }
  }else if(key==='light'||key==='pearl'){
    for(let j=0;j<32;j++){
      const a=TAU*j/32+t*.24
      for(let k=0;k<8;k++){
        const r=loop(k*7+t*(24+11*h),56)+12+9*b
        rect(80+cos(a)*r*1.5,38+sin(a)*r,2,2,j%2?lit:tone)
      }
    }
    if(key==='pearl')ring(79,37,29+3*b,1,lit)
  }else if(key==='echo'){
    for(let j=0;j<6;j++)ring(79,40,loop(j*12+t*21,72),.8,j%2?lit:tone)
  }else if(key==='waves'){
    for(let j=0;j<6;j++)for(let x=0;x<160;x+=3)
      rect(x,40+j*7+sin(x*.08+t*2+j*.6)*(4+7*b),3,3,j%2?tone:lit)
  }else if(key==='time'){
    for(let j=0;j<3;j++){
      const x=26+j*52
      ring(x,39,23,1,lit)
      for(let i=0;i<19;i++)rect(x+sin(t*(1+j)+j)*i,39-cos(t*(1+j)+j)*i,2,2,lit)
    }
  }else{
    for(let j=0;j<53;j++){
      const r=2+(3+v*15+7*b)*abs(sin(j*.48+t*5))
      rect(j*3,40-r,2,r*2,lit)
      if(j%8===0)rect(j*3,18,1,44,tone)
    }
  }
}

export function paintStory(c:C,p:Panel,t:number,reduced=false,beat=0,voice=0,high=0,act=false,track=0,phase=0){
  const [page,actor,key]=p,[dark,tone,lit]=colors[key]
  const k=reduced?.42:t,b=reduced?0:beat
  c.save();c.imageSmoothingEnabled=false
  c.fillStyle=dark;c.fillRect(0,0,160,80)
  for(let i=0;i<80;i+=2){
    c.globalAlpha=.05+i*.005
    c.fillStyle=tone
    c.fillRect(0,i,160,2)
  }
  c.globalAlpha=1
  for(let j=0;j<64;j++){
    c.fillStyle=j%3?lit+'86':'#fff3da'
    c.fillRect(round(loop(j*79+page*57-k*(4+j%3),160)),(j*13+page)%78,1+(j%8===0?1:0),1)
  }
  c.globalAlpha=.85
  detail(c,key,k,b,reduced?0:high,reduced?.28:voice)
  c.globalAlpha=1
  const extra=cameos[page]||[]
  const flip=extra.length>1?false:page%4===1
  const x=round((extra.length>1?80:extra.length?(flip?114:46):(flip?89:71))+4*sin(k*.94))
  const motion=reduced?0:k
  // Panel close-ups alternate with the full-body action poses. Printed
  // dialogue is articulated locally when no album transport is active.
  const number=1+Math.floor((page-7)/16)
  const intent=panelMood[number-1][Math.floor((page-7)%16/2)]
  const head=(id:string,u:number,w:number)=>{
    if(!players[realId(id)]||act||(!reduced&&(track?k+page*.57:k)%5>3.32))return false
    const a=track?respond(id,track,performanceAt(track,t,phase,voice,b,reduced),phase,voice,reduced)
      :comicAct(id,number,t,p[3],'dialog',reduced,21,intent,id!==actor)
    return portrait(c,id,u,42,w,a,reduced,realId(id)==='capa'?u>80:u<80)
  }
  for(const [j,id] of extra.entries()){
    const x2=extra.length>1?(j?127:33):flip?42:118
    if(!head(id,x2,74))sprite(c,id,x2+round(sin(motion*1.6)*2),77,motion+j*.2,act?'attack':'talk',x2>80,1.04,reduced?0:voice>.08?voice:-1)
  }
  const drift=round(2*sin(k*2)-b*3)
  const pose=reduced?'idle':act?'attack':actor==='ship'?'idle':'talk'
  if(actor==='speaker')speaker(c,x,40,k,reduced?0:voice,1.3)
  else if(!head(actor,x,extra.length?75:83))sprite(c,actor,x,(actor==='ship'?57:actor==='pearl'||actor==='enemy'?61:79)+drift,k,pose,flip,
    ['darktar','pater','ozmoroth','ship','soldier','captain'].includes(actor)?1.05:actor==='pearl'||actor==='enemy'?1.7:actor==='idea'?1.1:1.19,reduced?0:voice>.02?voice:-1)
  c.fillStyle=lit
  for(let j=0;j<4;j++){
    const u=j%2?155:3,y=j>1?75:3
    c.fillRect(u,y,1,j>1?-5:6);c.fillRect(u,y,j%2?-6:7,1)
  }
  c.restore()
}
