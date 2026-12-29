// One cell is a 2×2 block at stage resolution. The extra one-pixel contour
// keeps even the tar and graphite visible against bright scenery.
const ink='#160f25', white='#fffde8', gold='#ffd76a', ice='#bffaff'
const paint:Record<string,string>={
  k:ink,w:white,y:gold,o:'#f79038',r:'#e93942',b:'#852245',
  p:'#ff78b6',m:'#dc347e',h:'#ffd2df',v:'#ad88e1',u:'#664888',
  a:ice,c:'#54dce9',d:'#3387ba',n:'#304067',s:'#7985a6',
  l:'#c1ccdc',g:'#90ed8b',e:'#28967f',f:'#1e555a'
}
const tiles=[
  // 01 – Concert echoes
  `
..........yy.
.......ywwwy.
....ywwwyyyo.
....wyyoooyr.
....yo....yr.
....yo....yr.
....yo....yr.
....yo..yyyr.
....yo.wyyor.
..yyyo.yoorb.
.wyyor..rrb..
.yoorb.......
..rrb........`,
  // 02 – Pink spark
  `
......h......
......w...p..
..p..hwh.p...
...p.pwhm....
....phwhp....
..hpwhwhwph..
hwwwwwwwwwwwh
..ppwhwhwpp..
....phwhm....
...m.phppp...
..p..php..p..
......p......
......m......`,
  // 03 – The volcano's heartbeat
  `
......o......
...y..y..o...
....o.w.y....
.....ywo.....
...royyyor...
...nrororn...
..nsororoun..
..snryryrnu..
.snrwyoyyrun.
.nsryyyyyrnn.
snnuoyyyounsu
nnknnoyonnunn
kkkkkkokkkkkk`,
  // 04 – Course signal (interlude)
  `
....ggggg....
..ggfffffge..
.ggfffefffge.
.gffffefwwfe.
gfffffegwgffe
gfffffgwgeffe
geeeegwgeeeee
gfffgwgegfffe
gfffggfegfffe
.gfffffefffe.
.egfffefffee.
..eefffffee..
....eeeee....`,
  // 05 – Pitch
  `
......v......
.....vuk.....
.....skk.....
....vukkn....
....skkkk....
...vlkkkkk...
..vwlkkkkkn..
..vlnkkkkkn..
..ukkkkkkkn..
..nkkkkkkuk..
...knkkkukk..
...kknnnkk...
..nkkkkkkkn..`,
  // 06 – Graphite leads, freshly cut
  `
........ala..
.....alankns.
....anknlsns.
...alsnsnsn..
...lsnknkn.la
..alnknkn.akn
..lsnknk.alsn
.alnknk.alsn.
.lsnkn.alsn..
asnkn.alsn...
lnkn.alsn....
.nn..lsn.....
......n......`,
  // 07 – Boenvius pencil sabres
  `
k...........k
.ll.......ly.
.lww.....yww.
..acd...owy..
...acd.owy...
....acdwy....
.....oyd.....
..y.owycd.y..
..yywy.acdy..
..oyy...yyd..
.ou.yy.yy.ud.
pb..y...y..pb
b...........b`,
  // 08 – Ink bottle
  `
....yyyyo....
....oyrob....
....oyrob....
...waaaacd...
....adcdd....
...acnnndd...
..waaaaaacd..
.waknkkkkncd.
.awkknnnkkcd.
.ackkkkkkkdd.
.acknnnkkkdd.
.ccddddddddd.
..dcccccccd..`,
  // 09 – Scattered light
  `
...........y.
......a...yw.
.....aw...y..
.y..aww...o..
.wy.awwc.....
..yawwwc..aa.
..awwwaccaa..
.awwwaccca...
..yaaacc..y..
..y.accd..wy.
.y...cd....y.
.....d.......
....d........`,
  // 10 – Water from the spring
  `
......w......
.....waa.....
.....wac.....
....waacc....
....waccd....
...waaccdd...
..wwaaccddd..
..waaccddcd..
..aaccdddad..
..accddaacd..
...caaaacd...
.yyydddddyyy.
...oyyyyyo...`,
  // 11 – Tar footprints
  `
........nnn..
.......vkkkn.
.......skkkk.
..nnn..nkkkn.
.vkkkn..kkk..
.skkkn.......
.nkkk...nkk..
..kkk...kkk..
..kk....nkn..
.............
..nkk........
..kkk....n...
...nk........`,
  // 12 – Fractured piano
  `
......p......
..h.......h..
..mp...hhpm..
....hhwknhw.u
.hhwknwknhw.u
hwknknwkkhw.u
hwknkkwwwlp..
hwkkwwllpu..h
hwwwllpu...pm
hwllpu..h....
hlpu....mp...
pu..p........
....m........`,
  // 13 – Impact
  `
.....y...o...
.o...w..oy..r
..yy.wy.yw.y.
..owwwwwwyy..
...wyoooyw...
rywyolssoryy.
.owyossnnywyo
..owynnnoy...
..ywwyyywwy..
.ywo.wy.owyo.
ow...y...oy..
o....o....o..
.....r.......`,
  // 14 – Voice recorder
  `
....aaaaa....
...awlnlsc...
...alnlnsc...
...awlnlsc...
.a.alnlnsc.c.
.c.awlnlsc.d.
.c.alnlnsc.d.
.c..ccddd..d.
..c..nnn..d..
...ccccddd...
.....cdd.....
.....cdd.....
...aacdddd...`,
  // 15 – Red pearl in a scallop shell
  `
....hh.hh....
..hhwphwhhh..
.hwhwphwhpwh.
.whphpppphhp.
..hpmrrrbpp..
..pmrwhrrbm..
..vmrhorrbu..
..vmrorrrbu..
..uubrrrbbv..
hhvvubbbuvvhh
.wwhhppphhww.
..phwhwhwhp..
....pmvmp....`
]

