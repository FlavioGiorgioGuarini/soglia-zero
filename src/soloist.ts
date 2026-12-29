// Pixel portrait based on the supplied cover and concert panels. Coordinates
// are in the portrait atlas. The curls, eyes, jaw and lips have separate poses.
type Pen=CanvasRenderingContext2D
const {round,cos,sin,PI,floor,max,min}=Math
const black='#0d0a21',deep='#18132b',curl='#28203e',iris='#403052',rim='#71618a'
const skin='#ee965f',peach='#ffc27e',bright='#ffe3a1',cheek='#b55445',shadow='#7f3946'
const cache=new Map<number,HTMLCanvasElement>()
function portrait(jaw:number,form:number,eyes:number,wind:number){
  const key=jaw*1000+form*100+eyes*10+wind
  const cached=cache.get(key)
  if(cached)return cached
  const cel=document.createElement('canvas')
  cel.width=116;cel.height=108
  const c=cel.getContext('2d')!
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
  // Two different brow angles, blink, half-lidded notes, held high notes.
  const lift=eyes===2?-3:eyes===1?2:0
  for(const side of [-1,1]){
    const x=side<0?56:77,w=side<0?7:5
    disc(x,51,w+1,4,cheek)
    if(eyes===1){
      box(x-w,52,w*2+1,2,black);box(x+side*(w-1),50,3,2,black)
    }else{
      disc(x,52,w,eyes===2?4:3,black)
      box(x-w+1,50,w*2-1,eyes===2?6:5,'#fff7dd')
      box(x,50,4,5,black);box(x+1,50,2,1,'#88c1cd')
      box(x-w+1,56,w-1,1,shadow)
    }
    area(black,x-side*w,47+lift,x+side*(w-1),41+lift,x+side*(w+2),45+lift,x+side*w,45+lift,x-side*(w-1),50+lift)
  }
  // Chin and sideburns follow jaw depth. Consonants close on actual dips.
  area(black,39,47,45,48,46,64,55,71,65,66,71,66,79,69,84,65,83,80,78,92+drop,68,98+drop,54,94+drop,43,83,42,71)
  area(deep,45,72,55,77,66,84+drop,78,78,76,91+drop,68,95+drop,56,92+drop,46,83)
  area(curl,48,77,57,81,62,90+drop,54,86+drop)
  box(62,90+drop,8,2,iris);box(70,88+drop,3,2,iris)
  area(black,49,70,60,65,67,66,70,67,74,65,83,71,80,76,56,76)
  area(curl,52,71,59,67,66,67,60,69)
  const w=jaw===0?8:form===1?7:form===2?12:10,h=jaw===0?0:jaw+1
  disc(68,74+drop,w+2,h+2,cheek)
  if(!jaw){box(60,73,17,2,black);box(64,76,9,1,peach)}
  else{
    disc(68,74+drop,w,h,'#340e29')
    box(68-w+2,73+drop-h,2*w-3,min(3,h),'#fff9e2')
    if(jaw>=2){box(68-w+3,73+drop+h,2*w-5,2,'#ee5356');box(67,72+drop+h,w-3,1,'#ff9b80')}
    if(jaw>=4)box(64,76+drop+h,8,1,skin)
  }
  for(const [i,[x,y,r]] of [[32,40,7],[37,32,8],[44,29,7],[51,31,6],[59,27,6],[65,24,5],[74,28,7],[82,32,6],[88,39,6]].entries()){
    tuft(x,y+(i%3===0?wind-1:0),r,i+3)
  }
  cache.set(key,cel)
  return cel
}
export function soloist(c:Pen,x:number,y:number,t:number,pulse:number,voice:number,form:number,reduced:boolean){
  const tick=reduced?0:floor(t*14)/14
  const wind=reduced?1:floor(t*5)%3
  const jaw=voice<.09?0:min(5,1+floor(voice*5))
  const eyes=(tick%3.9<.13&&tick>.1||voice>.81&&tick%2.1<.52)?1:voice>.65?2:0
  const cel=portrait(jaw,jaw?form:0,eyes,wind)
  const w=reduced?151:151+round(4*pulse+3*sin(tick*2))
  c.save()
  c.translate(round(x),round(y))
  if(!reduced)c.rotate(.042*sin(tick*2.7)+.035*pulse)
  c.drawImage(cel,-round(w/2),-round(w*.46),w,round(w*108/116))
  c.restore()
}
