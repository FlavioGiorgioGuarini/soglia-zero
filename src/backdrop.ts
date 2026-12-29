// All art is painted at the console's native resolution. Rebuild only when
// changing chapter. Each stratum spans the full camera journey at its own rate.
type Brush=CanvasRenderingContext2D
type Plane={canvas:HTMLCanvasElement,speed:number}
type Beacon={x:number,y:number,speed:number,hue:string,r:number,fire:boolean}
type Stage={n:number,planes:Plane[],lamps:Beacon[],hue:string,spark:string,sky:boolean}
let cache:Stage|undefined
const palettes=[
  '0d1029 262659 845493 84b7d5 fdc58d 12152c 313366 665981 9aa1bf',
  '21172a 574055 9e8183 94dfcb f3aecd 252338 4c5860 738987 bcc3ac',
  '080e24 1a2450 495490 8ddef2 ffc85d 121733 25345d 485792 858fac',
  '111229 272547 566489 64afde fa7058 0e1021 242841 424866 737da0',
  '33172b 853443 dc823a d7f864 ffda82 21162b 4e2841 865241 b58b54',
  '382142 843747 db7b41 ffe087 fe6041 24172d 653548 ac5b49 ecac65',
  '0c1027 29264d 503f61 76bcca e95485 100e20 23253f 474563 82789e',
  '2e1d3e 914755 e79255 ffd779 97def7 231d36 533c58 996259 eeb66a',
  '673444 c57248 f3c46c ffd975 ffeb9c 351d37 793e43 c27042 e5a851',
  '311632 9a4240 db743c ffa738 ffc573 20182a 492231 844044 b85b3e',
  '231722 664b51 c9ad90 b6ded3 ffe77e 251c2c 4d3540 7f6157 b1967c',
  '081827 19314b 467476 9ef8ae f3ba57 101a29 243948 39585b 709375',
  '110e26 373366 736393 6fc4f2 f45b79 171831 303460 495f8e 8c9fc0',
  '0e1027 302855 8c4068 52e1eb ff595b 12122c 2e264e 514070 83618c'
].map(p=>p.split(' ').map(s=>'#'+s))
const {floor:F,sin:S,cos:C,sqrt:Q,abs:A,round:R}=Math
const TAU=Math.PI*2
const mod=(x:number,w:number)=>((x%w)+w)%w
function light(c:Brush,x:number,y:number,r:number,hue:string,opacity:number){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,hue);g.addColorStop(.38,hue+'78');g.addColorStop(1,hue+'00')
  c.globalAlpha=opacity;c.fillStyle=g;c.fillRect(F(x-r),F(y-r),r*2+1,r*2+1);c.globalAlpha=1
}
function paint(n:number):Stage{
  const [zen,mid,air,ice,sun,ink,dark,stone,lit]=palettes[n-1]
  const sky=[1,7,8,12,13].includes(n)
  const planes:Plane[]=[],lamps:Beacon[]=[]
  let seed=n*81077
  const ran=(m:number)=>F((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296*m)
  let c:Brush, w=0,speed=0
  function layer(s:number){
    const canvas=document.createElement('canvas')
    w=canvas.width=642+Math.ceil(940*s);canvas.height=360
    c=canvas.getContext('2d')!;c.imageSmoothingEnabled=false
    speed=s;planes.push({canvas,speed})
  }
  function box(x:number,y:number,a:number,b:number,col:string){
    c.fillStyle=col;c.fillRect(R(x),R(y),R(a),R(b))
  }
  function line(a:number,b:number,x:number,y:number,col:string,k=1){
    const steps=Math.max(1,Math.ceil(Math.max(A(x-a),A(y-b))))
    for(let i=0;i<=steps;i++)box(a+(x-a)*i/steps,b+(y-b)*i/steps,k,k,col)
  }
  function oval(x:number,y:number,rx:number,ry:number,col:string){
    for(let j=-ry;j<=ry;j++){
      const d=F(rx*Q(Math.max(0,1-j*j/(ry*ry))))
      box(x-d,y+j,2*d+1,1,col)
    }
  }
  function diamond(x:number,y:number,rx:number,ry:number,col:string){
    for(let j=-ry;j<=ry;j++){
      const d=F(rx*(1-A(j)/ry));box(x-d,y+j,d*2+1,1,col)
    }
  }
  function lamp(x:number,y:number,r:number,hue:string,fire=false){
    lamps.push({x,y,r,speed,hue,fire})
    light(c,x,y,r*1.6,hue,.21)
  }
  function gleam(x:number,y:number,r:number,col:string){
    box(x-r,y,r*2+1,1,col);box(x,y-r-1,1,r*2+3,col);box(x-1,y-1,3,3,col)
  }
  function moon(x:number,y:number,r:number,base:string,shade:string,earth=false){
    light(c,x,y,r*1.49,base,.36)
    oval(x,y,r+2,r+2,base)
    for(let j=-r;j<=r;j++){
      const dx=F(Q(r*r-j*j))
      for(let i=-dx;i<=dx;i++){
        const d=Q(i*i+j*j)/r
        const stripe=S(.17*j+.9*S(.045*i)+.7*C(.074*j))+.42*S(.74*j+i*.026)
        const bright=-(i*.52+j*.75)/r+.45*Q(Math.max(0,1-d*d))+.062*stripe
        const f=bright+((i+j)&1)*.056
        let paint=f<-.16?zen:f<.08?dark:f<.37?shade:f<.6?stone:f<.88?lit:base
        if(earth){
          const land=S(.063*i+.022*j)+C(.092*j-S(i*.052))+.5*S(.177*i+.063*j)+.28*S(.196*j-.191*i)
          paint=land>.66?(f>.4?'#a8a06a':'#456564'):(f>.45?'#3f72a7':'#243663')
          if(stripe>1.17&&land<.88)paint=f>.32?'#b8d2cf':'#717694'
          if(f<-.14)paint=dark
        }
        if(d>.966&&bright>.08)paint=base
        if(d>.991)paint=ice
        box(x+i,y+j,1,1,paint)
      }
    }
  }
  function ring(x:number,y:number,r:number,front:boolean,col:string){
    for(let i=-r;i<=r;i++){
      const d=F(.21*Q(r*r-i*i))*(front?1:-1)
      const h=y+d-i*.24
      box(x+i,h,1,3,col)
      if(i%4!==0)box(x+i,h+5,1,1,col)
      box(x+i,h-2,1,1,lit)
    }
  }
  function hills(y:number,scale:number,col:string,edge:string){
    for(let i=0;i<w;i++){
      const j=F(y+scale*(S(i*.019+n)*.69+C(i*.034)*.24+A(S(i*.061))*.16)+ran(2))
      box(i,j,1,360-j,col);box(i,j,1,1+ran(2),edge)
      if(ran(5)===0)box(i,j+ran(8),ran(6),1,edge)
    }
  }
  function rock(x:number,y:number,r:number){
    oval(x,y,r,F(.78*r),ink);oval(x-1,y-1,r-2,F(.74*r),dark)
    oval(x-2,y-2,r-3,F(.62*r),stone)
    for(let i=0;i<r;i++){
      const a=ran(15),d=ran(r-3)
      const px=R(x+C(a)*d)-1,py=R(y+S(a)*d*.65)-1
      box(px,py,2+ran(4),2,ran(3)?dark:lit)
    }
    line(x-r*.74,y-r*.46,x-r*.19,y-r*.78,lit,2)
  }
  function spire(x:number,y:number,h:number,r:number,col:string,edge:string){
    for(let j=0;j<h;j++){
      const d=F(r*(j/h)**1.5+2*S(j*.22)+2)
      box(x-d,y+j,d*2+1,1,col)
      box(x-d,y+j,3+d*.43,1,edge)
      if(ran(5)===0)box(x-d,y+j,d*1.52,1,ink)
    }
  }
  function truss(x:number,y:number,h:number){
    box(x,y,4,h,ink);box(x+18,y,4,h,ink)
    box(x+3,y,1,h,stone);box(x+21,y,1,h,lit)
    for(let j=0;j<h-15;j+=16){
      line(x+3,y+j,x+17,y+j+14,dark,3)
      line(x+3,y+j+14,x+17,y+j,ink,2)
      box(x,y+j,22,2,ink)
    }
  }
  function consolePanel(x:number,y:number,w:number,h:number){
    box(x,y,w,h,ink);box(x+2,y+2,w-4,h-4,dark)
    box(x+2,y+2,w-5,1,stone);box(x+4,y+5,w-8,4,ink)
    for(let i=5;i<w-7;i+=6)box(x+i,y+6,3,2,ran(5)?stone:ice)
    for(let j=13;j<h-5;j+=4)box(x+6,y+j,w-12,2,ink)
  }
  function speaker(x:number,y:number,r:number){
    const a=2*r+12
    consolePanel(x-r-6,y-r-6,a,a)
    oval(x,y,r,r,ink);oval(x,y,r-2,r-2,lit);oval(x,y,r-4,r-4,dark)
    for(let i=0;i<30;i++){
      const p=TAU*i/30
      line(x+C(p)*(r-5),y+S(p)*(r-5),x+C(p)*.44*r,y+S(p)*.44*r,ink)
    }
    oval(x,y,F(r*.5),F(r*.5),ink);oval(x,y,F(r*.4),F(r*.4),stone)
    oval(x-2,y-2,F(r*.22),F(r*.18),lit)
  }
  function wisps(x:number,y:number,r:number,hue:string){
    for(let i=0;i<48;i++){
      const a=i/47,r1=r*(1-a)
      oval(x+S(a*7)*r*.49,y-i*1.4,F(r1),F(2+r1*.56),hue)
    }
  }

  layer(.06)
  // Scattered halftones in the sky between deliberately quantized colour bands.
  const grad=c!.createLinearGradient(0,0,0,360)
  grad.addColorStop(0,zen);grad.addColorStop(.41,mid);grad.addColorStop(.73,air);grad.addColorStop(1,sky?zen:dark)
  c!.fillStyle=grad;c!.fillRect(0,0,w,360)
  c!.globalAlpha=.082
  for(let y=0;y<360;y+=4)for(let x=(y&4)?0:4;x<w;x+=8)box(x,y,2,2,ice)
  c!.globalAlpha=1
  if(sky||[2,3,14].includes(n)){
    c!.globalAlpha=.12
    for(let k=0;k<200;k++){
      const x=ran(w),y=F(271-.35*x+S(x*.013+n)*38)+ran(74)-37
      oval(x,y,8+ran(50),3+ran(17),ran(2)?air:dark)
    }
    c!.globalAlpha=1
    for(let i=0;i<605;i++){
      const x=ran(w),y=ran(360)
      if(i%46===0)gleam(x,y,ran(3)+1,lit)
      else box(x,y,1+ran(2),1,[ice,lit,air,stone][ran(4)])
    }
  }
  if(n===1){
    ring(476,140,175,false,lit);moon(476,140,97,ice,mid);ring(476,140,175,true,sun)
    moon(98,104,23,sun,mid)
  }else if(n===2){
    moon(156,119,55,sun,air);hills(164,16,stone,ice)
  }else if(n===7){
    moon(461,128,117,lit,mid)
    for(let i=0;i<28;i++){
      const x=408+ran(121),y=82+ran(115)
      oval(x,y,ran(14)+3,ran(6)+1,dark)
      oval(x-2,y-2,ran(7)+1,2,ink)
    }
  }else if(n===8){
    moon(474,161,124,sun,air)
    for(let i=0;i<6;i++)ring(474,161,182+i*5,false,i%2?stone:lit)
  }else if(n===12){
    light(c!,430,127,201,ice,.48)
    for(let i=0;i<4;i++)ring(438,153,122+i*13,false,lit)
  }else if(n===13){
    moon(487,182,156,ice,lit,true)
    lamp(374,76,45,ice)
  }else if(n===9||n===10){
    light(c!,421,128,145,sun,.49);oval(421,128,57,57,sun)
    for(let i=0;i<37;i++)box(ran(w),81+ran(87),16+ran(115),1+ran(4),i%2?air:mid)
  }else if(n===11){
    light(c!,355,127,137,sun,.31)
  }else if(n===14){
    light(c!,334,117,139,sun,.52)
    oval(334,117,48,48,dark);oval(334,117,46,46,'#b52e4b');oval(330,112,39,39,sun)
    oval(317,96,13,9,'#ffb590');oval(314,94,5,4,'#ffedcd')
  }

  layer(.23)
  if([1,7,8,13].includes(n)){
    for(let i=0;i<28;i++)rock(ran(w),ran(360),4+ran(9))
  }
  if(n===1){
    // A long gravity trail leads towards the planet.
    for(let i=0;i<7;i++){
      const x=104+ran(200),y=101+ran(162)
      line(x,y,x+64,y-24,stone);line(x,y,x+17,y-6,ice,2)
      gleam(x,y,3,sun)
    }
  }
  if(n===2||n===3||n===4||n===9||n===10||n===11){
    hills(185,42,n===4?dark:stone,lit)
    hills(224,26,n===9?stone:dark,lit)
  }
  if(n===2){
    for(let i=0;i<6;i++)spire(i*170+32,97+ran(56),171,39,stone,lit)
    for(let i=0;i<72;i++){
      const x=ran(w),y=226+ran(96)
      oval(x,y,7+ran(20),2+ran(4),stone)
      box(x-5,y-2,12,1,lit)
    }
  }
  if(n===3){
    for(let x=0;x<w;x+=79){
      box(x,69,65,215,dark);box(x+4,77,57,209,mid)
      box(x+11,88,43,177,zen);box(x+13,88,2,174,stone)
      diamond(x+32,97,7,12,ice)
      box(x+31,114,2,45,stone)
      box(x+5,187,53,84,ink);box(x+11,192,42,60,stone)
      line(x+10,190,x+33,207,sun,3);line(x+33,207,x+52,190,sun,3)
    }
  }
  if(n===3){
    // Crater and mineral seams glimpsed between the braziers.
    const x=388
    wisps(x-9,127,23,dark);wisps(x+6,117,15,stone)
    for(let i=0;i<176;i++){
      const d=23+F((i/176)**1.39*196)+ran(3)
      box(x-d,127+i,2*d,1,ink);box(x-d,127+i,F(.57*d),1,dark)
      box(x-d+3,127+i,1+ran(4),1,stone)
    }
    oval(x,128,26,6,stone);oval(x,127,23,4,'#c45538')
    for(let i=0;i<5;i++){
      let u=x-20+i*9
      for(let j=129;j<270;j+=5){
        const end=u+ran(5)-2+(i-2)*1.5
        line(u,j,end,j+5,'#c44734',3);line(u,j,end,j+5,sun)
        u=end
      }
    }
    lamp(x,127,44,sun)
  }
  if(n===4){
    light(c!,384,149,156,ice,.4)
    for(let i=0;i<31;i++){
      const x=i*27,y=95+ran(148)
      spire(x,y,191,26,stone,dark)
    }
    for(let i=0;i<31;i++) diamond(i*29,12,17+ran(21),84+ran(46),dark)
  }
  if(n===5){
    for(let i=0;i<55;i++){
      const x=ran(w),y=ran(201)
      oval(x,y,16+ran(62),22+ran(55),['#608441','#a78f41','#395933','#b54938'][ran(4)])
    }
    for(let x=0;x<w;x+=19){
      for(let j=0;j<2;j++)box(x,44+j*19,19,19,((x/19+j)&1)?ink:'#ddd6ad')
    }
    for(let i=0;i<12;i++){
      const x=ran(w)
      for(let j=0;j<190;j++)box(x+S(j*.027+i)*24,99+j,5+j*.08,2,ink)
    }
  }
  if(n===6){
    for(let j=0;j<10;j++){
      const x=43+j*88
      box(x-9,44,74,211,dark);box(x-4,51,64,197,stone)
      box(x,66,56,138,'#a9343e')
      diamond(x+28,132,22,31,sun);diamond(x+28,132,18,24,dark)
      line(x+13,113,x+42,149,sun,3);line(x+13,149,x+42,113,sun,3)
      for(let k=0;k<6;k++)diamond(x+4+k*9,205,5,10,'#a9343e')
    }
    for(let i=0;i<13;i++){
      box(246-i*6,211+i*7,312+i*12,7,dark)
      box(246-i*6,211+i*7,312+i*12,2,lit)
    }
  }
  if(n===7){
    for(let i=0;i<28;i++){
      const x=26+i*30,y=161+S(i*.35)*54+C(i*.76)*14
      oval(x,y,23,16,ink);oval(x-4,y-5,11,5,dark)
      if(i%4===0)line(x-6,y-8,x+4,y-9,lit)
    }
  }
  if(n===8){
    for(let i=0;i<6;i++){
      const x=35+i*156,y=96+ran(127)
      diamond(x,y,26,17,ink);diamond(x-3,y-3,19,12,stone)
      line(x-11,y,x+10,y,ice,2);line(x,y-14,x,y-37,lit,2)
      lamp(x,y-37,11,ice)
    }
  }
  if(n===9||n===10){
    for(let i=0;i<8;i++){
      const x=ran(w),y=151+ran(54)
      spire(x,y,127,71,stone,lit)
      oval(x,y,33,8,stone);oval(x,y-2,31,6,lit)
    }
    hills(243,16,stone,lit)
    for(let i=0;i<65;i++)box(ran(w),246+ran(50),5+ran(51),1,dark)
  }
  if(n===11){
    for(let j=0;j<31;j++){
      const x=456+S(j*.53)*19,y=273-j*7,r=65-j*1.32
      box(x-r,y,2*r,8,dark);box(x-r,y,2*r,2,lit);box(x-r,y+2,r*.46,3,stone)
    }
    for(let i=0;i<67;i++) rock(ran(w),ran(239),4+ran(6))
  }
  if(n===12){
    for(let j=0;j<4;j++) {
      const r=94-j*8
      oval(437,151,r,r,j%2?dark:stone)
    }
    speaker(437,151,62)
    for(let j=0;j<3;j++)ring(437,151,130+j*13,true,j%2?lit:ice)
    lamp(437,151,68,ice)
  }
  if(n===13){
    for(let i=0;i<13;i++){
      const x=ran(w),y=ran(320)
      line(x,y,x+85,y-32,'#ac465e');line(x,y,x+23,y-9,sun,2);box(x,y,3,3,ice)
    }
  }
  if(n===14){
    for(let i=0;i<8;i++){
      const x=i*119
      line(x,77,x+95,258,i%2?stone:air,2)
      truss(x,62,234)
      lamp(x+10,82,24,i%2?sun:ice)
    }
    for(let i=0;i<194;i++){
      const x=ran(w),y=229+ran(64)
      oval(x,y,6,7,dark);box(x-9,y+8,19,31,dark)
      line(x+6,y+12,x+11,y-15,ink,3)
    }
  }

  layer(.53)
  if(n===1){
    // Distant fragments of the departure site's touring stage.
    for(let i=0;i<5;i++){
      const x=50+i*228,y=54+ran(57)
      line(x,y,x+89,y-24,ink,3);line(x,y+15,x+89,y-9,dark,2)
      for(let j=0;j<6;j++){
        line(x+j*15,y+14-j*4,x+j*15+14,y-j*4-4,stone,2)
        line(x+j*15,y-j*4,x+j*15+14,y-j*4+10,ink,2)
      }
      lamp(x+87,y-20,13,sun)
      if(i%2)speaker(x+5,y+22,15)
    }
    for(let i=0;i<12;i++)rock(ran(w),260+ran(95),9+ran(23))
  }
  if(n===2){
    for(let i=0;i<17;i++){
      const x=23+i*72+ran(27),y=175+ran(84)
      c!.globalAlpha=.33+ran(22)*.01
      oval(x,y+58,30,3,ink)
      wisps(x,y+42,14,sun)
      oval(x+2,y,9,13,sun)
      box(x-1,y-2,3,2,ice);box(x+6,y-2,3,2,ice)
      c!.globalAlpha=1
    }
    for(let i=0;i<12;i++) {
      const x=ran(w),y=268+ran(30)
      rock(x,y,5+ran(10))
    }
  }
  if(n===3){
    for(let j=0;j<6;j++){
      const x=j*204+16
      box(x,0,20,308,ink);box(x+4,0,4,308,stone);box(x-5,83,30,10,dark)
      box(x+14,114,2,135,lit)
      const y=246
      box(x+54,y,121,43,ink);box(x+54,y,121,4,sun)
      for(let i=0;i<7;i++)box(x+62+i*16,y+11,8,26,dark)
      oval(x+112,y-8,43,8,dark);oval(x+112,y-9,38,5,lit)
      oval(x+112,y-11,32,4,mid)
      lamp(x+112,y-18,57,sun,true)
      lamp(x+9,107,14,ice)
    }
    box(0,0,w,70,ink);box(0,66,w,3,lit)
  }
  if(n===4){
    for(let i=0;i<19;i++){
      const x=i*68,y=214+ran(62)
      spire(x,y,109,38,dark,stone)
      diamond(x,34,41,43+ran(95),ink)
      diamond(x-12,31,9,46+ran(45),dark)
      if(i%3===0){
        oval(x,y+35,20,16,ink)
        line(x-11,y+32,x-5,y+34,sun,2)
        line(x+6,y+34,x+12,y+32,sun,2)
        lamp(x,y+33,18,sun)
      }
    }
    for(let i=0;i<44;i++)oval(ran(w),288+ran(17),ran(45)+9,3+ran(7),ink)
    for(let i=0;i<39;i++)box(ran(w),292+ran(12),ran(28),1,stone)
  }
  if(n===5){
    for(let i=0;i<13;i++){
      const x=55+i*96,y=138+ran(99)
      line(x,y,x-13,310,'#204024',10)
      for(let k=0;k<8;k++){
        const a=k*TAU/8
        const u=x+C(a)*22,v=y+S(a)*22
        oval(u,v,18,18,'#385a27');oval(u-2,v-2,14,14,'#738e28')
        oval(u-4,v-5,9,9,'#a8ae2a')
      }
      oval(x,y,26,26,'#d16327');oval(x,y,19,19,'#9b3031')
      for(let k=0;k<11;k++) {
        const a=k*TAU/11
        line(x,y,x+C(a)*24,y+S(a)*24,ink,4)
      }
      oval(x,y,13,13,ink);oval(x,y,8,7,'#eee4b3')
      box(x-4,y-2,2,3,ink);box(x+2,y-2,2,3,ink)
      box(x-3,y+3,6,1,ink)
    }
  }
  if(n===6){
    for(let i=0;i<8;i++){
      const x=32+i*152,y=46+(i%2)*34
      for(let j=0;j<56;j++){
        const d=F(j*.37)
        box(x-d,y+j,2*d+1,1,j<16?ink:lit)
        if(j>15)box(x-d,y+j,d*.66,1,sun)
      }
      box(x-20,y+56,41,195,ink)
      box(x-18,y+56,37,181,stone)
      box(x-16,y+56,11,181,lit);box(x-5,y+56,2,181,sun)
      box(x+12,y+56,7,181,dark)
      box(x-21,243,43,37,dark)
      for(let j=0;j<5;j++)box(x-21,244+j*7,43,2,lit)
      box(x-20,280,41,24,'#ae3642')
      lamp(x,242,22,sun)
    }
  }
  if(n===7){
    for(let i=0;i<16;i++){
      const x=ran(w),y=i%2?34+ran(48):299+ran(56)
      const r=11+ran(29)
      oval(x,y,r,r,ink);oval(x-3,y-3,r-4,r-4,dark)
      oval(x+1,y+2,r-9,r-9,ink)
      line(x-r*.68,y-r*.61,x-r*.28,y-r*.83,lit,2)
      if(i%3===0)lamp(x+7,y-4,17,sun)
    }
  }
  if(n===8){
    for(let i=0;i<6;i++) {
      const x=43+i*188,y=62+ran(34)
      box(x-8,y,17,29,dark);box(x-6,y+4,13,2,sun)
      for(const d of [-1,1]){
        box(x+d*21-13,y+12,26,2,ink)
        const ox=x+d*37
        for(let j=0;j<4;j++)for(let k=0;k<3;k++){
          box(ox+j*7-13,y+4+k*6,7,6,ink)
          box(ox+j*7-13,y+4+k*6,6,5,stone)
        }
      }
      oval(x,y,13,5,lit);line(x,y,x,y-11,ink,2)
      lamp(x,y-11,14,ice)
    }
  }
  if(n===9||n===10){
    for(let i=0;i<12;i++){
      const x=i*108+ran(19),y=246+ran(27)
      if(n===9){
        box(x-25,y,50,45,dark);box(x-23,y,46,8,lit)
        for(let j=0;j<5;j++)box(x-21+j*9,y+8,4,42,stone)
        box(x-8,y-57,16,57,dark)
        diamond(x,y-65,11,26,dark);diamond(x-2,y-64,5,21,stone)
        oval(x,y-88,4,4,sun)
        if(i%2===0)lamp(x,y-88,26,sun)
      }else{
        wisps(x,y-8,21,dark);wisps(x-2,y-67,14,mid)
        oval(x,y+24,48,10,dark);oval(x,y+21,39,7,ink)
        for(let j=0;j<6;j++)line(x-32+ran(35),y+17,x+ran(44),y+24,ink,6)
        lamp(x,y+10,45,sun,true)
      }
    }
  }
  if(n===9){
    for(const x of [156,571,914]){
      oval(x,268,67,13,dark);oval(x,263,63,10,lit)
      oval(x,263,57,8,'#5d8487');box(x-8,207,16,56,dark)
      oval(x,213,28,8,dark);oval(x,210,29,6,lit)
      oval(x,210,24,4,'#6daeb4')
      for(let i=0;i<12;i++){
        const d=ran(17)+24
        for(let j=0;j<52;j++)box(x+(i%2?1:-1)*(17+Q(j)*d/11),210+j,1,1,j%7===0?'#eadfbe':'#72abb4')
      }
      lamp(x,213,21,'#96cdbc')
    }
  }
  if(n===11){
    for(let i=0;i<43;i++){
      const x=i*27,y=F(193+62*S(i*.23))
      box(x,y,25,53,dark);box(x+1,y+1,22,47,lit)
      box(x+1,y+47,22,4,stone)
      if(![2,6].includes(i%7))box(x+19,y,12,31,ink)
    }
    for(let i=0;i<32;i++){
      const x=ran(w),y=88+ran(190)
      line(x,y,x+ran(49)-24,y+ran(35)-17,dark,6)
      if(i%6===0){
        oval(x,y,8,8,stone);oval(x-1,y-1,6,6,sun);lamp(x,y,24,sun)
      }
    }
  }
  if(n===12){
    for(let k=0;k<34;k++){
      const x=ran(w),y=ran(360)
      line(x,y,x+51,y-17,stone,2)
      rock(x,y,7+ran(12))
    }
    for(let j=0;j<7;j++){
      const x=j*188+21,y=j%2?78:253
      const size=20+ran(20)
      speaker(x,y,size);lamp(x,y,34,j%2?ice:sun)
      for(let k=0;k<7;k++){
        const h=7+ran(19)
        box(x-21+k*6,y+size+32-h,4,h,stone)
      }
    }
  }
  if(n===13){
    for(let i=0;i<6;i++){
      const x=i*221+42,y=i%2?76:276
      box(x-21,y-20,42,39,ink);box(x-18,y-17,36,32,dark)
      oval(x,y,13,13,stone);oval(x,y,10,10,ink)
      box(x-3,y-7,6,10,sun);box(x-6,y,1,4,ice);box(x+5,y,1,4,ice)
      box(x-5,y+4,10,1,ice);box(x,y+5,1,4,ice)
      lamp(x,y,24,sun)
    }
  }
  if(n===14){
    for(let i=0;i<6;i++){
      const x=i*219+17
      truss(x,0,308)
      speaker(x+34,273,24);speaker(x+34,218,23)
      consolePanel(x+63,269,68,31)
      box(x+62,291,71,7,ink)
      for(let j=0;j<4;j++){
        box(x+9+j*46,64,26,17,ink);box(x+13+j*46,81,18,4,lit)
        lamp(x+21+j*46,86,32,[ice,sun,'#faa655','#c680fd'][j])
      }
    }
    box(0,0,w,62,ink);box(0,57,w,3,lit)
  }
  if(!sky){
    // 32-pixel tilemap, hard lip exactly at y=304 for collision alignment.
    layer(1)
    for(let i=0;i<50;i++){
      const x=i*32
      box(x,304,32,56,ink)
      box(x,304,32,2,ice);box(x,306,31,3,lit);box(x,309,31,4,stone)
      box(x+2,315,28,21,dark);box(x+3,316,26,2,stone)
      box(x+3,339,26,6,dark)
      if([3,6,14].includes(n)){
        for(let k=0;k<5;k++)box(x+5+k*5,320,3,11,ink)
        if(i%4===0)box(x+4,340,23,2,sun)
      }else{
        for(let j=0;j<21;j++)box(x+ran(30),312+ran(27),1+ran(4),1,ran(4)?ink:stone)
        if(i%3===0)line(x+8,308,x+17,328,ink,2)
        if(n===4||n===5)diamond(x+15,313,10,ran(27)+10,dark)
      }
    }
  }
  return {n,planes,lamps,hue:ice,spark:sun,sky}
}

export function backdrop(c:CanvasRenderingContext2D,n:number,t:number,scroll:number,bass:number,mid:number,high:number):void{
  if(!cache||cache.n!==n)cache=paint(n)
  const {planes,lamps,hue,spark,sky}=cache
  const camera=Math.min(940,Math.max(0,scroll))
  const frame=F(t*12)
  c.save()
  c.imageSmoothingEnabled=false
  c.globalAlpha=1
  for(const p of planes){
    c.drawImage(p.canvas,-R(camera*p.speed),0)
    if(p.speed===.06){
      for(let j=0;j<(sky?59:18);j++){
        const x=R(mod(j*113-camera*.12-t*(sky?5:1),646))
        const y=R(mod(j*197+S(j+t*.34)*6,355))
        c.fillStyle=j%3?hue:spark
        c.globalAlpha=.35+high*.31+.2*C(frame*.14+j)
        c.fillRect(x,y,1+(j%3===0?2:0),1)
        if(j%9===0)c.fillRect(x+1,y-2,1,5)
      }
      c.globalAlpha=1
    }
  }
  for(const a of lamps){
    const x=R(a.x-camera*a.speed),y=a.y
    if(x<-a.r*2||x>640+a.r*2)continue
    light(c,x,y,a.r*(1+bass*.3),a.hue,.24+.19*bass+.05*S(frame*.21+x))
    if(a.fire){
      for(let j=0;j<8;j++){
        const h=R(14+11*S(j*19+frame*.73)+mid*13)
        for(let k=0;k<h;k+=2){
          c.fillStyle=k>h*.55?'#ce4c29':k>h*.24?'#f68c37':'#ffce5c'
          c.fillRect(x-19+j*5+R(S(k*.24+frame*.63+j)*3),y-k,R(6-k/h*5),2)
        }
      }
    }else{
      c.fillStyle=a.hue;c.fillRect(x-1,y-1,3,3)
    }
  }
  if(n===12||n===13||n===14){
    const y=n===14?296:323
    for(let i=0;i<80;i++){
      const h=R(3+(mid*18+bass*8+5)*(.5+.5*S(i*.57+frame*.25)))
      c.globalAlpha=.39;c.fillStyle=i%4?hue:spark;c.fillRect(i*8,y-h,5,h)
    }
  }
  for(let i=0;i<34;i++){
    const x=F(mod(i*179-camera*.71-(sky?16:2)*t,665))
    const y=F(mod(i*67-t*(5+i%5)+S(i+t*.48)*7,sky?360:303))
    c.globalAlpha=.34+.3*high+.16*C(frame*.3+i)
    c.fillStyle=i%2?spark:hue;c.fillRect(x,y,sky?3:2,2)
  }
  const shade=c.createLinearGradient(0,0,0,360)
  shade.addColorStop(0,'rgba(8,6,26,.66)')
  shade.addColorStop(.31,'rgba(8,6,26,.05)')
  shade.addColorStop(.74,'rgba(8,6,26,.13)')
  shade.addColorStop(1,'rgba(8,6,26,.39)')
  c.globalAlpha=1;c.fillStyle=shade;c.fillRect(0,0,640,360)
  c.restore()
}
