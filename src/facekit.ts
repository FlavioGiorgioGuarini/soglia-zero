import type {Acting} from './acting'

// A reusable 96 px cell. Draw integer scanlines into a single buffer instead
// of thousands of separate GPU commands per face. The scene composites it.
const {round,min,max,sqrt,abs,ceil,sin}=Math
const ink='#130e26',ivory='#fff4d9'
const colors=new Map<string,number>()
function pigment(color:string){
  let word=colors.get(color)
  if(word!==undefined)return word
  let s=color.slice(1)
  if(s.length===3)s=s.split('').map(x=>x+x).join('')
  const v=parseInt(s.slice(0,6),16)
  word=(0xff000000|((v&255)<<16)|(v&65280)|(v>>16))>>>0
  colors.set(color,word)
  return word
}
export function raster(){
  const cell=document.createElement('canvas')
  cell.width=cell.height=96
  const ctx=cell.getContext('2d',{willReadFrequently:true})!
  const image=ctx.createImageData(96,96)
  const pixels=new Uint32Array(image.data.buffer)
  const span=(x:number,y:number,w:number,c:number)=>{
    if(y>=0&&y<96&&x<96&&x+w>0)pixels.fill(c,96*y+max(0,x),96*y+min(96,x+w))
  }
  function box(x:number,y:number,w:number,h:number,color:string){
    const c=pigment(color)
    x=round(x);y=round(y);w=max(1,round(w));h=max(1,round(h))
    for(let i=0;i<h;i++)span(x,y+i,w,c)
  }
  function oval(x:number,y:number,w:number,h:number,color:string){
    const c=pigment(color)
    x=round(x);y=round(y);w=round(w);h=round(h)
    for(let i=-h;i<=h;i++){
      const d=round(w*sqrt(1-(i/(h+.22))**2))
      span(x-d,y+i,d*2+1,c)
    }
  }
  function line(x:number,y:number,u:number,v:number,color:string,width=1){
    const len=max(1,ceil(max(abs(u-x),abs(v-y)))),r=width>>1
    for(let j=0;j<=len;j++)box(x+(u-x)*j/len-r,y+(v-y)*j/len-r,width,width,color)
  }
  const cuts:number[]=[]
  function poly(color:string,...xy:number[]){
    const c=pigment(color)
    let top=96,bottom=0
    for(let j=1;j<xy.length;j+=2){
      top=min(top,xy[j]);bottom=max(bottom,xy[j])
    }
    for(let y=max(0,ceil(top));y<min(96,bottom);y++){
      cuts.length=0
      for(let j=xy.length-2,i=0;i<xy.length;j=i,i+=2){
        if((y<xy[i+1])!==(y<xy[j+1]))
          cuts.push(round(xy[j]+(y-xy[j+1])*(xy[i]-xy[j])/(xy[i+1]-xy[j+1])))
      }
      if(cuts.length>2)cuts.sort((a,b)=>a-b)
      for(let j=0;j<cuts.length;j+=2)span(min(cuts[j],cuts[j+1]),y,abs(cuts[j+1]-cuts[j])+1,c)
    }
  }
  function begin(act:Acting,wind:number){
    pixels.fill(0)
    const {mood,smile,jaw,mouth}=act
    function human({skin='#f5a46f',light='#ffd28b',shadow='#c6644c',deep='#883449',wide=0,chin=0,nose=0}={}){
      const bottom=83+chin+round(jaw*.54),l=20-wide,r=75+wide
      oval(r+1,53,8,11,ink);oval(r+1,53,6,9,skin)
      oval(r+1,53,4,6,shadow);line(r,55,r+3,52,deep,2);box(r+2,49,2,2,light)
      poly(ink,l+5,16,r-11,13,r,29,r+1,52,r-4,69,57,bottom-1,49,bottom+1,35,bottom+1,l+3,71,l-1,52,l,33)
      poly(deep,l+5,21,r-10,15,r-1,32,r-1,58,r-6,68,54,bottom-1,35,bottom-1,l+5,70,l+1,55,l+1,33)
      poly(shadow,l+4,20,r-13,15,r-4,31,r-4,59,r-9,69,51,bottom-2,36,bottom-2,l+4,68,l+1,53)
      poly(skin,l+4,21,59,18,68,31,65,58,58,bottom-10,50,bottom-4,36,bottom-4,l+4,65,l+2,46)
      poly(light,l+7,27,51,21,64,32,55,40,44,37,29,39,l+3,35)
      poly(light,l+3,51,32,54,38,53,40,61,32,64,l+4,61)
      poly(light,48,54,64,52,63,59,57,63,46,61)
      poly(shadow,40,46,46,49,47,58+nose,42,61+nose,36,58+nose)
      poly(light,42,45,46,49,44,58+nose,37,57+nose)
      line(37,58+nose,41,59+nose,deep,2);box(45,58+nose,3,1,deep)
      box(36,bottom-6,12,2,light)
      line(r-3,60,r-7,66,'#fe9266',2)
      if(mood==='grief'||mood==='fatigue'||mood==='melancholy'){
        line(60,55,65,53,shadow);line(30,55,34,56,shadow)
      }
    }
    function eyes(left=32,right=56,y=47,size=1,iris='#532038',brow=ink){
      for(const s of [-1,1]){
        const x=round(s<0?left:right)
        const lift=round((act.lift+s*act.asym*.85)*size)
        const w=max(4,round((s<0?6:7)*size))
        const h=max(2,round((act.eye+.24*s*act.asym)*size))
        const dx=round((act.gazeX+act.shift)*size)
        const dy=round(act.gazeY*size*.8)
        const startle=['shock','alarm','dread','surprise'].includes(mood)
        if(act.eyesShut||(act.wink&&s===1)){
          const curve=round((smile>1?-2:2)*size)
          line(x-w,y+1,x,y+curve,ink,2);line(x,y+curve,x+w,y+1,ink,2)
          box(x-3,y+curve+3,6,1,'#da7258')
        }else{
          oval(x,y,w+1,h,ink);oval(x,y,w,h-1,ivory)
          const r=max(1,round((startle?1.56:2.55)*size))
          const u=x+max(-w+r,min(w-r,dx)),v=y+dy
          const t=max(y-h+1,v-r-1),b=min(y+h,v+r+2)
          box(u-r,t,2*r+1,b-t,iris);box(u-r+1,t,max(2,2*r-1),max(1,b-t-1),ink)
          if(h>=3)box(u-r,t,2,1,'#9bdefb')
          if(h>=4&&r>1)box(u-r+1,t+1,1,1,'#ffffff')
          if(h>5)box(u+r-1,b-2,2,1,'#ffd7a3')
        }
        const slope=round(act.slope*size),low=y-h-2
        const power=mood==='rage'||mood==='fury'||mood==='defiant'
        const inner=min(low+(power?2:0),y-7*size-lift-slope)
        const outer=min(low,y-8*size-lift+slope)
        const mid=round((inner+outer)/2)-(power?0:2)
        const weight=power?4:3
        poly(ink,x-s*w,inner+2,x-s*(w+1),inner-1,x-s*2,mid-1,x+s*w,outer-1,x+s*(w+2),outer+1,x+s*(w-1),outer+2,x-s*2,mid+weight)
        if(brow!==ink)line(x-s*(w-1),inner,x+s*(w-1),outer,brow,2)
        if(power){
          line(x+s*(w+1),y-1,x+s*(w+3),y-3,'#893247')
          line(x-s*w,inner-2,x-s*(w+2),inner-5,'#893247')
        }
        if(['joy','tender','smirk','laughter','compassion'].includes(mood)){
          box(x-3,y+6,7,2,'#ef7656')
          for(let j=-1;j<=1;j++)line(x+j*3,y+7,x+j*3+1,y+6,'#ffd589')
        }
        if((mood==='grief'&&s>0)||(mood==='melancholy'&&s<0)){
          const yy=y+h+2+round(sin(act.tick*2))
          oval(x+s*3,yy,1,2,'#7be7fa');box(x+s*3,yy-1,1,2,'#fff')
        }
        if((mood==='dread'||mood==='alarm')&&s>0){
          const yy=y+3+round(sin(act.tick*3))
          oval(x+w+3,yy,2,3,ink);oval(x+w+3,yy,1,2,'#80e2fb');box(x+w+3,yy-1,1,2,'#fff')
        }
      }
    }
    function lips(x=43,y=68,size=1,color='#ae493b'){
      const closed=jaw===0||mouth===0||mouth===6
      const w=max(3,round(([9,10,12,12,7,5,9,10,9,11,8,7][mouth]||9)*size))
      const h=closed?0:max(1,round(min(8,jaw+1)*size))
      const cx=round(x+(mouth===5?-2:0)),cy=round(y+jaw*.27)
      const corner=(s:number)=>smile*(closed?.87:.65)+(mood==='smirk'?s*3:mood==='suspicion'?s*1.6:0)
      for(let j=-w;j<=w;j++){
        const edge=mouth===4||mouth===5?sqrt(1-(j/(w+.3))**2):1-(j/(w+.4))**4
        const bend=round(corner(j<0?-1:1)*size*(j/w)**2)
        const hh=round(h*edge),top=cy-hh-bend
        box(cx+j,top-1,1,2*hh+4,color)
        box(cx+j,top,1,closed?(mouth===6?3:2):2*hh+1,closed?ink:'#370d24')
        if(!closed&&mouth!==5&&hh>=2&&abs(j)<=w-2){
          const d=mouth===7||mouth===9||mouth===3?3:mouth===4?1:2
          box(cx+j,top,1,min(hh+1,d),ivory)
          if(mouth===9)box(cx+j,top+2*hh-1,1,2,'#f9d1be')
        }
      }
      if(closed){
        if(mouth===6)box(cx-4,cy-2,9,1,'#ffb485')
        box(cx-3,cy+3,7,1,'#ffb886')
      }else if(mouth===7){
        box(cx-w+3,cy+1,2*w-5,2,'#e67659');box(cx-3,cy+1,6,1,'#ffca91')
      }else if(mouth===8||mouth===11){
        oval(cx,cy+1,mouth===8?4:2,2,'#f67d67');box(cx-2,cy-1,4,1,'#ffb195')
      }else if(mouth!==9&&jaw>=3){
        oval(cx,cy+h-2,max(1,w-3),1,'#de4152');box(cx-2,cy+h-3,4,1,'#ffa186')
      }
    }
    return {box,oval,line,poly,ink,act,wind,human,eyes,lips}
  }
  function finish(id:string,a:Acting){
    ctx.putImageData(image,0,0)
    const d=cell.dataset
    d.singer=id;d.acting=a.mood;d.diction=a.mode;d.mouth=String(a.mouth);d.jaw=String(a.jaw);d.at=String(a.t)
    return cell
  }
  return {begin,finish}
}
export type Kit=ReturnType<ReturnType<typeof raster>['begin']>
