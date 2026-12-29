import {performanceAt} from './acting'
import type {Stage} from './stage'
import {soloist} from './soloist'
import {sprite} from './sprites'
import {lyrics,type Phrase} from './lyrics'

type C=CanvasRenderingContext2D
const {round,sin,cos,min,max,floor,PI}=Math
const black='#100e24',white='#fffae5',red='#bc3121'
// Each character sings a response as a visual device. We keep the original mix.
const parts=['manager','frog','idea','darktar','magmarana','captain','soldier','pater','blond','darktar','ozmoroth','idea','castaway','empedocle']
const offsets:Record<string,number>={manager:46,frog:9,idea:44,darktar:54,magmarana:48,captain:51,soldier:42,pater:52,blond:43,ozmoroth:52,castaway:41,empedocle:44}

function find(list:Phrase[]|undefined,t:number){
  if(!list)return
  let l=0,r=list.length
  while(l<r){
    const m=(l+r)>>1
    if(list[m][0]<=t)l=m+1
    else r=m
  }
  if(l>0&&list[l-1][1]>t)return list[l-1]
}

function halo(c:C,x:number,y:number,r:number,color:string,p:number,t:number){
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.arc(0,0,r,0,PI*2)
  c.fillStyle=black+'b0';c.fill()
  c.clip()
  c.fillStyle=color+'2f'
  for(let i=0;i<17;i++){
    c.rotate(PI*2/17)
    c.beginPath();c.moveTo(0,0);c.lineTo(r,-7);c.lineTo(r,5);c.fill()
  }
  c.restore()
  c.fillStyle=color+'aa'
  for(let row=0;row<5;row++)for(let j=0;j<68;j++){
    const a=PI*(j+row*.5)/34+t*.12,d=r-9+row*4+p*3
    const px=x+d*cos(a),py=y+d*sin(a),width=row<3?2:1
    if(row<4||j%2)c.fillRect(round(px),round(py),width,width)
  }
}
function guest(c:C,who:string,y:number,k:number,p:number,v:number,accent:string){
  const x=561,scale=who==='frog'?3.3:who==='darktar'?2.65:2.9
  halo(c,x,y,49,accent,p,k)
  c.save()
  c.beginPath();c.arc(x,y,47,0,2*PI);c.clip()
  sprite(c,who,x,y+offsets[who]*scale,k,'talk',true,scale,v)
  c.restore()
}
const lettering=new Map<string,number[]>()
function bubble(c:C,phrase:Phrase|undefined,word:number,t:number,pulse:number,answer:boolean,accent:string,air:boolean,reduced:boolean){
  const words=phrase?.[2].split(' ')??[]
  const text=words.join(' ')
  c.save()
  const y=air?84:90
  c.translate(325,y)
  c.font='italic 900 17px Arial, sans-serif'
  const metrics=lettering.get(text)??words.map(s=>c.measureText(s).width)
  if(phrase)lettering.set(text,metrics)
  const width=words.length?metrics.reduce((a,b)=>a+b+5,-5):90
  const body=min(275,width),r=max(85,round(body/2)+26),h=air?21:24
  if(answer)c.scale(-1,1)
  function shape(shift:number,tone:string,stroke:number){
    c.save();c.translate(0,shift)
    c.beginPath()
    c.moveTo(-r*.76,h-2)
    c.quadraticCurveTo(-r-3,h-2,-r,0)
    c.quadraticCurveTo(-r+1,-h-4,-r*.45,-h)
    c.quadraticCurveTo(-r*.16,-h-6,0,-h)
    c.quadraticCurveTo(r*.29,-h-5,r*.45,-h)
    c.quadraticCurveTo(r+1,-h-3,r,0)
    c.quadraticCurveTo(r,h+3,r*.48,h)
    c.quadraticCurveTo(0,h+4,-r*.48,h)
    c.lineTo(-r*.63,h)
    c.quadraticCurveTo(-r*.85,h+12,-184,air?44:43)
    c.quadraticCurveTo(-r*.87,h+3,-r*.76,h-2)
    c.closePath()
    c.fillStyle=tone;c.fill()
    c.strokeStyle=black;c.lineWidth=stroke;c.lineJoin='round';c.stroke()
    c.restore()
  }
  shape(4,accent,2)
  shape(0,white,2.5)
  c.fillStyle='#cc674a60'
  for(const s of [-1,1])for(let i=0;i<4;i++)for(let j=-2;j<3;j++)
    c.fillRect(s*(r-5-i*4),4*j+(i%2)*2,i<2?2:1,i<2?2:1)
  if(answer)c.scale(-1,1)
  if(phrase){
    c.scale(body/width,1)
    c.textAlign='left';c.textBaseline='middle'
    let pos=-width/2
    for(const [i,w] of words.entries()){
      const x=round(pos)
      if(i===word){
        c.fillStyle='#ffdc70'
        c.fillRect(x-2,-10,round(metrics[i])+4,20)
        const times=phrase[3],from=times[i],until=times[i+1]??phrase[1]
        const rel=max(0,min(1,(t-from)/max(.01,until-from)))
        c.fillStyle=red
        c.fillRect(x,10,round(metrics[i]),2)
        c.beginPath()
        c.arc(round(x+metrics[i]*(reduced?.5:rel)),reduced?-13:-13-3*sin(rel*PI),3,0,2*PI)
        c.fill()
      }else c.fillStyle=black
      c.fillText(w,x,1)
      pos+=metrics[i]+5
    }
  }else{
    // Instrumental break or an uncertain line. Never substitute invented lyrics.
    for(let i=-1;i<=1;i++){
      const x=29*i,y=round(4+3*sin(i+t*4)-pulse*4)
      c.fillStyle=i?black:red
      c.fillRect(x-5,y,9,5);c.fillRect(x-3,y-1,6,7)
      c.fillRect(x+2,y-14,2,16);c.fillRect(x+3,y-14,6,3);c.fillRect(x+7,y-12,3,4)
    }
  }
  c.restore()
}

