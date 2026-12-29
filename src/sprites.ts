// Each pose is an eight-frame strip. Colours are painted at scene resolution,
// never interpolated. Nothing is loaded from the comic at runtime.
type C = CanvasRenderingContext2D
const W=112,H=94,X=56,Y=91
const atlas = new Map<string,{canvas:HTMLCanvasElement, drawn:Set<number>}>()
const ink='#160f25',cream='#fff1d2',ice='#bfeafa',gold='#ffd76a',red='#d5333d',ruby='#761631'
const aliases:Record<string,string>={biondo:'blond',yanuhk:'blond',matita:'soldier',perla:'pearl',osmoroth:'ozmoroth'}
export function sprite(c:C,id:string,x:number,y:number,t:number,pose:string,flip:boolean,scale:number):void{
  id=aliases[id]??id
  const key=id+':'+pose
  const f=Math.floor(Math.abs(t)*(pose==='walk'?12:pose==='attack'?15:pose==='talk'?9:5))%8
  let strip=atlas.get(key)
  if(!strip){
    const canvas=document.createElement('canvas')
    canvas.width=W*4;canvas.height=H*2
    strip={canvas,drawn:new Set()}
    atlas.set(key,strip)
  }
  const u=(f%4)*W,v=(f>>2)*H
  if(!strip.drawn.has(f)){
    const ctx=strip.canvas.getContext('2d')!
    ctx.save()
    ctx.beginPath();ctx.rect(u,v,W,H);ctx.clip()
    ctx.translate(u+X,v+Y)
    paint(ctx,id,f,pose)
    ctx.restore()
    strip.drawn.add(f)
  }
  c.save()
  c.imageSmoothingEnabled=false
  c.translate(Math.round(x),Math.round(y))
  c.scale(flip?-scale:scale,scale)
  c.drawImage(strip.canvas,u,v,W,H,-X,-Y,W,H)
  c.restore()
}

