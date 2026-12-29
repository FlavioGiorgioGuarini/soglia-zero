// Local coordinates, facing right. The sprite atlas supplies horizontal flips.
const ink='#160f27', white='#fff1db', blue='#415485', lilac='#958fb1'
const cast=new Set(['edo','pettinati','manager','band','silvano','vanessa'])
export function supportA(c:CanvasRenderingContext2D,id:string,f:number,pose:string,lip:number):boolean{
  if(!cast.has(id))return false
  const {round,sin,cos,abs}=Math
  const box=(x:number,y:number,w:number,h:number,col:string)=>{
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))
  }
  const dot=(x:number,y:number,col:string)=>box(x,y,1,1,col)
  const oval=(x:number,y:number,w:number,h:number,col:string)=>{
    for(let i=-h;i<=h;i++){
      const r=round(w*Math.sqrt(1-i*i/((h+.24)**2)))
      box(x-r,y+i,2*r+1,1,col)
    }
  }
  const line=(x:number,y:number,u:number,v:number,col:string,w=1)=>{
    const n=Math.max(1,abs(x-u),abs(y-v)),r=w>>1
    for(let i=0;i<=n;i++)box(x+(u-x)*i/n-r,y+(v-y)*i/n-r,w,w,col)
  }
  const wave=[0,1,2,1,0,-1,-2,-1][f],walk=pose==='walk',hit=pose==='hit'
  const talk=pose==='talk',force=pose==='attack'?[0,1,5,8,7,5,2,0][f]:0
  const mouth=lip>=0?lip:talk?[1,3,2,0,2,1,0,3][f]:hit||force?2:0
  const blink=f===7||hit
  const bob=walk?-abs(wave):hit?2:pose==='jump'?-3:f>=3&&f<=5?-1:0

  if(id==='silvano'||id==='vanessa'){
    // My Drama Butterfly. Caterpillars move in a travelling wave of segments.
    const soft=id==='vanessa'
    const edge=soft?'#912938':'#21251a',body=soft?'#bad04e':'#445b2c'
    const rim=soft?'#f4df58':'#869231',hair=soft?'#c73d26':'#242132'
    for(let j=0;j<7;j++){
      const x=-24+j*6,y=-8-round(2*sin(j*.92-f*.785))-(j>4?(j-4)*3:0)
      const r=j<2?4+j:6
      line(x-2,y+r-2,x-3+wave,-2,ink,2)
      box(x-5+wave,-2,5,2,edge)
      const reach=soft?3:6
      line(x-2,y-r+1,x-5,y-r-reach,hair)
      line(x+1,y-r,x+wave,y-r-reach+1,hair)
      oval(x,y,r+1,r,edge);oval(x+1,y-1,r-1,r-1,body)
      oval(x+1,y-3,2,1,rim);dot(x-1,y+1,soft?'#f67427':'#e0ca46')
    }
    const x=15+round(force*.5),y=-23+bob-wave
    line(x-4,y-8,x-8+wave,y-15,hair,2)
    line(x+2,y-8,x+4+wave,y-16,hair,2)
    oval(x-8+wave,y-15,2,1,edge);oval(x+4+wave,y-16,2,1,edge)
    oval(x,y,11,11,edge);oval(x+1,y,9,10,body)
    line(x-6,y-7,x+4,y-9,rim,2)
    if(soft){
      oval(x+3,y,8,8,'#da412a');oval(x+3,y,6,7,'#f8cb66')
      line(x-5,y-3,x-8,y-5,edge,2);line(x-4,y-5,x-6,y-8,edge)
      box(x-3,y+1,2,1,edge)
    }else{
      for(let j=0;j<9;j++){
        const a=2.1+j*.43
        line(x+round(9*cos(a)),y+round(9*sin(a)),x+round(15*cos(a)),y+round(15*sin(a)),hair)
      }
    }
    oval(x+3,y-3,5,4,ink);oval(x+3,y-3,4,3,white)
    if(blink)box(x-1,y-5,9,5,edge)
    else {oval(x+5,y-3,2,3,ink);dot(x+6,y-5,white)}
    oval(x+5,y+4,6,2+mouth,ink)
    for(let i=0;i<5;i++)box(x+1+i*2,y+2-mouth,1,1+i%2,white)
    if(mouth)box(x+3,y+4+mouth,5,1,'#fb666a')
    return true
  }
  if(id==='pettinati'){
    // In the parking lot the driver is visible only as a silhouette.
    const y=-13+bob,steel='#274979',shine='#618cbd',glass='#152c54'
    for(let i=0;i<2;i++){
      const x=i?21:-20
      oval(x,-7,7,7,ink);oval(x,-7,4,4,lilac);oval(x,-7,3,3,glass)
      for(let k=0;k<4;k++){
        const a=(f*.25+k)*Math.PI/2
        line(x,-7,x+round(cos(a)*3),-7+round(sin(a)*3),shine)
      }
    }
    for(let j=0;j<=13;j++){
      const a=-18-round(j*.74),b=8+j
      box(a,y-21+j,b-a+1,1,ink)
      if(j>0)box(a+2,y-21+j,b-a-3,1,j===1?shine:steel)
      if(j>2)box(a+5,y-21+j,b-a-8,1,glass)
    }
    line(-5,y-18,-5,y-8,steel,3)
    line(7,y-18,15,y-10,'#9bcee0',2)
    oval(2,y-14,3,3,ink);oval(2,y-9,5,3,ink)
    line(2,y-11,9,y-12,ink,2)
    box(-32,y-9,62,12,ink);box(-29,y-8,58,9,steel)
    box(-30,y-7,58,2,shine);box(-13,y+1,27,3,glass)
    box(-32,y-4,5,3,'#e53f3c');box(-32,y-4,4,1,'#ffb169')
    box(25,y-6,5,3,'#ffe690');box(27,y-6,3,2,white)
    box(-9,y-5,5,1,lilac);box(0,y-5,5,1,lilac)
    line(-4,y-8,-4,y+1,glass)
    for(let j=0;j<3;j++)box(-39-((f*3+5*j)%10),y+j*3,5+2*j,1,'#abd4eb')
    return true
  }

  const edo=id==='edo',manager=id==='manager',band=id==='band'
  const skin=band?'#a96146':'#e7a473',skinHi=band?'#e59063':'#ffce99',skinLo=band?'#61314a':'#ab5550'
  const coat=edo?'#282645':band?'#bd285b':'#c6b5b3'
  const shadow=edo?'#171631':band?'#692044':'#706181'
  const rim=edo?'#49527c':band?'#fa4971':'#fff1d2'
  const pants=manager?blue:edo?'#282541':'#44314f'
  const limb=(x:number,y:number,a:number,b:number,width:number,col:string,hi:string)=>{
    line(x,y,a,b,ink,width+2);line(x,y,a,b,col,width);line(x+1,y-1,a+1,b-1,hi,2)
  }
  for(const side of [-1,1]){
    const stride=walk?side*wave*3:0,foot=side*5+stride
    const lift=pose==='jump'?6:walk&&((f>4)===(side>0))?3:0
    const knee=side*4+round(stride*.5)+lift
    limb(side*4,-21+bob,knee,-12-lift,6,pants,manager?'#6576a0':'#484465')
    limb(knee,-12-lift,foot,-4-lift,5,pants,manager?'#64759a':'#484465')
    box(foot-3,-5-lift,10,5,ink);box(foot-2,-4-lift,6,2,blue)
    box(foot-2,-2-lift,8,1,edo?lilac:white)
  }
  c.save();c.translate(hit?-3:0,bob)
  // Outer arm behind the shirt, near arm in front of props.
  const arm=(side:number)=>{
    const fore=side===1,xx=side*9
    const x=edo?(fore?18+force:7):fore?16+force:band?-3:-12
    const y=edo?-25+wave:fore?(talk?-40+wave:-28-force):band?-24:-20
    const elbow=edo?side*11:side*13
    limb(xx,-34,elbow,-26,5,coat,rim)
    limb(elbow,-26,x,y,4,band?coat:skin,band?rim:skinHi)
    oval(x,y,3,3,ink);oval(x,y,2,2,skin);box(x,y-2,2,2,skinHi)
    if(manager&&fore)line(x+1,y-1,x+5,y-3,skinHi,2)
  }
  arm(1)
  box(-9,-37,19,19,ink);box(-8,-36,17,17,shadow);box(-5,-36,13,16,coat)
  box(-5,-38,11,5,skinLo);box(-3,-38,8,4,skin)
  if(edo){
    // Blue sweatshirt knotted at the waist, neck pass and folded towels.
    box(-10,-23,20,5,blue);box(-8,-21,17,1,'#6376a4')
    line(-6,-21,-12,-12,blue,4);line(-4,-21,-2,-13,blue,3)
    line(-6,-35,1,-25,'#a63951');line(6,-35,1,-25,'#a63951')
    box(-1,-26,6,6,lilac)
    for(let j=0;j<5;j++){
      const x=2+round(wave*j*.34),y=-30-j*4+wave
      box(x-1,y,17,5,ink);box(x,y,15,4,'#a198b5')
      box(x+1,y,13,2,'#ede3dd');box(x+2,y,9,1,white)
      box(x+2,y+2,4,1,'#7b738f');box(x+13,y+1,2,2,'#d7cbd4')
    }
  }else if(manager){
    line(-7,-37,-2,-32,white,2);line(7,-37,4,-32,white,2)
    line(-5,-36,2,-27,'#952b43',2);line(6,-36,2,-27,'#952b43',2)
    box(-1,-28,7,9,ink);box(0,-27,5,7,white)
    box(0,-26,5,1,blue);box(1,-24,3,2,'#a6a8c9');box(0,-21,5,1,'#cf3932')
  }else{
    box(-3,-35,8,15,ink)
    for(let j=0;j<7;j++)box(-3,-34+j*2,8,1,white)
    box(-7,-35,2,15,rim);box(6,-35,2,15,rim)
    box(-8,-29,5,2,'#4ab6af');box(5,-29,4,2,'#4ab6af')
    box(-7,-37,5,2,'#447f86');box(5,-37,5,2,'#447f86')
  }
  arm(-1)
  if(band){
    const y=-23+wave
    oval(2,y,6,6,ink);oval(2,y,4,4,'#8794b5');oval(2,y+1,4,4,coat)
    for(const x of [-3,6]){box(x-2,y,5,6,ink);box(x-1,y+1,2,4,'#4f7490')}
  }

  const x=1+(hit?-2:0),y=-46
  const hair=manager?'#e5af40':edo?'#332741':'#20162e'
  if(edo){
    line(-6,y-1,-11,y+2,hair,4)
    line(-11,y+2,-14+wave,y+12,ink,4)
    line(-11,y+2,-14+wave,y+12,'#4f3d5e',2)
    box(-11,y,3,2,'#b35969')
  }
  oval(x,y,9,11,ink);oval(x+1,y,7,10,skinLo)
  oval(x+2,y,6,9,skin);oval(x+4,y-2,4,6,skinHi)
  oval(x-6,y+1,2,3,skin);dot(x-6,y+1,skinLo)
  if(band){
    for(let i=0;i<10;i++){
      const u=x+i*2-10,v=y-8-((i*3)%4)
      line(x,y-6,u,v,hair,4)
      const tip=u+round((i-5)*.8)+wave
      line(u,v,tip,v+(i%3)*3-2,hair,3)
      dot(tip,v+(i%3)*3-3,'#63354d')
    }
    oval(x+2,y+7,6,4,hair);box(x-5,y+1,3,7,hair)
    line(x-3,y+5,x+6,y+3,hair,2)
  }else{
    oval(x-1,y-8,8,4,ink);oval(x-1,y-8,7,3,hair)
    box(x-8,y-8,4,8,hair);line(x-6,y-7,x-2,y-8,hair,3)
    if(manager){
      box(x-6,y-11,12,2,'#ffd978')
      line(x-6,y-8,x-4,y-1,'#a5552b',2)
      box(x-6,y-12,14,2,ink);line(x+7,y-12,x+8,y-9,ink,2)
      line(x-5,y+4,x+1,y+9,'#a25339',2);line(x+1,y+9,x+5,y+8,'#a25339',2)
      box(x+1,y+3,6,1,'#7c422d')
    }else line(x-7,y-9,x+5,y-10,'#615479')
  }
  for(const xx of [x+1,x+6]){
    line(xx-2,y-4+(manager?0:1),xx+1,y-3,ink)
    box(xx-1,y-1,3,blink?1:2,blink?ink:white)
    if(!blink)box(xx,y-1,1,2,ink)
  }
  box(x+4,y,2,2,skinLo);dot(x+4,y,skinHi)
  box(x+1,y+5,5,1+mouth,ink)
  if(mouth){box(x+1,y+5,4,1,white);if(mouth>1)box(x+2,y+5+mouth,3,1,'#e4726d')}
  c.restore()
  return true
}