type Run=[string,number,number,number]
const art=tiles.map(tile=>{
  const runs:Run[]=[]
  const rows=tile.trim().split('\n')
  rows.forEach((row,j)=>{
    for(let i=0,end=0;i<row.length;i=end){
      end=i+1
      while(row[end]===row[i])end++
      if(row[i]!=='.')runs.push([paint[row[i]],i*2-13,j*2-13,(end-i)*2])
    }
  })
  return runs
})

const {round,sin,cos}=Math
export function relic(c:CanvasRenderingContext2D,n:number,x:number,y:number,t:number,beat:number,mid:number):void{
  const runs=art[n-1]
  if(!runs)return
  c.save()
  c.translate(round(x),round(y))
  const box=(u:number,v:number,w:number,h:number,color:string)=>{
    c.fillStyle=color
    c.fillRect(round(u),round(v),w,h)
  }
  const glint=(u:number,v:number,r:number,color=white)=>{
    box(u-r,v,2*r+1,1,color)
    box(u,v-r,1,2*r+1,color)
    box(u,v,1,1,white)
  }
  const phase=t*3+n
  const pulse=round(beat*2)
  const shimmer=round(1+mid+sin(phase))
  const rim=n===5||n===11?'#e4cbff':ink
  c.fillStyle=rim
  for(const [,u,v,w] of runs)c.fillRect(u-1,v-1,w+2,4)
  for(const [color,u,v,w] of runs)box(u,v,w,2,color)

  switch(n){
    case 1:
      for(let j=0;j<3;j++){
        const h=round((2+sin(phase*2+j*2))*(1+mid))
        box(-13+j*3,-3-h,2,h*2,j===1?white:gold)
      }
      glint(7,4,1+pulse)
      break
    case 2:
      for(let i=0;i<4;i++){
        const a=t*1.6+i*Math.PI/2
        glint(cos(a)*11,sin(a)*11,shimmer,paint.p)
      }
      box(-2-pulse,-2-pulse,4+2*pulse,4+2*pulse,white)
      break
    case 3:
      for(let i=-1;i<=1;i++){
        const p=(t*1.7+.3*i+1)%1
        box(i*(4+p*5)-1,-6-8*p,2,2,p>.6?paint.r:white)
      }
      glint(0,5,1+pulse,gold)
      break
    case 4:{
      const a=t*2
      for(let i=1;i<11;i++)box(i*cos(a),i*sin(a),1,1,paint.g)
      glint(10*cos(a),10*sin(a),1+pulse)
      break
    }
    case 5:
      box(6,-2,2,9+shimmer,paint.k)
      box(3,5,2,2,paint.u)
      glint(-6,-1+sin(phase)*2,shimmer,ice)
      box(-12,-7+sin(phase)*2,2,2,rim)
      box(9,-9+sin(phase)*4,4,5,rim)
      box(10,-8+sin(phase)*4,2,3,ink)
      break
    case 6:
      for(let i=0;i<3;i++){
        const p=(t+i*.35)%1
        box(-10+5*i+9*p,6+2*i-14*p,2,2,ice)
      }
      glint(6,-11,shimmer)
      break
    case 7:
      glint(-11,-11,1+shimmer,ice)
      glint(11,-11,4-shimmer,gold)
      glint(0,0,pulse)
      break
    case 8:
      for(let i=0;i<6;i++)box(-6+i*2,2+sin(phase+i)*1.5,2,2,i%2?paint.u:paint.n)
      box(-8,2,1,5,white)
      glint(6,-5,shimmer)
      break
    case 9:
      for(let i=-1;i<=1;i+=2){
        glint(i*(10+pulse),i*(6+3*sin(phase)),shimmer,gold)
        box(-i*11,i*(9+pulse),2,2,ice)
      }
      glint(0,1,3+pulse)
      break
    case 10:
      glint(-4,1+sin(phase)*2,1+shimmer)
      for(const i of [-1,1])box(i*(10+pulse)-1,7+2*sin(phase),3,1,gold)
      break
    case 11:{
      const left=sin(phase)>0
      box(left?-9:4,left?-3:-9,2,2,ice)
      box(left?-7:6,left?6:1,3,1,paint.v)
      const drop=round(2*sin(phase*2))
      box(left?-8:5,(left?10:4)+drop,3,2,rim)
      box(left?-8:5,(left?10:4)+drop,2,1,paint.u)
      break
    }
    case 12:
      for(let i=0;i<5;i++){
        if(sin(phase*2-i)>0.5)box(i*4-12,7-i*2,3,2,paint.p)
      }
      glint(8,-9,shimmer)
      glint(-6,11,pulse,paint.p)
      break
    case 13:
      for(let i=0;i<7;i++){
        const a=i*2*Math.PI/7
        const r=9+(t*11+i)%5
        box(cos(a)*r-1,sin(a)*r-1,2,2,i%2?paint.o:gold)
      }
      glint(-3,-2,1+pulse)
      break
    case 14:
      for(let i=-4;i<=4;i++){
        const h=round(1+(2+mid*3)*(.5+.5*sin(phase*3+i*2)))
        box(i*3-1,-1-h,2,2*h,paint.b)
        box(i*3-1,-h,2,2*h-1,i%2?paint.r:paint.h)
      }
      box(9,-12,4,4,sin(phase)>0?paint.r:paint.b)
      break
    case 15:
      glint(-2+sin(phase)*2,-2,1+shimmer)
      box(1,3,3,1,paint.p)
      glint(9,-8,pulse,gold)
      break
  }
  c.restore()
}