function paint(c:C,id:string,f:number,pose:string){
  const round=Math.round
  const rect=(x:number,y:number,w:number,h:number,col:string)=>{
    c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))
  }
  const dot=(x:number,y:number,col:string)=>rect(x,y,1,1,col)
  const oval=(x:number,y:number,rx:number,ry:number,col:string)=>{
    rx=round(rx);ry=round(ry)
    for(let i=-ry;i<=ry;i++){
      const a=round(rx*Math.sqrt(1-i*i/((ry+.28)**2)))
      rect(x-a,y+i,2*a+1,1,col)
    }
  }
  const line=(x:number,y:number,a:number,b:number,col:string,w=1)=>{
    const n=Math.max(Math.abs(x-a),Math.abs(y-b),1),r=w>>1
    for(let i=0;i<=n;i++)rect(x+(a-x)*i/n-r,y+(b-y)*i/n-r,w,w,col)
  }
  function poly(col:string,...pts:number[]){
    const yy=pts.filter((_,i)=>i%2)
    for(let y=Math.min(...yy);y<=Math.max(...yy);y++){
      const xs:number[]=[]
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
        if((pts[i+1]>y)!==(pts[j+1]>y))xs.push(round(pts[i]+(pts[j]-pts[i])*(y-pts[i+1])/(pts[j+1]-pts[i+1])))
      }
      xs.sort((a,b)=>a-b)
      for(let i=0;i<xs.length-1;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,col)
    }
  }
  function limb(x:number,y:number,a:number,b:number,w:number,shade:string,base:string,rim:string){
    line(x,y,a,b,ink,w+2)
    line(x,y,a,b,shade,w)
    line(x+1,y-1,a+1,b-1,base,w-2)
    line(x+(w>>1),y-(w>>1),a+(w>>1),b-(w>>1),rim)
  }
  const walk=pose==='walk',leap=pose==='jump',talk=pose==='talk',hit=pose==='hit',strike=pose==='attack'
  const wave=[0,1,2,1,0,-1,-2,-1][f], stride=walk?[0,5,7,5,0,-5,-7,-5][f]:0
  const bob=walk?[0,-1,-2,-1,0,-1,-2,-1][f]:leap?-2:hit?2:(f>=3&&f<=5?-1:0)
  const reach=strike?[0,2,8,13,12,8,4,0][f]:0
  const mouth=talk?[1,3,2,0,2,1,0,3][f]:hit||strike?2:0
  const blink=f===7&&!talk&&!walk
  function glint(x:number,y:number,col:string,r=2){
    rect(x-r,y,2*r+1,1,col);rect(x,y-r,1,2*r+1,col);dot(x,y,'#ffffff')
  }
  function flame(x:number,y:number){
    const a=wave
    poly('#ff4520',x-3,y,x-5,y-7,x-2,y-6,x+a,y-12,x+1,y-6,x+4,y-8,x+3,y,x,y+1)
    poly('#ff9f20',x-2,y,x-2,y-5,x,y-3,x+1+a,y-8,x+2,y)
    rect(x-1,y-3,2,3,'#fff686');dot(x+a+3,y-11,gold)
  }
  function curls(x:number,y:number,blond=false){
    const base=blond?'#eea52a':'#21172d',sh=blond?'#a14619':'#30223c',hi=blond?'#fff189':'#645177'
    oval(x-2,y,13,10,ink)
    const knots=[[-13,4,4],[-14,-2,4],[-11,-6,5],[-6,-9,4],[-2,-10,4],[4,-9,5],[9,-7,4],[11,-4,3],[8,0,4],[-9,6,5],[-13,8,3],[-15,0,3]]
    for(const [j,[px,py,r]] of knots.entries()){
      const a=x+px+((walk||leap)&&px<0?-2:0),b=y+py+(j%3===0?Math.sign(wave):0)
      oval(a,b,r,r,ink);oval(a,b-1,r-1,r-1,base)
      line(a-r+1,b-1,a-1,b-r+1,sh);rect(a-1,b-r,2,1,j%2?hi:sh)
      dot(a+1,b-r+1,sh);dot(a-2,b+1,sh)
      if(j%2===0){dot(a-r-1,b-1,hi);dot(a-r-2,b-2,ink)}
    }
  }
  function capaFace(x:number,y:number,blond=false){
    curls(x,y,blond)
    const skin=blond?'#ffc78d':'#eb9d6c',light='#ffda98',dim='#ac5350',hair=blond?'#b16219':ink
    oval(x+2,y+2,9,10,ink);oval(x+2,y+1,8,9,dim);oval(x+4,y+1,6,8,skin)
    rect(x+1,y-5,8,5,skin);rect(x+7,y-4,2,4,light)
    oval(x-6,y+3,2,2,dim);dot(x-6,y+2,light)
    for(const dx of [-5,-3,-2,1,6,9]){
      const r=dx<0?3:2
      oval(x+dx,y-6,r,r,hair);dot(x+dx-1,y-6,blond?gold:'#564162')
    }
    rect(x-5,y-4,2,9,hair)
    line(x-2,y-3,x+2,y-2,hair,2);line(x+6,y-2,x+9,y-3,hair,2)
    for(const dx of [-1,6]){
      if(!blink&&!hit){
        rect(x+dx,y,4,2,cream);rect(x+dx+2,y,2,2,ink);dot(x+dx+2,y,blond?ice:'#a6eafd')
      }else rect(x+dx,y+1,4,1,ink)
    }
    line(x+5,y,x+6,y+3,dim);rect(x+4,y+3,3,1,dim);dot(x+6,y+2,light)
    line(x-4,y+3,x,y+8,hair,2)
    poly(hair,x-2,y+5,x+1,y+7,x+4,y+5,x+9,y+6,x+10,y+11,x+7,y+14,x+1,y+12,x-2,y+9)
    line(x,y+5,x+4,y+4,hair);line(x+4,y+4,x+9,y+5,hair)
    rect(x+2,y+6,6,1+mouth,skin)
    if(mouth){rect(x+3,y+6,5,mouth,'#692130');rect(x+3,y+6,4,1,cream);if(mouth>1)rect(x+4,y+5+mouth,3,1,'#fb7161')}
    rect(x+6,y+11,2,1,blond?gold:'#473757')
  }
  function pilot(earth=false){
    const base=earth?'#33415a':'#ecdfc8',shade=earth?'#1e213d':'#877f9a',rim=earth?'#655f76':'#fff9e0'
    const pants=earth?'#242039':'#daccca'
    for(const side of [1,-1]){
      const foot=side*4+side*stride+(leap?side*4:0)
      const lift=leap?(side===1?8:4):walk&&((side>0&&f>4)||(side<0&&f<4))?4:0
      const kx=side*4+round(side*stride/2)+(lift?4:0),ky=-11-lift
      limb(side*3,-20+bob,kx,ky,6,shade,pants,rim)
      if(!earth)line(side*3-2,-20+bob,kx-2,ky,ruby,2)
      limb(kx,ky,foot,-4-lift,5,shade,pants,rim)
      oval(kx,ky,3,2,ink);oval(kx,ky-1,2,1,shade);dot(kx+1,ky-2,rim)
      rect(foot-3,-5-lift,9,5,ink);rect(foot-2,-5-lift,5,3,shade)
      rect(foot-1,-3-lift,6,2,pants);rect(foot-2,-2-lift,7,1,earth?ice:red);dot(foot+4,-3-lift,cream)
    }
    const tx=hit?-4:walk?1:0
    c.save();c.translate(tx,bob)
    const arm=(s:number)=>{
      const ax=s*9,ay=-34
      const ex=s*11-s*round(stride*.5),ey=-27-(leap?6:0)-(strike&&s>0?5:0)
      const hx=ex-s*round(stride*.65)+(s>0?reach+2:0)
      const hy=ey+((talk&&s>0)||leap?-6:strike&&s>0?-2:6)
      limb(ax,ay,ex,ey,5,shade,base,rim);limb(ex,ey,hx,hy,4,shade,earth?'#dc916e':base,rim)
      rect(hx-3,hy-2,6,4,ink);rect(hx-2,hy-2,4,3,earth?'#e69b68':red)
      oval(hx+1,hy+2,3,2,ink);rect(hx-1,hy+1,5,3,earth?'#e7a26e':shade)
      rect(hx+1,hy+1,3,2,earth?'#ffd494':rim)
      if(reach>6&&s>0)glint(hx+7,hy,ice,3)
    }
    arm(1)
    poly(ink,-10,-35,-6,-39,6,-39,10,-34,7,-24,8,-18,-8,-18)
    poly(shade,-9,-35,-5,-38,5,-38,9,-34,6,-24,6,-19,-7,-19)
    poly(base,-6,-34,-4,-38,6,-37,8,-33,5,-29,6,-24,2,-23,-5,-25)
    line(-5,-33,6,-35,rim);line(-3,-25,4,-24,rim)
    if(!earth){
      rect(-7,-23,14,3,ruby);rect(-4,-23,11,2,red);rect(0,-23,4,2,ice)
      rect(-7,-38,15,4,red);line(-4,-36,-3,-28,ruby);line(-3,-28,-5,-26,ruby);rect(-5,-26,1,4,ruby)
      oval(5,-31,2,2,'#445069');glint(5,-31,ice,1)
    }
    arm(-1)
    if(!earth){oval(-9,-34,4,4,ink);oval(-9,-34,3,3,shade);oval(-8,-35,2,2,base);dot(-8,-36,cream)}
    capaFace(1,-45)
    c.restore()
  }
  function magma(small:boolean){
    const base='#e13620',shade='#8a1b29',glow='#ff8d21'
    const z=small?-9:-48+bob
    for(const s of [-1,1]){
      const foot=s*(small?8:9+stride)
      if(!small){
        limb(s*6,-21,s*11+round(s*stride/2),-12,9,shade,base,glow)
        limb(s*11+round(s*stride/2),-12,foot,-4,6,shade,base,glow)
        rect(foot-3,-4,10,4,ink);rect(foot-2,-4,8,2,base)
        line(foot,-4,foot+3,-2,gold)
      }else{
        oval(foot,-4,5,4,ink);oval(foot,-4,4,3,base);rect(foot-4,-2,10,2,glow)
      }
    }
    if(!small){
      oval(0,z+16,16,19,ink);oval(0,z+16,15,18,shade)
      oval(3,z+14,13,16,base);oval(6,z+12,9,11,'#f04c1f')
      for(let j=0;j<8;j++){
        const a=-10+j*3,b=z+19+((j*7)%11)
        line(a,b,a+2,b-5,glow,2);dot(a+2,b-6,gold)
      }
      for(const s of [1,-1]){
        const ex=s*19-s*round(stride/2),ey=z+18
        const hx=ex+(s>0?reach+4:2),hy=ey+(s>0&&(strike||talk)?-10:9)
        limb(s*10,z+9,ex,ey,9,shade,base,glow)
        limb(ex,ey,hx,hy,7,shade,base,glow)
        oval(hx,hy,5,4,ink);oval(hx,hy,4,3,base)
        line(ex-1,ey-5,ex+1,ey-3,gold,2);dot(ex+2,ey-2,gold)
        for(let i=0;i<3;i++)rect(hx-3+3*i,hy,1,3,shade)
      }
      if(reach>6)flame(40,z+5)
    }
    c.save();c.translate(small?0:2,z)
    if(small)c.scale(.8,.8)
    oval(0,0,14,9,ink);oval(0,-1,13,8,base)
    oval(3,4,10,4,shade);oval(4,4,9,3,small?glow:base)
    flame(-2,-7)
    for(const x of [-8,10]){
      oval(x,-6,5,6,ink);oval(x,-6,4,5,glow)
      oval(x+1,-6,4,4,ink)
      if(blink||hit)rect(x-3,-7,9,6,base)
      else{rect(x+1,-9,2,2,cream);dot(x+3,-6,cream)}
    }
    rect(-4,-2,2,1,shade);dot(5,-2,shade)
    line(-9,0,-1,3,ink);rect(-1,3,11,1,ink);line(10,3,13,0,ink)
    if(mouth){oval(4,3,7,mouth,ink);rect(1,3+mouth-1,7,1,'#ff8387')}
    line(-12,-2,-9,0,glow);line(-7,-3,-5,-6,glow);dot(-8,-2,gold)
    c.restore()
  }

  function idea(){
    const a='#9e527f',b='#d88fb4',d='#ffbad5',z=-44-wave
    c.save();c.translate(0,z)
    poly(a,-9,10,6,8,4,23,9,34,4,42,-5+wave,44,-13+wave,40,-4,37,-3,31,-6,26)
    poly(b,-6,11,5,11,2,21,6,33,2,41,-5+wave,43,-1,37,-6,26,-4,20)
    for(let i=0;i<22;i++)dot(((i*19+f)%15)-8,21+(7*i+f)%23,d)
    for(const s of [-1,1]){
      const ex=s*12,ey=17+s*wave,hx=s*(18+(s>0?reach:0)),hy=ey-(talk||strike?9:3)
      limb(s*5,10,ex,ey,4,a,b,d)
      line(ex,ey,hx,hy,b,3);line(ex,ey-1,hx,hy-1,d)
      for(let i=0;i<3;i++)line(hx,hy,hx+s*(3+i),hy-i,d)
      glint(hx+s*3,hy-4,d,1+((f+s+3)%3))
    }
    oval(1,-1,9,11,a);oval(2,-2,8,10,b)
    for(let i=0;i<5;i++){
      const tx=-8+3*i
      poly(i%2?d:b,tx,-5,tx-7+wave,-11-i,tx-10+wave,-15-i,tx+3,-11,tx+5,-6)
      dot(tx-12+wave,-16-i,d)
    }
    if(!blink){line(-4,-2,0,0,cream,2);line(5,0,8,-2,cream,2)}
    else{rect(-4,0,4,1,a);rect(5,0,4,1,a)}
    glint(2,-6,'#ffeaf1',2)
    if(mouth)oval(4,5,2,mouth-1,a)
    c.restore()
  }

  function darktar(){
    const a='#1c1738',b='#373461',d='#6389ba',z=-54+bob
    for(const s of [-1,1]){
      const foot=s*(7+stride),ky=-15+(leap?-5:0)
      limb(5*s,-28,8*s+round(stride*s/2),ky,7,a,b,d)
      limb(8*s+round(stride*s/2),ky,foot,-4,5,ink,a,b)
      oval(foot+2,-3,6,2,ink);rect(foot-2,-4,7,1,b)
    }
    oval(0,z+18,12,16,ink);oval(0,z+17,10,15,a)
    for(let i=0;i<5;i++){
      const x=-9+4*i
      line(x,z+7,x+3,z+17,b,2);line(x+3,z+17,x,z+25,b)
    }
    for(const s of [-1,1]){
      const ex=s*18,ey=z+20+s*wave
      const hx=ex+s*6+(s>0?reach:0), hy=ey+((talk||strike)&&s>0?-13:12)
      limb(8*s,z+8,ex,ey,6,a,b,d);limb(ex,ey,hx,hy,5,ink,a,d)
      oval(hx,hy,3,3,ink)
      for(let j=-2;j<=2;j++){
        const ty=hy+Math.sign(hy-ey)*(6-Math.abs(j))
        line(hx+j,hy,hx+j*2+2,ty,ink,2)
        dot(hx+j*2+2,ty,d)
      }
    }
    c.save();c.translate(1,z)
    oval(-3,-1,14,16,ink)
    for(let i=0;i<5;i++){
      const x=-14+i*4
      line(x,-10,x+wave-3,-17-i%3,ink,3)
      line(x+wave-3,-17-i%3,x+wave,-19-i%3,ink,2)
      dot(x,-13,b)
    }
    oval(3,0,11,13,ink);oval(3,0,10,12,'#b3aeca');oval(5,-1,8,11,'#fbeddc')
    for(let i=-5;i<6;i+=2){line(-6,2*i,-4,round(1.7*i),i%3?a:b);dot(7+i,-10,'#b0a7b3')}
    for(const x of [1,9])oval(x,-3,1,blink?0:2,ink)
    line(-1,7,3,4,ink,2);rect(3,3,5,2,ink);line(8,4,11,7,ink,2)
    if(mouth)oval(5,6,5,mouth,ink)
    if(hit){rect(1,-1,1,5,ink);rect(9,-1,1,4,ink)}
    c.restore()
  }

  function robe(pater:boolean){
    const back=pater?'#22214d':'#9e4621',base=pater?'#454480':'#e78022',hi=pater?'#707fc1':gold
    const z=pater?-52+bob:-40+bob
    poly(ink,-14,z+8,12,z+8,18,-1,-18,-1)
    poly(back,-13,z+9,11,z+9,16,-2,-16,-2)
    poly(base,-8,z+8,10,z+8,14,-3,-8,-3)
    poly('#df9328',-5,z+10,7,z+10,7,-4,-3,-4)
    rect(-12,z+24,24,4,back)
    line(-8,z+15,-12,-5,hi);line(9,z+11,13,-5,hi)
    for(const s of [-1,1]){
      const ex=s*18,ey=z+20,hx=ex+s*4+(s>0?reach:0),hy=ey-9+wave
      limb(s*9,z+11,ex,ey,8,back,base,hi)
      limb(ex,ey,hx,hy,7,back,base,hi)
      oval(hx,hy,3,3,ink);oval(hx,hy,2,2,pater?ice:cream)
      rect(s*10-5,z+7,10,4,gold)
      if(pater&&s>0){
        line(hx,hy-21,hx,-2,ink,4);line(hx,hy-21,hx,-2,'#b8814d',2)
        poly(ink,hx-5,hy-19,hx,hy-34,hx+5,hy-19,hx,hy-13)
        poly(hi,hx-3,hy-19,hx,hy-30,hx+3,hy-19,hx,hy-14)
        glint(hx,hy-19,ice,2)
      }
    }
    if(!pater){capaFace(0,z,true);return}
    c.save();c.translate(0,z)
    poly(ink,-11,2,-11,-30,8,-30,10,5);rect(-10,-29,18,27,base)
    rect(-9,-28,4,22,back);rect(5,-28,2,21,hi);rect(-8,-7,17,2,gold)
    oval(1,2,8,10,ink);oval(2,2,7,9,'#8a98ae');rect(3,-3,5,10,'#c7cdbc')
    line(-4,-1,0,0,cream,2);line(4,0,8,-2,cream,2);dot(-1,1,ink);dot(6,1,ink)
    line(3,0,4,5,back)
    poly(cream,-6,3,-2,7,3,5,8,6,8,15,3,21,-4,16)
    for(let i=0;i<4;i++)line(-4+i*3,10,-3+i*3,13+i%2*3,'#9b9dad')
    rect(0,7,6,1+mouth,ink)
    c.restore()
  }
  function caravan(){
    const a='#52516b',b='#8785a0',d='#c1c4cf'
    c.save();c.translate(0,-16+Math.sign(wave))
    const plume=wave+10
    for(const dy of [-3,4]){
      poly('#3b79bc',-30,dy-4,-35-plume,dy,-30,dy+4)
      poly('#42e2ff',-30,dy-3,-31-plume,dy,-30,dy+3)
      rect(-38,dy-1,8,2,cream);dot(-39-plume,dy,ice)
    }
    for(const k of [-6,4]){
      oval(k,10,5,5,ink);oval(k,10,3,3,a);oval(k,10,2,2,d);dot(k,10,a)
    }
    rect(-33,-7,68,16,ink);rect(-28,-11,58,22,ink)
    rect(-25,-13,50,24,ink);rect(-31,-9,63,18,ink)
    rect(-31,-7,64,15,a);rect(-27,-10,57,18,b);rect(-24,-12,48,20,b)
    rect(-30,-6,62,10,b);rect(-27,-10,54,2,d);rect(-23,-12,48,1,d)
    rect(-30,1,63,3,d);rect(-27,4,58,2,b);rect(-25,7,56,2,a)
    rect(-24,-11,38,1,cream);rect(-18,-14,22,2,a);rect(-12,-15,14,1,d)
    for(const [x,w] of [[-25,12],[-10,7],[0,7],[11,8],[23,9]]){
      rect(x-1,-8,w+2,9,a);rect(x,-7,w,7,ink);rect(x+1,-6,w-2,5,'#433e75')
      rect(x+1,-6,w-2,1,ice);line(x+1,-3,x+3,-5,'#689bd2')
      if(x===23||x===-25)rect(x+3,-3,w-4,2,gold)
    }
    rect(10,1,1,8,a);rect(19,1,1,8,a);rect(15,2,3,1,ink)
    for(let i=0;i<5;i++)rect(-5+2*i,4,1,4,a)
    for(let i=0;i<10;i++)dot(-22+5*i,2,a)
    rect(31,2,3,3,gold);rect(-31,2,3,2,red);rect(-25,8,53,1,b)
    if(f<3)glint(-22+f*10,-9,cream,2)
    if(strike)glint(37,3,gold,2+Math.abs(wave))
    c.restore()
  }

  function guard(captain:boolean){
    const base=captain?'#efe082':'#dd9b38',shade=captain?'#bb8a4c':'#864234',z=(captain?-51:-42)+bob
    for(const s of [-1,1]){
      const foot=s*6+s*stride
      limb(s*6,-21,foot,-4,7,ruby,red,'#f96140')
      rect(foot-4,-5,10,5,ink);rect(foot-3,-4,8,2,ruby)
      const hx=s*19+(s>0?reach:0)
      const hy=z+(s>0&&(strike||talk)?9:23)+s*wave
      limb(s*12,z+11,hx,hy,8,shade,base,gold);oval(hx,hy,4,4,ink);oval(hx,hy,3,3,red)
      if(s===1){
        const px=hx+7
        line(hx-3,hy+10,px,hy-19,ink,6)
        line(hx-3,hy+10,px,hy-19,'#cf6727',4)
        line(hx-2,hy+10,px+1,hy-19,gold)
        poly(cream,px-2,hy-20,px+3,hy-27,px+2,hy-20);rect(px+2,hy-29,2,4,ink)
      }
    }
    const w=captain?21:13
    poly(ink,-w,z+5,w,z+5,w-4,-10,-w+4,-10)
    poly(shade,-w+1,z+6,w-1,z+6,w-5,-11,-w+5,-11)
    poly(base,-w+4,z+6,w-1,z+6,w-5,-13,-w+8,-13)
    rect(-w+4,z+5,9,3,ruby);rect(w-11,z+5,9,3,ruby)
    poly(shade,-9,z+8,-2,z+20,0,z+10,4,z+19,10,z+8)
    poly(ruby,-2,z+10,3,z+10,5,z+21,0,z+24,-2,z+19)
    for(let i=0;i<3;i++)rect(1,z+25+i*4,2,2,ink)
    oval(0,z-1,9,11,ink);oval(0,z-1,8,10,ruby);oval(2,z-1,7,9,red)
    if(captain){
      rect(-8,z-16,16,9,ruby);rect(-6,z-15,13,7,red)
      rect(-9,z-10,18,4,'#599784');rect(-9,z-9,18,1,'#ddd7a6')
    }else{
      oval(0,z-11,12,4,ink);oval(0,z-12,11,3,shade)
      rect(-7,z-17,14,5,base);rect(-8,z-14,16,2,ruby)
      rect(0,z-12,12,2,gold)
    }
    for(const x of [-3,5]){
      oval(x,z,2,3,ink);oval(x,z,1,blink?0:2,cream)
      if(captain){line(x-2,z-3,x+2,z-2,ink);dot(x+1,z,ink)}
    }
    if(mouth||captain)oval(2,z+6,3,Math.max(1,mouth),ink)
  }

  function ozmoroth(){
    const base='#bc5d42',shade='#863539',hi='#f49b65',z=-52+bob
    for(const s of [-1,1]){
      const foot=s*7+s*stride
      limb(s*6,-22,foot,-3,8,shade,base,hi)
      rect(foot-3,-4,10,4,ink);rect(foot-2,-4,8,3,hi)
      const ex=s*18,ey=z+21
      const hx=s*21+(s>0?reach:0),hy=ey+(talk||strike?-11:8)+s*wave
      limb(s*11,z+10,ex,ey,9,'#496085','#8fb7ca',ice)
      limb(ex,ey,hx,hy,7,shade,base,hi)
      oval(hx,hy,4,4,ink);oval(hx,hy,3,3,hi)
    }
    rect(-14,z+8,28,25,ink);rect(-13,z+8,26,24,'#8fb7ca')
    poly(hi,-8,z+8,8,z+8,6,z+30,-6,z+30)
    for(let j=0;j<20;j++)dot(-4+(j*7)%10,z+13+j%13,shade)
    rect(-14,-24,28,14,ink);rect(-13,-23,26,12,ruby)
    for(let i=-12;i<13;i+=6)rect(i,-23,3,12,red)
    for(let i=-22;i< -10;i+=4)rect(-13,i,26,1,ink)
    rect(-14,-26,28,4,ink);rect(-3,-25,6,2,gold)
    oval(1,z-1,11,12,ink);oval(1,z-1,10,11,shade);oval(2,z+1,8,10,hi)
    for(let i=0;i<9;i++){
      oval(-7+i*2,z-9-(i%2),2,3,'#8d321f')
      dot(-6+i*2,z-10,gold)
    }
    for(const x of [-3,5]){
      rect(x,z,4,2,cream);dot(x+1,z,ink)
      line(x-1,z-(x<0?3:1),x+3,z-(x<0?1:3),ink,2)
    }
    oval(1,z+9,10,7,'#752829');oval(3,z+9,8,6,'#a84428')
    rect(-2,z+6,10,2+mouth,ink);rect(-2,z+6,9,1,cream)
    for(let i=-6;i<8;i+=3)line(i,z+11,i+1,z+13,shade)
  }
  function pearl(){
    const z=-13-wave
    oval(0,z,9,9,ink);oval(0,z,8,8,'#ce5825')
    oval(1,z-1,7,7,'#ffb934');oval(2,z-2,5,5,gold)
    glint(3,z-4,cream,2)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+f*Math.PI/32
      line(11*Math.cos(a),z+11*Math.sin(a),14*Math.cos(a),z+14*Math.sin(a),i%2?gold:cream)
    }
  }
  function tar(){
    const z=-11+bob
    oval(0,-4,18,3,ink);oval(1,-5,14,3,'#393257')
    poly(ink,-14,-4,-10,z-3,-4,z-8,2+wave,z-16,7,z-6,13,-4)
    poly('#292042',-11,-5,-9,z-2,-4,z-7,1+wave,z-12,1,z-6,-7,z+5)
    line(-7,z-4,-4,z-7,'#605078')
    for(const s of [-1,1]){
      line(s*3,z+2,s*9,z-1,red,3);line(s*3,z+2,s*8,z,gold)
      if(strike)line(s*11,-5,s*17+s*reach,-10+wave,ink,3)
    }
    dot(13,-3,'#b3afec')
  }

  switch(id){
    case 'capa':pilot();break
    case 'terra':pilot(true);break
    case 'magmarana':magma(false);break
    case 'frog':magma(true);break
    case 'idea':idea();break
    case 'darktar':darktar();break
    case 'pater':robe(true);break
    case 'blond':robe(false);break
    case 'ship':caravan();break
    case 'soldier':guard(false);break
    case 'captain':guard(true);break
    case 'ozmoroth':ozmoroth();break
    case 'pearl':pearl();break
    default:tar()
  }
  if(hit){
    c.globalCompositeOperation='source-atop'
    rect(-X,-Y,W,H,f%2?'#fb595c60':'#feffdfa0')
  }
}
