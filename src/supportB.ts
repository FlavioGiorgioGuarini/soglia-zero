// Extra portraits in the local pixel coordinates of the eight-frame atlas.
const ids=new Set(['president','fan','carlo','friend','crew','adept','tadpole','smalltar'])
const ink='#170f28',ivory='#fff1d4',gold='#ffd374',wine='#731933',red='#d4303c'
export function supportB(c:CanvasRenderingContext2D,id:string,f:number,pose:string,lip:number):boolean{
  if(!ids.has(id))return false
  const {round,abs,max,sqrt}=Math
  const box=(x:number,y:number,w:number,h:number,color:string)=>{
    c.fillStyle=color;c.fillRect(round(x),round(y),w,h)
  }
  const dot=(x:number,y:number,color:string)=>box(x,y,1,1,color)
  function oval(x:number,y:number,a:number,b:number,color:string){
    for(let i=-b;i<=b;i++){
      const d=round(a*sqrt(1-(i/(b+.3))**2))
      box(x-d,y+i,2*d+1,1,color)
    }
  }
  function line(x:number,y:number,to:number,end:number,color:string,w=1){
    const n=max(abs(to-x),abs(end-y),1),r=w>>1
    for(let j=0;j<=n;j++)box(x+(to-x)*j/n-r,y+(end-y)*j/n-r,w,w,color)
  }
  function arm(x:number,y:number,u:number,v:number,w:number,dark:string,lit:string){
    line(x,y,u,v,ink,w+2);line(x,y,u,v,dark,w);line(x+1,y-1,u+1,v-1,lit,w-2)
  }
  const speak=pose==='talk',walking=pose==='walk',hit=pose==='hit',strike=pose==='attack'
  const wave=[0,1,2,1,0,-1,-2,-1][f],step=walking?[0,4,6,4,0,-4,-6,-4][f]:0
  const bob=hit?2:pose==='jump'?-3:walking?-abs(wave):wave>0?-1:0
  const reach=strike?[0,3,7,10,9,6,3,0][f]:0
  const open=lip>=0?lip:speak?[1,3,1,0,2,3,0,1][f]:strike||hit?2:0
  const blink=hit||(!speak&&f===7)
  const flash=(x:number,y:number)=>{
    box(x-4,y,9,1,gold);box(x,y-4,1,9,gold);box(x-1,y-1,3,3,ivory);dot(x,y,'#ffffff')
  }
  if(id==='fan'){
    // The reader behind the violet cell door is heard but never shown.
    const k=hit||strike||speak&&open>1?wave:0
    box(-18,-62,36,63,ink);box(-17,-61,34,61,'#59516e');box(-15,-60,30,58,'#b8a5a2')
    box(-14+k,-59,28,58,ink);box(-13+k,-58,26,56,'#653253')
    box(-11+k,-56,24,44,'#94557b');box(-12+k,-12,25,9,'#75738a')
    box(-12+k,-12,25,1,'#bdb3b8');box(-6+k,-55,13,3,'#ecdbbf')
    box(-4+k,-54,8,1,'#886367')
    box(-11+k,-49,23,14,ink);box(-10+k,-48,21,12,'#b6adbd')
    box(-9+k,-47,19,10,'#3b3049');box(-8+k,-46,17,7,ink)
    for(let j=-5;j<=6;j+=5)box(j+k,-46,1,8,'#5e4d6d')
    box(-11+k,-31,5,13,ink);box(-10+k,-30,3,11,'#ebc8b3')
    box(-9+k,-29,1,9,'#66536d')
    for(let j=-10;j<=11;j+=5)dot(j+k,-7,'#e1d4c2')
    for(let j=0;j<open+(f%4===0?1:0);j++){
      const x=14+k+j*4
      line(x,-45-j,x+2,-42,ivory);line(x+2,-42,x,-39+j,ivory)
    }
    return true
  }
  if(id==='tadpole'){
    const y=-13+wave
    oval(0,-5,24,4,'#529498');oval(0,-6,22,3,'#85cebf')
    box(-18,-7,14,1,'#d7fbe1');box(7,-4,11,1,'#d7fbe1')
    // An undulating fin narrows to a single pixel at the tail.
    for(let i=0;i<27;i++){
      const lift=round(i*i/48)+round(i*Math.sin(f*Math.PI/4-i*.19)*.26)
      const h=round((27-i)*.18)
      box(5-i,y-lift-h,1,2*h+1,ink)
      if(h>0)box(5-i,y-lift-h+1,1,2*h,'#db4e37')
      if(h>1)box(5-i,y-lift,1,h,'#ffb575')
    }
    oval(9,y,9,7,ink);oval(9,y,8,6,'#eb6641');oval(10,y+2,7,4,'#ffbd81')
    oval(12,y-4,3,3,ink);if(!blink)dot(13,y-5,ivory)
    box(13,y+1,4,1+open,ink);dot(16,y-1,wine)
    oval(21,-10-f*2,1,1,'#ade5d8');dot(21,-11-f*2,ivory)
    return true
  }
  if(id==='smalltar'){
    const z=-32+bob,dark='#242043',blue='#555b92',shine='#8197c2'
    for(const s of [-1,1]){
      const x=s*(4+round(step/2))
      arm(s*3,z+14,x,-3,4,dark,blue);oval(x+2,-2,4,2,ink)
      line(x,-4,x+2,-4,blue)
    }
    oval(-1,z+13,7,9,ink);oval(0,z+12,6,8,dark)
    for(let i=-4;i<=3;i+=3)line(i,z+7,i+2,z+15,blue)
    line(5,z+6,-9,z+18,'#8c5045',2)
    const bx=-9+wave
    oval(bx,z+18,6,5,ink);oval(bx,z+18,5,4,'#673743');box(bx-3,z+11,7,4,ink)
    box(bx-2,z+12,5,2,'#aa654f');line(bx-3,z+16,bx+2,z+16,'#a05f50')
    arm(-5,z+8,-10,z+12,4,dark,blue)
    const hy=z+(speak||strike?8:18)+wave,hx=13+reach
    arm(5,z+9,9,z+14,4,dark,blue);arm(9,z+14,hx,hy,3,dark,shine)
    for(let i=-1;i<=1;i++)line(hx,hy,hx+3,hy+i*2,ink,2)
    if(strike){
      line(hx-2,hy+5,hx+10,hy-19,ink,5);line(hx-2,hy+5,hx+10,hy-19,'#ea933d',3)
      line(hx+8,hy-16,hx+10,hy-19,ivory,2);dot(hx+11,hy-21,ink)
    }
    oval(-1,z,10,11,ink)
    for(let i=0;i<3;i++){
      const x=i*6-7,top=z-12-i%2*3
      line(x,z-7,x+wave,top,ink,2);line(x+wave,top,x-3+wave,top-1,ink,2)
      dot(x-3+wave,top+1,ink)
    }
    oval(2,z,8,9,'#afa9bc');oval(3,z-1,7,8,'#ffefda')
    for(let i=-4;i<=4;i+=2)line(i,z-9,i+1,z-7,dark)
    for(const x of [1,7])box(x,z-3,2,blink?1:3,ink)
    line(0,z+5,3,z+2,ink,2);line(4,z+2,8,z+5,ink,2)
    if(open)box(2,z+3,5,open,ink)
    dot(-8,z-3,shine)
    return true
  }
  if(id==='president'){
    const z=-46+bob,shade='#b4783b',jacket='#e6ce64',rim='#fff59a'
    oval(0,z+23,22,20,ink);oval(0,z+23,21,19,shade);oval(2,z+20,19,16,jacket)
    for(const s of [-1,1]){
      line(4*s,z+18,13*s,z+7,shade,2);line(8*s,z+10,3*s,z+13,rim)
      box(s*12-4,z+15,9,7,shade);box(s*12-3,z+17,7,4,jacket);dot(s*12,z+16,ink)
      const x=s*22,hy=s<0?z+26:z+(strike?21+reach:14-wave-open)
      arm(s*15,z+12,x,z+24,10,shade,jacket)
      arm(x,z+24,x-5*s,hy,9,shade,rim)
      box(s*16-4,z+6,10,4,wine);box(s*16-3,z+6,8,2,red)
      oval(x-5*s,hy,5,5,ink);oval(x-5*s,hy,4,4,red)
      for(let j=-1;j<2;j++)box(x-5*s+2*j,hy-1,1,4,wine)
      if(s>0&&!strike)arm(x-5,hy-2,x-7,hy-9,3,wine,red)
    }
    box(-2,z+13,5,10,wine);box(-1,z+13,2,7,red)
    oval(0,z,12,12,ink);oval(0,z,11,11,wine);oval(2,z,9,10,red)
    box(-11,z-17,23,13,ink);box(-10,z-16,21,11,'#c52233')
    box(-11,z-10,23,6,'#315152');box(-10,z-9,21,2,'#8aa979');box(-9,z-6,21,1,'#a7ca90')
    for(let x=-7;x<=9;x+=2)box(x,z-4,1,12,'#9b1838')
    for(const x of [-3,5]){
      oval(x,z,3,2,wine);oval(x,z,2,1,'#ecac7e')
      if(!blink)box(x+1,z-1,1,3,ink)
      line(x-2,z+(x<0?-3:-1),x+2,z+(x<0?-1:-3),ink)
    }
    oval(1,z+6,4,3,wine);oval(1,z+6,3,2,'#e89974');box(-1,z+5,5,1+open,ink)
    if(open>1)box(-1,z+5,4,1,ivory)
    box(-28,-17,57,18,ink);box(-27,-16,55,16,'#8e1732');box(-27,-16,55,2,'#ef5f39')
    box(-23,-13,47,10,'#bb2734');box(-5,-16,16,2,ivory)
    line(-19,-18,-22,-32,ink,3);line(-16,-18,-14,-30,'#a4532b',3)
    box(-22,-24,8,7,'#343558');box(-22,-24,8,1,'#9b9aba')
    if(reach>7)flash(15,-19)
    return true
  }
  const girl=id==='friend',crew=id==='crew',adept=id==='adept'
  const z=-48+bob,skin=adept?'#86a5c9':girl?'#f6b08c':crew?'#d19075':'#efa283'
  const shade=adept?'#4b5584':girl?'#b86069':crew?'#92515a':'#ab5560'
  const lit=adept?'#b8dde2':'#ffe0ae'
  const cloth=adept?'#ecdbb9':girl?'#e684a8':crew?'#2d2941':'#ac3455'
  const seam=adept?'#ae8882':girl?'#a84470':crew?ink:'#63183b'
  const denim=crew?'#667155':'#577493',stitch=crew?'#414337':'#314165'
  for(const s of [-1,1]){
    const x=s*(5+step),y=walking&&s*wave>0?-5:-3
    arm(s*4,-20,x,y,6,shade,skin)
    oval(x+1,y,5,2,ink);box(x-2,y-1,7,1,girl?'#dc5c80':adept?'#735040':denim)
    if(!adept){
      arm(s*4,-20,s*5,-13,7,stitch,denim)
      box(s*5-3,-13,7,2,crew?'#91a06a':'#94bdd0')
    }
  }
  if(girl){
    oval(-5,z+6,11,16,ink);oval(-6,z+6,9,15,'#af5d35')
    for(let i=0;i<4;i++)line(-11+2*i,z,-14+2*i+wave,z+17-i,'#e6a14f',2)
  }
  if(adept){
    oval(-1,-18,13,15,ink);oval(-1,-18,12,14,seam);oval(1,-17,10,13,cloth)
    for(const x of [-9,-3,4])line(x,-18,x-2,-6,seam)
  }else{
    box(-9,-25,19,10,ink);box(-8,-24,17,8,denim)
    box(-7,-23,14,2,'#633944');box(1,-23,3,2,gold)
    line(-6,-19,-3,-18,stitch);line(7,-19,4,-18,stitch)
  }
  for(const s of [-1,1]){
    const raised=s>0||adept
    const ex=s*15,ey=z+22+(s>0?wave:-wave)
    const hx=s*(raised?(crew?14:19)+reach:12),hy=raised?z+(crew?4:adept?7:11)-wave-open:z+31+wave
    arm(8*s,z+12,ex,ey,5,shade,skin)
    arm(ex,ey,hx,hy,4,shade,skin)
    if(!girl)arm(9*s,z+12,12*s,z+17,7,seam,cloth)
    oval(hx,hy,3,3,ink);oval(hx,hy,2,2,skin)
    if(adept){
      for(let i=0;i<3;i++)line(hx+i*s,hy,hx+(3+i)*s,hy-3+i,lit)
    }else if(raised){
      if(girl){
        line(hx,hy,hx+5,hy-5,ink,4);line(hx,hy,hx+5,hy-5,'#627287',2)
        box(hx+4,hy-8,4,5,ink);box(hx+5,hy-7,3,3,gold)
        flash(hx+9,hy-6)
      }else{
        box(hx-3,hy-10,7,11,ink);box(hx-2,hy-9,5,8,crew?'#63799b':'#426884')
        box(hx-1,hy-8,3,2,'#bfe5f5');dot(hx,hy-2,ivory)
        if(!crew&&(strike||f===2))flash(hx+4,hy-9)
        if(crew&&f%4===1)line(hx+5,hy-6,hx+7,hy-8,gold)
      }
    }
  }
  box(-10,z+9,21,18,ink);box(-9,z+10,19,16,seam);box(-7,z+10,16,15,cloth)
  if(id==='carlo')for(let i=0;i<4;i++)box(-9,z+12+i*4,19,2,seam)
  if(crew){
    line(-6,z+11,0,z+20,'#91868a');line(6,z+11,0,z+20,'#91868a')
    box(-3,z+19,7,6,'#baa562');box(-2,z+20,5,3,ivory);box(-1,z+21,3,1,'#694951')
  }
  if(adept){
    arm(-6,z+11,8,z+25,6,'#324781','#497bb0')
    box(-10,z+24,20,3,'#35487d');box(-9,z+24,18,1,gold)
  }
  box(-3,z+6,8,7,shade);box(-2,z+7,6,5,skin)
  oval(0,z,10,12,ink);oval(0,z,9,11,shade);oval(2,z,8,10,skin)
  oval(-8,z+1,2,3,shade);dot(-8,z,lit);box(9,z+1,3,3,shade);box(9,z+1,2,2,skin)
  for(const x of [-2,6]){
    line(x-2,z-3,x+2,z-4,crew?ink:shade)
    box(x-1,z-1,4,blink?1:3,blink?ink:ivory)
    if(!blink)box(x+1,z-1,2,3,ink)
  }
  if(girl){
    oval(-3,z-8,10,6,ink);oval(-3,z-8,9,5,'#f1e2c6')
    box(0,z-12,7,7,'#956795');box(-10,z-6,26,2,ink);box(3,z-6,12,1,'#ae6580')
    box(-10,z-5,5,17,'#d88b41');line(-7,z-5,-8+wave,z+17,gold,2)
    line(-11,z,-11+wave,z+12,'#ffdc84')
  }else if(crew){
    oval(-3,z-7,8,5,'#633c47');oval(1,z-10,8,4,ink)
    line(-3,z-13,6,z-13,'#534157')
    oval(2,z+7,9,6,ink);box(-7,z+1,3,6,ink)
    for(const x of [-4,0,5])line(x,z+9,x+1,z+11,'#4a3449')
  }else if(adept){
    line(-4,z-8,2,z-10,lit);box(2,z-10,4,1,lit)
    line(-7,z+4,-5,z+6,shade)
  }else{
    oval(-2,z-8,10,6,ink);oval(-2,z-8,9,5,'#99474b')
    for(let x=-9;x<=6;x+=3)line(x,z-10,x-2,z-3-(x+9)%4,'#bf6254',2)
    for(const x of [-2,6]){
      box(x-3,z-2,7,1,ink);box(x-3,z+2,7,1,ink)
      box(x-3,z-2,1,5,ink);box(x+3,z-2,1,5,ink);dot(x-2,z-1,'#abf7f7')
    }
    box(1,z-1,2,1,ink);line(-9,z-2,-6,z-1,ink)
  }
  box(1,z+5,6,1+open,crew?'#a86664':ink)
  if(open)box(2,z+5,4,1,ivory)
  return true
}