export function chorus(s:Stage,reduced:boolean,shotRight?:boolean){
  const c=s.c,a=s.sound,sc=a.score,t=a.clock
  if(!a.song||a.song.ended||a.song.error||!a.showSingers)return
  const k=reduced?0:t,p=reduced?0:sc.pulse||a.beat
  const phrase=!a.urls[s.n]?find(lyrics[s.n],t):undefined
  const word=phrase?max(0,phrase[3].filter(time=>time<=t).length-1):0
  const v=sc.data?sc.voice:a.mid
  const open=min(1,max(0,v-.045)*1.25)
  const act=performanceAt(a.urls[s.n]?0:s.n,t,sc.phase,v,p,reduced)
  if(shotRight!==undefined){
    if(sc.cut?.actor==='capa'){
      const x=shotRight?492:144
      c.save()
      c.translate(x,149)
      c.scale(shotRight?-1.26:1.26,1.26)
      soloist(c,0,0,act,reduced)
      c.restore()
    }
    if(phrase){
      c.save()
      if(sc.cut?.actor==='capa')c.translate(shotRight?-65:65,0)
      bubble(c,phrase,word,t,p,shotRight,s.accent,true,reduced)
      c.restore()
    }
    return
  }
  const bar=sc.data?max(0,sc.bar):floor(t*2)
  const counter=bar%32
  const answering=counter>=24&&counter<32
  const cameo=counter>=21||sc.cut!==undefined
  const x=83+round(3*sin(k*1.6)),y=141+round(4*sin(k*2)-4*p)
  c.save()
  halo(c,x,y,65,s.accent,p,k)
  soloist(c,x,y,act,reduced)
  if(cameo)guest(c,parts[s.n-1],150+round(4*cos(2*k)),k,p,answering?open:open*.56,s.accent)
  bubble(c,phrase,word,phrase?t:k,p,answering,s.accent,s.air,reduced)
  c.restore()
}
