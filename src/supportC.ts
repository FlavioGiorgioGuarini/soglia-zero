const ids=new Set(['guideorb','infant','runner','debut','ward','responder','castaway','publisher','household'])
const ink='#170f27',milk='#fff2d6',gold='#ffd46b',cold='#acc7eb'
export function supportC(c:CanvasRenderingContext2D,id:string,f:number,pose:string,lip:number):boolean{
  if(!ids.has(id))return false
  const {round,abs,max,sqrt}=Math
  const box=(x:number,y:number,w:number,h:number,col:string)=>{
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(x:number,y:number,u:number,v:number,col:string,w=1){
    const n=max(1,abs(x-u),abs(y-v)),r=w>>1
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n-r,y+(v-y)*i/n-r,w,w,col)
  }
  function oval(x:number,y:number,w:number,h:number,col:string){
    for(let j=-h;j<=h;j++){
      const r=round(w*sqrt(1-j*j/((h+.28)**2)))
      box(x-r,y+j,2*r+1,1,col)
    }
  }
  function bead(x:number,y:number,w:number,h:number,col:string){
    oval(x,y,w+1,h+1,ink);oval(x,y,w,h,col)
  }
  function limb(x:number,y:number,u:number,v:number,w:number,shadow:string,col:string){
    line(x,y,u,v,ink,w+2);line(x,y,u,v,shadow,w);line(x+1,y-1,u+1,v-1,col,w-2)
  }
  const blink=f===7||pose==='hit',walk=pose==='walk',talk=pose==='talk'
  const wave=[0,1,2,1,0,-1,-2,-1][f],stride=walk?wave*3:0
  const force=pose==='attack'?[0,3,7,10,9,5,2,0][f]:0
  const bob=walk?-abs(wave):pose==='hit'?2:pose==='jump'?-4:(f>2&&f<6?-1:0)
  const open=lip>=0?lip:talk?[1,3,1,0,2,1,3,0][f]:force?2:0
  if(id==='guideorb'){
    const y=-35+wave*2
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+f*.08,r=13+(i+f)%4+force
      box(Math.cos(a)*r,y+Math.sin(a)*r,2,2,i%2?milk:gold)
    }
    oval(0,y,12+open,12+open,'#ffb34345');bead(0,y,8,8,'#da7837')
    oval(1,y-1,7,7,gold);oval(3,y-3,3,2,milk);box(4,y-6,1,6,'#ffffff')
    return true
  }
  if(id==='infant'){
    const y=-17+bob
    limb(-7,y+6,-16-stride,-3,6,'#9b6159','#f6bb8a')
    bead(-4,y+6,10,6,'#c9b6b5');oval(-3,y+4,10,4,milk)
    limb(4,y+5,9+stride,-3,5,'#b6705b','#ffd3a0')
    limb(10,y+5,16-stride+force,-3-force,4,'#ae605b','#f4be8d')
    bead(10,y-3,9,9,'#d58c6c');oval(12,y-4,7,8,'#ffcf99')
    for(let j=0;j<5;j++)oval(5+j*3,y-11-(j%2),2,2,ink)
    box(11,y-4,2,blink?1:3,ink);box(17,y-5,2,blink?1:3,ink)
    oval(15,y+1,2,1+open,ink);box(9,y,3,1,'#e97664')
    return true
  }
  const run=id==='runner',debut=id==='debut',ward=id==='ward',medic=id==='responder'
  const family=id==='household',editor=id==='publisher',space=id==='castaway'
  const coat=run?'#e24543':debut?'#4976c0':medic?'#429e8b':family?'#4868aa':editor?'#4b3546':milk
  const shade=run?'#8f2139':debut?'#293574':medic?'#175461':family?'#233973':editor?'#261d39':'#9291ac'
  const skin=family?'#a7cde3':medic?'#b96c52':ward?'#dca476':'#efb985'
  const mid=family?'#5e83b1':medic?'#743747':'#a35c51'
  const y=-36+bob+(run?3:0)+(space?-5+wave:0)
  const head=y-11+(pose==='hit'?2:0)
  if(space){
    bead(-10,y+4,6,12,'#b794b3');box(-15,y-4,7,15,milk)
    for(let i=0;i<=52;i++)box(-12-i*.68,y+9+9*Math.sin(i*.14+wave*.3),2,2,'#de95b6')
  }
  for(const s of [-1,1]){
    const x=s*5+stride*s+(space?s*4:0)
    const foot=space?-10+s*wave:walk?-3-max(0,s*wave*2):-3
    const leg=space?milk:medic?'#287c78':debut?'#3e5b97':run?'#523944':'#48435f'
    limb(4*s,y+14,4*s+stride*s*.4+(space?6:1),y+22,6,shade,leg)
    limb(4*s+stride*s*.4+(space?6:1),y+22,x,foot,5,shade,leg)
    bead(x+1,foot,4,2,space?cold:ink);box(x-2,foot+1,7,1,run?milk:'#887287')
  }
  const hem=family?-3:ward?y+22:y+16
  for(let j=y-1;j<=hem;j++){
    const w=8+(family||ward?Math.floor((j-y+2)*.15):0)
    box(-w-1,j,w*2+3,1,ink);box(-w,j,w*2+1,1,shade);box(-w+4,j,w*2-5,1,coat)
  }
  box(-7,y-3,15,4,coat);box(-4,y-3,8,3,skin)
  if(ward||editor||medic){
    line(-5,y-2,1,y+6,milk,2);line(6,y-2,1,y+6,milk,2)
    if(!medic){
      line(1,y+1,1,y+10,editor?'#af4454':'#403553',3)
      for(let j=0;j<3;j++)box(3,y+8+j*3,1,1,gold)
    }else{
      box(-6,y+5,5,6,milk);box(-5,y+6,3,1,'#bc4252');box(-4,y+5,1,3,'#bc4252')
      box(-5,y+9,3,1,ink)
    }
  }
  if(family){
    box(-10,y,21,4,gold);box(-12,hem-3,25,2,gold)
    line(-4,y+5,-6,hem-4,shade,2);line(5,y+5,8,hem-4,shade)
  }
  if(space){
    box(-7,y+4,15,7,ink);box(-6,y+5,13,5,cold)
    for(let k=0;k<3;k++)box(-5+k*4,y+6,2,2,k===f%3?'#fb453f':'#754875')
  }
  for(const s of [-1,1]){
    const elbow=s*(11+(space?4:0)),ey=y+8+(s*wave>>1)
    const x=family?7+s*4:debut&&s>0?7:editor&&s>0?13:elbow+s*2+force-stride*s
    const hand=family?y+10:debut&&s>0?y+2:editor&&s>0?y+4+wave:ey+6-force-(talk&&s>0?6+wave:0)-(space?11:0)
    limb(7*s,y,elbow,ey,5,shade,coat)
    limb(elbow,ey,x,hand,4,medic||run?mid:shade,medic||run?skin:coat)
    bead(x,hand,2,2,space?milk:skin)
    if(debut&&s>0){
      line(x,hand+1,x+1,y-5,ink,3);bead(x+1,y-5,3,3,'#595579');box(x,y-7,3,1,cold)
      line(x,hand+2,x+7,-1,ink)
    }
    if(editor&&s>0){line(x-2,hand-3,x+6,hand+3,gold,2);box(x+6,hand+3,2,1,ink)}
  }
  if(space){
    bead(1,head,11,11,milk);oval(4,head,9,8,'#784273');oval(5,head+1,8,7,'#342044')
    line(1,head-5,7,head-5,'#d698bf',2);line(7,head-5,10,head-2,'#ebb7eb',2)
    box(-9,head-4,4,8,'#ab859e');box(-9,head,3,2,f%2?gold:milk)
    return true
  }
  if(medic)for(let i=0;i<6;i++)oval(-9+Math.round(wave*i/5),head-3+i*3,5,5,ink)
  bead(0,head,8,9,mid);oval(2,head,6,8,skin);oval(-6,head+2,2,2,skin)
  if(family){
    box(-10,head-12,20,7,ink);box(-9,head-11,18,5,coat)
    box(-9,head-8,18,2,gold);box(1,head-11,3,3,gold)
    box(-9,head-5,4,16,cold);box(-8,head-4,1,13,milk)
  }else{
    const hair=editor?'#e2d4b8':ward?'#a46b46':ink
    for(let i=0;i<5;i++)oval(-6+i*3,head-7-i%2,3,run?4:3,hair)
    box(-8,head-7,3,8,hair);box(-5,head-9,6,1,editor?milk:'#625069')
  }
  for(const x of [0,6]){
    box(x-1,head-3,3,1,ink);box(x,head-1,2,blink?1:3,ink)
    if(!blink)box(x,head-1,1,1,milk)
    if(ward||editor){box(x-2,head-2,5,1,ink);box(x-2,head+2,5,1,ink);box(x-2,head-2,1,5,ink);box(x+2,head-2,1,5,ink);box(x-1,head-1,1,2,cold)}
  }
  box(3,head+2,2,1,mid)
  if(editor){oval(1,head+4,6,4,'#cdbca4');box(-3,head+3,9,2,milk)}
  box(1,head+5,4,1+open,ink)
  if(open>1)box(2,head+6,2,1,'#f08983')
  if(family){
    const by=y+6+(f%4===0?-1:0)
    bead(6,by+3,9,5,'#7395c1');line(0,by+1,8,by+6,cold,3)
    bead(12,by,5,5,milk);oval(13,by,4,4,skin)
    box(11,by,2,1,ink);box(15,by,2,1,ink);box(13,by+2,2,1,mid)
    line(-9,y+8,5,by+8,coat,4);bead(6,by+8,2,2,skin)
  }
  return true
}
