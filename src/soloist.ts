import type {Acting} from './acting'
// Pixel portrait based on the supplied cover and concert panels. Coordinates
// are in the portrait atlas. The curls, eyes, jaw and lips have separate poses.
type Pen=CanvasRenderingContext2D
const {round,cos,sin,PI,floor,max,min}=Math
const black='#0d0a21',deep='#18132b',curl='#28203e',iris='#403052',rim='#71618a'
const skin='#ee965f',peach='#ffc27e',bright='#ffe3a1',cheek='#b55445',shadow='#7f3946'
function layer(){
  const c=document.createElement('canvas')
  c.width=116;c.height=108
  return c
}
const locks=new Map<number,[HTMLCanvasElement,HTMLCanvasElement]>()
const mainCel=layer()
const previews:HTMLCanvasElement[]=[]
function portrait(act:Acting,wind:number,slot:number){
  const cel=slot<0?mainCel:(previews[slot]??=layer())
  const {jaw}=act
  const dst=cel.getContext('2d')!
  let c=dst
  const box=(x:number,y:number,w:number,h:number,tone:string)=>{
    c.fillStyle=tone;c.fillRect(round(x),round(y),round(w),round(h))
  }
  const disc=(x:number,y:number,w:number,h:number,tone:string)=>{
    for(let i=-h;i<=h;i++){
      const dx=round(w*Math.sqrt(1-i*i/((h+.35)**2)))
      box(x-dx,y+i,dx*2+1,1,tone)
    }
  }
  const area=(tone:string,...points:number[])=>{
    const yy=points.filter((_,i)=>i&1)
    for(let y=min(...yy);y<max(...yy);y++){
      const cuts:number[]=[]
      for(let j=points.length-2,i=0;i<points.length;j=i,i+=2){
        if((y<points[i+1])!==(y<points[j+1]))
          cuts.push(round(points[j]+(y-points[j+1])*(points[i]-points[j])/(points[i+1]-points[j+1])))
      }
      cuts.sort((a,b)=>a-b)
      for(let j=0;j<cuts.length;j+=2)box(cuts[j],y,max(1,cuts[j+1]-cuts[j]+1),1,tone)
    }
  }
  // Silhouette and two ranks of spiral locks. Preserve the forehead.
  function tuft(x:number,y:number,r:number,i:number,edge=false){
    disc(x,y,r+1,r+1,black)
    disc(x-1,y-1,r-1,r-1,i%3?deep:curl)
    area(i%2?curl:iris,x-r,y-1,x-3,y-r,x+3,y-r,x+r-1,y-3,x+1,y-r+3,x-3,y-r+4,x-r+2,y+2)
    if(i%3!==1){
      box(x-3,y-1,5,2,black);box(x+1,y-2,2,4,black)
      box(x-4,y,2,4,black);box(x-3,y+3,4,1,black)
    }
    box(x-3,y-r,4,1,edge?'#88bfd0':rim);box(x-5,y-r+1,2,2,edge?'#566e9c':iris)
    if(r>7&&!(i%2)){box(x+r-2,y-2,2,4,iris);box(x+r-3,y+2,1,2,rim)}
  }
  let pair=locks.get(wind)
  if(!pair){
    pair=[layer(),layer()]
    c=pair[0].getContext('2d')!
    disc(54,48,45,38,black)
    for(let i=0;i<26;i++){
      const a=PI*.18+i*(PI*1.61/25)
      const r=8+((i*37)%5)
      tuft(round(54+(41+(i%3))*cos(a))+((wind+i)%3-1),round(49+33*sin(a))+((wind+i%2)%3)-1,r,i,true)
    }
    for(let i=0;i<20;i++){
      const a=PI*.27+i*PI*1.48/19
      tuft(round(54+32*cos(a)),round(49+25*sin(a)),8+i%4,i)
    }
    c=pair[1].getContext('2d')!
    for(const [i,[x,y,r]] of [[32,40,7],[37,32,8],[44,29,7],[51,31,6],[59,27,6],[65,24,5],[74,28,7],[82,32,6],[88,39,6]].entries()){
      tuft(x,y+(i%3===0?wind-1:0),r,i+3)
    }
    locks.set(wind,pair)
    c=dst
  }
  const [hair,fringe]=pair
  c.clearRect(0,0,116,108)
  c.drawImage(hair,0,0)
  // Ear, long face in three-quarter view and the lit bridge of the nose.
  const drop=round(jaw*.8)
  area(black,34,41,46,25,72,23,88,40,88,67,81,91+drop,70,98+drop,51,95+drop,36,77)
  disc(37,61,7,9,black);disc(37,61,5,7,cheek);box(34,58,4,3,peach);box(36,61,4,4,shadow)
  area(shadow,40,41,59,25,78,32,85,41,84,66,79,79,55,78,42,66)
  area(cheek,45,40,64,28,76,32,85,44,84,66,80,74,55,73,45,63)
  area(skin,48,40,68,30,83,39,85,50,82,57,84,65,79,72,62,70,48,60)
  area(peach,51,43,61,29,78,33,83,44,76,49,66,49,56,46)
  area(bright,61,33,75,35,72,39,60,41)
  area(peach,52,55,63,54,67,63,61,67,50,61)
  area(peach,73,54,82,54,83,60,79,65,74,62)
  area(cheek,64,50,68,51,69,60,72,63,67,66,61,63)
  area(bright,68,48,70,51,74,61,68,62)
  box(66,63,6,2,shadow);box(63,62,3,2,black);box(72,61,2,2,cheek)
  // Match lid height, gaze and brow arch independently. Reuse the hair
  // plates but draw the expression in the same coordinate system as the lips.
  const {mood,mouth,smile}=act
  for(const s of [-1,1]){
    const x=s<0?56:77,w=s<0?7:5
    const l=round(act.lift+act.asym*s*.86)
    const h=max(2,min(6,round(act.eye+act.asym*s*.25)))
    const y=52
    if(mood==='rage'||mood==='fury'){
      area(shadow,x-s*w,y-3,x+s*w,y-9,x+s*(w+1),y-1,x,y+1)
    }
    disc(x,y,w+1,h+1,cheek)
    if(act.eyesShut||(act.wink&&s<0)){
      const curve=smile>1?-2:2
      area(black,x-w,y,x-2,y+curve,x+2,y+curve,x+w,y,x+w,y+2,x+2,y+curve+2,x-2,y+curve+2,x-w,y+2)
      box(x-3,y+curve+3,6,1,skin)
    }else{
      const pupil=mood==='shock'||mood==='dread'||mood==='alarm'||mood==='surprise'?2:4
      const px=round(x+act.gazeX+act.shift-pupil/2)
      const py=y+round(act.gazeY*.8)
      disc(x,y,w,h,black)
      disc(x,y,w-1,h-1,'#fff7dd')
      const top=max(y-h+1,py-2),bottom=min(y+h,py+3)
      if(bottom>top){
        box(px,top,pupil,bottom-top,black)
        if(h>=3)box(px,top,1,1,'#9bdaee')
        if(h>4)box(px,top+1,1,1,'#fff')
      }
      box(x-w+1,y+h+1,w-1,1,shadow)
      if(mood==='dread'||mood==='grief')box(x-2,y+h+2,w,1,cheek)
    }
    const slope=round(act.slope)
    const low=y-h-2
    const inner=min(low+(mood==='rage'?2:0),44-l-slope),outer=min(low,43-l+slope)
    const mid=round((inner+outer)/2)-(mood==='rage'||mood==='fury'||mood==='defiant'?0:2)
    area(black,x-s*w,inner+2,x-s*(w+1),inner-1,x-s*2,mid-1,x+s*(w-1),outer-1,x+s*(w+2),outer+2,x+s*(w-1),outer+2,x-s*2,mid+3)
    if(mood==='rage'||mood==='fury'||mood==='defiant'){
      box(x-s*3,inner-2,3,1,shadow)
      box(x+s*w,y-1,3,1,cheek)
    }
    if(mood==='joy'||mood==='smirk'||mood==='tender'||mood==='laughter'||mood==='compassion'){
      box(x-3,58,6,2,'#ee765b')
      for(let j=0;j<3;j++)box(x-3+3*j,59,1,2,'#ffd182')
    }
    if((mood==='grief'||mood==='melancholy')&&s<0)box(x-3,55,3,1,'#d7f5ff')
  }
  if(mood==='rage'||mood==='fury'){
    area(shadow,63,42,66,45,65,48,64,45)
    area(shadow,72,41,70,46,71,48,72,44)
  }
  if(mood==='dread'||mood==='alarm'){
    const z=round(2*sin(act.tick*2))
    disc(45,53+z,2,3,shadow);disc(45,52+z,1,3,'#bdeaf3')
    box(45,50+z,1,2,'#fff')
  }

  // Chin and sideburns follow jaw depth. Consonants close on actual dips.
  area(black,39,47,45,48,46,64,55,71,65,66,71,66,79,69,84,65,83,80,78,92+drop,68,98+drop,54,94+drop,43,83,42,71)
  area(deep,45,72,55,77,66,84+drop,78,78,76,91+drop,68,95+drop,56,92+drop,46,83)
  area(curl,48,77,57,81,62,90+drop,54,86+drop)
  box(62,90+drop,8,2,iris);box(70,88+drop,3,2,iris)
  area(black,49,70,60,65,67,66,70,67,74,65,83,71,80,76,56,76)
  area(curl,52,71,59,67,66,67,60,69)
  // Closed lips, jaw vowels, fricatives, alveolars, sibilants and stops.
  // Lip corners retain the emotion while the central opening follows the voice.
  const closed=jaw===0||mouth===0||mouth===6
  const w=closed?9:([9,10,12,12,7,5,9,10,9,11,8,7][mouth]||10)
  const h=closed?0:min(8,jaw+1)
  const cx=mouth===5?70:68,cy=74+drop
  const raised=round(smile*(closed?.87:.65))
  const corner=(s:number)=>raised+(mood==='smirk'?-s*3:0)
  for(const s of [-1,1]){
    const dy=corner(s)
    area(cheek,cx+s*(w-4),cy-h-1,cx+s*(w+2),cy-dy-1,cx+s*(w+2),cy-dy+1,cx+s*(w-4),cy+h+2)
    if(dy>0)box(cx+s*(w+2),cy-dy-1,2,1,skin)
  }
  disc(cx,cy,w+1,h+1,cheek)
  if(closed){
    for(let i=-w;i<=w;i++){
      const bend=round(corner(i<0?-1:1)*(i/w)**2)
      box(cx+i,cy-bend,1,mouth===6?3:2,black)
    }
    box(cx-4,cy+3,8,1,peach)
    if(mouth===6)box(cx-5,cy-2,10,1,skin)
  }else{
    const roundVowel=mouth===4||mouth===5
    for(let i=-w;i<=w;i++){
      const edge=roundVowel?Math.sqrt(1-(i/(w+.2))**2):1-(i/(w+.35))**4
      const delta=round(corner(i<0?-1:1)*(i/w)**2)
      const hh=round(h*edge)
      const top=cy-hh-delta
      box(cx+i,top,1,2*hh+1,'#380c25')
      if(mouth!==5&&hh>=2&&Math.abs(i)<=w-2){
        const teeth=mouth===7||mouth===9||mouth===3?3:roundVowel?1:2
        box(cx+i,top,1,min(hh+1,teeth),'#fff7d9')
      }
      if(mouth===9&&hh>=2)box(cx+i,cy+hh-1-delta,1,2,'#e1cfbf')
    }
    if(mouth===7){
      box(cx-7,cy+1,15,2,'#f28a62');box(cx-4,cy+1,8,1,peach)
    }else if(mouth===8){
      disc(cx,cy+1,4,2,'#ed7966');box(cx-2,cy-1,4,1,'#ffc386')
    }else if(mouth!==9&&jaw>=3){
      disc(cx,cy+h-2,w-3,1,'#de4152')
      box(cx-2,cy+h-3,4,1,'#ff977e')
    }
    if(jaw>=4)box(cx-4,cy+2+h,8,1,skin)
  }
  c.drawImage(fringe,0,0)
  cel.dataset.singer='capa'
  cel.dataset.acting=mood
  cel.dataset.diction=act.mode
  cel.dataset.mouth=String(mouth)
  cel.dataset.jaw=String(jaw)
  cel.dataset.at=String(act.t)
  return cel
}
export function soloist(c:Pen,x:number,y:number,act:Acting,reduced:boolean,slot=-1){
  const wind=reduced?1:floor(act.tick*5)%3
  const cel=portrait(act,wind,slot)
  const w=reduced?151:151+round(4*act.pulse+2*act.accent+2*sin(act.tick*2))
  c.save()
  c.translate(round(x),round(y+act.bob))
  c.rotate(act.angle*PI/180)
  c.drawImage(cel,-round(w/2),-round(w*.46),w,round(w*108/116))
  c.restore()
}