// Nostos ceiling unit. Snap each edge separately to preserve hard edges
// at fractional portrait scales. Only the diaphragms follow the voice.
export function speaker(c:CanvasRenderingContext2D,x:number,y:number,t:number,voice:number,scale:number):void{
  c.save()
  c.translate(round(x),round(y))
  const box=(u:number,v:number,w:number,h:number,color:string)=>{
    const l=round(u*scale),top=round(v*scale)
    c.fillStyle=color
    c.fillRect(l,top,round((u+w)*scale)-l,round((v+h)*scale)-top)
  }
  const dial=(u:number,v:number,r:number,lit:string,shade=lit)=>{
    for(let i=-r;i<=r;i++){
      const w=Math.floor(Math.sqrt((r+.32)**2-i*i))
      box(u-w,v+i,2*w+1,1,i<0?lit:shade)
    }
  }
  const brass='#b39856',olive='#748440',mint='#b4d676',green='#436647',dark='#203a37'
  const power=round(voice*3)
  // Ceiling rails and sloping top plate
  box(-20,-30,40,9,ink)
  box(-18,-29,36,6,olive)
  for(let i=-14;i<=14;i+=7)box(i,-28,3,6,dark)
  for(let i=0;i<4;i++){
    box(-21-i*2,-25+2*i,42+i*4,2,ink)
    box(-18-i*2,-24+2*i,36+i*4,2,i<2?brass:olive)
  }
  box(-25,-20,50,45,ink)
  box(-28,-17,56,39,ink)
  box(-26,-16,52,36,brass)
  box(-24,-18,48,39,gold)
  box(-23,-17,46,38,olive)
  box(-25,-15,50,34,green)
  box(-24,-15,48,8,olive)
  box(-24,-15,48,1,mint)
  box(-25,17,50,3,dark)
  box(-23,20,46,2,'#674451')
  for(const u of [-23,21]){
    for(const v of [-14,15]){
      box(u,v,2,2,ink)
      box(u,v,1,1,white)
    }
  }
  // Brass woofer ring, green paper cone, off-centre cap and seam
  dial(-9,1,14,ink)
  dial(-9,1,13,gold,brass)
  dial(-9,1,11,dark)
  dial(-9,2,10,'#294944',green)
  dial(-9,2,7+Math.min(power,2),green,'#59865b')
  for(let i=0;i<6;i++)box(-15+i,8-i,1,1,dark)
  const r=3+round(voice*(1+.6*sin(t*16)))
  dial(-9,1,r+1,dark)
  dial(-9,1,r,gold,brass)
  box(-10,1-r,2,1,white)
  // Tweeter and level display
  dial(14,0,8,ink)
  dial(14,0,7,brass,'#856254')
  dial(14,0,6,dark)
  dial(14,0,4,green,dark)
  dial(14,0,1+round(voice),mint,olive)
  box(6,10,16,5,ink)
  for(let i=0;i<5;i++){
    const on=i<round(voice*5)
    box(7+i*3,11,2,3,on?(i===4?'#fc5b41':gold):green)
  }
  // Projecting lower lip and vent grille
  box(-20,25,40,3,ink)
  box(-17,28,34,2,ink)
  box(-18,24,36,3,olive)
  for(let i=-15;i<=15;i+=5)box(i-1,24,3,3,dark)
  c.restore()
}
