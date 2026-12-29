import type {Kit} from './facekit'

const cast=new Set(['manager','edo','band','pettinati','silvano','vanessa','carlo','friend'])
const {sin,cos,round,PI}=Math
const white='#fff4d9',ice='#9ce1ef',gold='#ffd76d'

// My Drama Butterfly. Two different silhouettes, mandibles and wreaths of setae.
function larvae(k:Kit,vanessa:boolean){
  const {oval,poly,line,box,ink,eyes,lips,act,wind}=k
  const d=round(act.jaw*.65),v=vanessa
  const dark=v?'#4d5427':'#142629',mid=v?'#819934':'#2e4926'
  const bright=v?'#c2d943':'#617e2b',rim=v?'#f8e456':'#b0b13c'
  const spike=v?'#a12c32':'#221929',tip=v?'#ff6436':'#50404a'
  // Segments curl behind the head. The last two lift with the voice.
  for(let i=0;i<4;i++){
    const x=86-i*10,y=64+9*i+round(wind*sin(i*1.6))
    oval(x,y,16,19,ink);oval(x-1,y,15,17,dark);oval(x-3,y-3,13,13,mid)
    oval(x-2,y-7,10,7,bright)
    oval(x+6,y-5,4,4,dark);oval(x+6,y-6,3,3,rim);box(x+6,y-8,2,2,white)
  }
  for(let i=0;i<(v?13:27);i++){
    const a=PI*(.9+1.27*i/(v?12:26)),r=40+i*7%8
    const x=44+round(31*cos(a)),y=51+round(31*sin(a))
    const u=44+round(r*cos(a))+wind*(i%3),w=51+round(r*sin(a))
    poly(spike,x-3,y+1,x+2,y+2,u,w)
    line(x,y,u,w,spike,2)
    if(v||i%3===0){
      line(u,w,u+4,w-2,spike)
      line(u,w,u-2,w-4,spike)
      box(u-1,w-2,2,2,tip)
    }
  }
  oval(44,52,36,37+d,ink);oval(44,51,34,36+d,dark)
  oval(42,48,33,33+d,mid);oval(41,43,31,28,bright)
  oval(40,38,28,22,rim)
  if(v){
    // Scarlet hood with two little shoots and honey-yellow face.
    oval(41,53,30,31+d,'#8e2341');oval(39,51,28,30+d,'#df4127')
    oval(40,53,25,26+d,'#ed862e');oval(39,50,23,23,'#ffd262')
    poly('#ffed96',19,43,26,34,37,29,53,32,31,35)
    for(const s of [-1,1]){
      const x=40+s*6
      line(x,30,x+s*5+wind,12,spike,2)
      line(x+s*3,20,x+s*11+wind,16,spike)
      box(x+s*5+wind-1,11,3,3,tip)
      oval(40+s*17,54,4,3,'#f57a35')
    }
  }else{
    // Silvano has the darker profile, a fringe of stiff bristles and spots.
    oval(42,55,30,32+d,dark);oval(40,52,29,30+d,mid)
    oval(38,48,26,25,bright);oval(35,42,22,18,'#8a9e31')
    for(let i=0;i<9;i++){
      const x=16+i*6,y=24+round((i-4)**2*.54)
      poly(ink,x-3,y+5,x-6+wind,y-13+i%4,x+2,y-1,x+5+wind,y-11,x+3,y+4)
      line(x-1,y-2,x-3,y-6,tip)
    }
    for(const [x,y] of [[15,56],[68,40],[70,55],[63,71],[25,32],[56,30]]){
      oval(x,y,3,3,dark);oval(x,y-1,2,2,rim);box(x-1,y-2,1,1,white)
    }
  }
  // Cere and the radial fringe of small, pale teeth flank the moving mouth.
  const x=40,y=65+d
  oval(x,y,17,14,'#5d2432')
  for(let i=0;i<16;i++){
    const a=i*PI/8
    const u=x+round(16*cos(a)),w=y+round(13*sin(a))
    poly(i%2?white:'#e8c693',u-round(3*sin(a)),w+round(3*cos(a)),u+round(3*sin(a)),w-round(3*cos(a)),x+round(11*cos(a)),y+round(8*sin(a)))
  }
  oval(39,54,6,3,v?'#ef962a':'#a52d38');box(36,52,4,1,v?white:'#fc7457')
  eyes(28,52,43,1.08,v?'#9b2861':'#b02a27',spike)
  lips(x,65,1.03,v?'#bd4235':'#392032')
  if(v&&(act.mood==='grief'||act.mood==='dread')){
    for(const s of [-1,1]){
      const xx=x+s*19,yy=58+round(act.pulse*3)
      poly(ice,xx,50,xx-2,yy,xx+2,yy);oval(xx,yy,2,3,ice);box(xx-1,yy-2,1,3,white)
    }
  }
}

// The low edge of each jacket is visible in the portrait. Keep the lanyards,
// collars and shirt stripes clear of the moving chin.
function shoulders(k:Kit,id:string){
  const {poly,line,box,ink}=k
  const band=id==='band',boss=id==='manager',red=id==='carlo',girl=id==='friend',owner=id==='pettinati'
  const cloth=band?'#bd285b':boss?'#bfb4b9':red?'#b6334e':girl?'#d46594':owner?'#772039':'#292849'
  const trim=band?'#50b8ad':boss?'#f7efe0':red?'#611931':girl?'#ff9bb6':owner?'#39223b':'#57577f'
  poly(ink,0,96,10,84,34,74,63,69,88,84,96,96)
  poly(cloth,4,96,12,86,33,77,64,72,86,85,94,96)
  poly(trim,4,96,12,86,30,79,20,88,14,89,13,96)
  poly(ink,74,82,86,87,91,95,85,95)
  poly(ink,31,65,62,64,65,81,46,94,29,82)
  poly(band?'#633243':'#9e494b',34,71,59,68,62,80,46,91,33,81)
  poly(band?'#b96245':'#de805a',54,79,60,74,61,79,48,90)
  if(band||boss){
    if(band){
      poly(ink,25,85,43,91,66,81,64,96,28,96)
      for(let y=89;y<=95;y+=4)line(29,y,61,y,white,2)
    }
    poly(ink,18,80,24,71,33,77,41,95,20,88)
    poly(trim,20,79,24,74,31,78,37,92,22,86)
    poly(ink,69,65,78,80,76,88,54,96,62,78)
    poly(trim,69,70,75,80,73,86,57,94,64,79)
    line(22,79,35,88,band?'#24657b':'#958baa',2)
    line(60,90,73,79,band?'#226077':'#9183a0',2)
    if(band){line(66,94,86,88,'#fa5371',2);line(7,94,21,89,'#fa5371',2)}
  }
  if(id==='edo'||boss){
    line(24,83,34,96,'#591836',4);line(24,83,34,96,'#ca3341',2)
    line(74,82,62,96,'#591836',4);line(74,82,62,96,'#ca3341',2)
  }
  if(red)for(let y=87;y<=95;y+=5){line(12,y,36,y+3,trim,2);line(58,y+3,85,y,trim,2)}
  if(girl){line(62,81,76,95,white,2);box(45,91,4,4,gold)}
  if(owner){
    for(let i=0;i<4;i++)line(21+13*i,84,25+13*i,96,'#c1473d',2)
    poly(ink,2,96,14,83,29,79,35,96);poly(ink,65,75,84,82,95,96,61,96)
    ovalStud(k,73,89)
  }
}
function ovalStud(k:Kit,x:number,y:number){
  k.oval(x,y,3,3,'#b5762d');k.oval(x-1,y-1,2,2,gold);k.box(x-2,y-2,2,1,white)
}

// Tapered locks with a split band of reflected light, dark center and rim.
function mane(k:Kit,blond:boolean,front:boolean){
  const {poly,line,ink,wind}=k
  const edge=blond?'#612b3a':'#22172d',shade=blond?'#a65036':'#3e2137'
  const body=blond?'#e7923e':'#693548',light=blond?'#ffce67':'#985355'
  for(const s of [-1,1]){
    if(!front){
      poly(ink,48+s*10,13,48+s*31,22,48+s*42,53,48+s*37,89,48+s*20,94,48+s*7,48)
      poly(shade,48+s*14,19,48+s*29,23,48+s*38,50,48+s*36,85,48+s*21,89,48+s*9,49)
    }
    for(let i=0;i<(front?2:4);i++){
      const x=48+s*((front?25:24)+i*3)+(s===1?2:0)
      const y=front?31+i*3:20+i*4
      const u=x+s*(i%2?5:2)+wind*2,w=front?95-i*9:96-i*3
      poly(ink,x-5,y,x+5,y,x+8,55,u+5,w-14,u+s*3,w,u-6,w-9,x-7,56)
      poly(edge,x-4,y,x+4,y,x+6,53,u+4,w-14,u+s*2,w-3,u-4,w-11,x-5,56)
      poly(shade,x-4,y,x+3,y,x+4,55,u+2,w-7,u-4,w-13,x-4,56)
      poly(body,x-3,y,x+2,y+5,x+2,54,u+1,w-10,u-2,w-14,x-3,50)
      line(x-2,y+4,x-2,53,light,2);line(x-2,54,u-1,w-20,light)
      if(blond){line(x-1,40,x,47,white);line(u-3,w-17,u-2,w-12,light)}
    }
  }
}

export function facesA(id:string,k:Kit):boolean{
  if(!cast.has(id))return false
  if(id==='silvano'||id==='vanessa'){larvae(k,id==='vanessa');return true}
  const {poly,box,oval,line,ink,wind,human,eyes,lips,act}=k
  const drop=round(act.jaw*.8),girl=id==='friend',owner=id==='pettinati'
  if(girl||owner)mane(k,girl,false)
  if(id==='edo'){
    // A ribbon cinches the ponytail below the ear.
    const tip=87+wind*3
    poly(ink,65,33,83,36,86,54,tip+4,68,94,80,tip,78,tip+3,87,75,74,72,53)
    poly('#352947',75,40,81,41,84,57,tip+1,69,92,78,78,70,76,56)
    line(80,51,tip,72,'#66577b',2);line(78,57,tip-3,73,'#514168')
    line(78,42,86,39,'#9b3655',4);line(78,40,85,38,'#ee6d7e')
  }
  shoulders(k,id)
  if(id==='manager'){
    const amber='#b66033',honey='#e79738',beard='#854033'
    human({wide:2,nose:2,skin:'#e49b64',light:'#ffce82',shadow:'#b66240',deep:'#7b3440'})
    // A flat, brushed-back quiff and the sunglasses perched above it.
    poly(ink,17,37,15,21,24,9,38,5,60,8,73,14,80,28,78,43,70,53,65,35,55,26,34,24,24,30,22,39)
    poly(amber,18,31,18,20,26,11,45,9,65,12,74,20,78,34,72,48,68,35,59,26,33,22)
    poly(honey,18,27,22,17,37,9,60,12,72,21,75,31,64,24,54,23,36,21,29,25)
    poly(gold,21,22,29,14,44,11,62,15,68,19,49,17,53,20,37,16)
    for(let i=0;i<5;i++){
      line(24+i*7,21,28+i*7+wind,14,i%2?white:amber,2)
      line(67+i*2,25,70+i,35+i,beard)
    }
    // Angled glass, cyan reflections and one long side arm.
    line(19,14,71,16,ink,3);line(66,14,76,43,ink,3)
    for(const x of [18,43]){
      poly(ink,x,17,x+1,7,x+7,4,x+21,6,x+22,15,x+19,19,x+4,19)
      poly('#312740',x+2,15,x+4,8,x+17,8,x+19,16,x+6,17)
      poly('#556682',x+3,13,x+4,8,x+17,8,x+13,11,x+7,11)
      line(x+6,8,x+13,8,ice);box(x+4,9,2,2,white)
    }
    // Square tawny beard with directional stubble on the cheeks.
    poly(beard,20,49,27,62,33,69,46,74,58,66,68,52,71,43,73,49,69,68,57,81+drop,49,85+drop,36,84+drop,25,75+drop)
    poly(amber,25,64,32,72,46,77,59,70,68,55,65,69,54,80+drop,38,82+drop,30,78+drop)
    poly('#df8951',30,66,37,60,47,60,56,66,51,75+drop,37,76+drop)
    for(let i=0;i<6;i++){
      line(32+4*i,77+drop+i%2,33+4*i,80+drop-i%3,beard)
      line(59+i*2,70-i*3,59+i*2,72-i*3,i%2?honey:beard)
    }
    line(31,65,41,61,beard,3);line(44,61,55,64,beard,3)
    line(70,50,73,46,amber,2);line(60,55,66,52,beard)
    line(31,31,45,30,'#ce7447');line(39,33,53,32,'#ce7447')
    eyes(31,56,46,1,'#426887',beard)
    lips(43,68,.93,'#943f34')
  }else if(id==='edo'){
    human({skin:'#e6ab83',light:'#ffdeae',shadow:'#b66961',deep:'#753950',wide:-2,chin:2,nose:2})
    // High temples, brushed-back dark hair and tiny restless sweat beads.
    poly(ink,20,34,20,22,29,12,45,7,63,9,77,18,81,35,73,46,69,56,65,43,61,29,53,24,40,23,29,25)
    poly('#332542',22,28,24,20,39,11,54,9,71,15,78,28,76,37,69,46,64,28,54,21,39,20,29,23)
    poly('#564362',27,20,41,12,53,11,68,16,74,23,63,19,50,16,42,18)
    for(let j=0;j<4;j++){
      line(43+j*7,12+j,54+j*7,14+j*3,ink)
      line(59+j*3,21+j*3,72,28+j*4,j%2?'#736488':ink)
    }
    line(34,17,47,13,'#97819a');line(45,18,55,17,'#806f94')
    line(68,39,70,48,'#493149',2)
    poly('#c07868',26,55,38,55,31,58)
    poly('#c07868',48,55,65,53,54,58)
    line(27,65,34,60,'#af5a59');line(54,60,59,66,'#aa5c57')
    for(let i=0;i<5;i++)box(39+i*2,80+drop-i%2,1,1,'#994d50')
    eyes(32,55,46,1.08,'#46707a')
    lips(43,69,1.01,'#9b4249')
    if(act.mood==='dread'||act.mood==='shock'||act.mood==='doubt'){
      const y=43+2*wind
      poly('#6883a4',68,y-7,65,y,68,y+3,71,y)
      line(68,y-4,67,y,ice,2);box(67,y-1,2,2,white)
    }
  }else if(id==='band'){
    human({skin:'#ba6648',light:'#ed945b',shadow:'#7f3840',deep:'#48203a',wide:1,nose:-1})
    // Braids are laid from back to front so that each strand casts a dark gap.
    const wine='#321833',aubergine='#532844'
    oval(48,22,29,14,ink)
    for(let j=0;j<18;j++){
      const i=(j*7)%18,a=PI*(.9+i*.069),r=25+(i*11%9)
      const x=48+round(cos(a)*r*1.1),y=29+round(sin(a)*r*.77)
      const u=x+round(5*cos(a))+wind,w=y+(i%3)*3
      const bx=48+round(cos(a)*16),by=24+round(sin(a)*6)
      line(bx,by,x,y,ink,10);line(x,y,u,w,ink,9)
      line(bx,by-2,x,y-1,wine,6);line(x,y-1,u,w-1,wine,5)
      line(x-2,y-2,u-2,w-1,aubergine,2)
      line(x,y-3,x+2,y-2,j%2?'#874351':aubergine)
      if(i%3===0){line(x-4,y,x-1,y+1,ink);line(u-2,w+1,u+1,w,ink)}
    }
    poly(ink,62,25,75,25,79,43,72,46,68,56,66,39)
    for(const [x,y,a] of [[23,26,6],[37,25,-2],[55,24,4],[62,21,-4]]){
      const u=x+a+wind
      line(x,y-3,u,y+7,ink,7);oval(u,y+7,3,3,ink)
      line(x-1,y-2,u-1,y+5,aubergine,2);line(u-2,y+5,u+2,y+4,ink)
    }
    poly(ink,19,50,29,66,37,72,50,71,60,63,67,44,73,46,70,66,58,81+drop,46,87+drop,32,85+drop,22,72)
    poly(wine,28,73,40,77,53,75,66,62,61,72,52,81+drop,41,85+drop,31,80+drop)
    for(let j=0;j<7;j++)line(34+j*3,78+drop-j%3,36+j*3,81+drop-j%2,aubergine)
    poly('#894444',29,68,38,61,48,61,56,68,51,75+drop,36,74+drop)
    line(29,66,40,61,ink,4);line(44,61,56,65,ink,4)
    line(46,60,52,61,wine)
    oval(76,60,3,5,ink);oval(76,60,2,4,gold);oval(76,60,1,2,wine)
    box(75,57,2,2,white)
    eyes(31,56,46,.97,'#5d2431')
    lips(43,68,1.07,'#793138')
  }else if(owner){
    // The man asking about the trailer on p. 224. Rim reflections leave
    // both irises unobscured behind the round violet lenses.
    human({skin:'#cc7a5a',light:'#eea76e',shadow:'#954456',deep:'#63314b',wide:1,chin:3,nose:3})
    mane(k,false,true)
    line(70,49,78+wind,70,'#8e4a50',2)
    poly(ink,16,44,14,32,18,16,29,9,50,6,69,12,79,26,75,48,63,32,51,24,34,24)
    poly('#502336',17,39,18,25,27,14,44,8,64,13,74,25,73,39,57,25,44,21,27,29)
    poly('#833744',19,31,21,21,42,11,61,13,73,25,54,19,39,20)
    line(21,27,42,15,'#af5152',2);line(48,17,69,22,'#ac4950')
    // Knotted scarf under the hairline.
    poly('#9f3044',23,30,44,23,67,27,70,37,44,30,22,35)
    line(27,31,47,27,'#ed5f54',2);line(52,29,64,32,'#d54440')
    poly(ink,18,49,30,66,52,68,68,53,70,68,60,81+drop,44,91+drop,28,81+drop)
    poly('#66536b',22,57,31,65,46,68,65,57,67,69,51,84+drop,42,88+drop,29,79+drop)
    poly('#a88486',26,63,42,72,64,60,61,70,48,82+drop,37,79+drop)
    for(let i=0;i<6;i++)line(32+i*4,74+drop,36+i*3,79+drop+(i%3),i%2?'#d9b698':'#7b6775')
    for(const x of [30,56]){
      oval(x,47,12,12,ink);oval(x,47,11,11,'#cc8c62');oval(x,47,10,10,'#753973')
      oval(x-2,49,8,7,'#ad678b')
    }
    eyes(30,56,47,.88,'#572a64','#553646')
    line(41,46,45,46,ink,3);line(68,46,74,43,ink,2)
    for(const x of [30,56]){
      line(x-8,43,x-4,39,'#f1b1ef',2);box(x-7,42,2,2,white)
      line(x+3,55,x+8,51,'#c180c1',2)
    }
    line(28,57,31,59,'#763948');line(57,57,62,59,'#763948')
    for(const s of [-1,1]){
      poly('#584051',43,62,43+s*7,61,43+s*16,69,43+s*14,73,43+s*5,65)
      line(43+s*2,62,43+s*13,67,'#d7b697',2)
    }
    lips(43,69,.9,'#8e3c3a')
  }else if(id==='carlo'){
    human({wide:-2,chin:-2,nose:-1,skin:'#f3a77c',light:'#ffdb9e',shadow:'#be6454',deep:'#7d3547'})
    const hair='#a9453b',shade='#712739',light='#dd7348'
    // Tousled copper fringe flicks above the rectangular dark frames.
    poly(ink,15,34,18,19,32,8,47,5,66,10,78,22,82,35,75,47,68,46,65,56,62,34,38,31,20,44,21,36)
    poly(shade,19,34,21,20,34,10,50,8,67,13,75,23,79,35,68,45,63,29,39,26,26,33)
    poly(hair,21,28,30,15,43,9,65,14,75,24,76,34,58,25,40,22,27,29)
    poly(light,24,23,33,14,49,10,66,18,50,14,40,17,45,18,33,18)
    for(let i=0;i<7;i++){
      const x=22+7*i,u=x+(i<4?-6:4)+wind,y=31+(i*7%5)
      poly(shade,x-3,20,x+6,21,u+4,y-4,u,y+3,u-3,y-3)
      poly(hair,x-2,18,x+5,19,u+2,y-2,u,y,u-2,y-4)
      line(x,19,u,y-5,light,2)
      line(x,21,x+1,19,i%2?gold:light)
    }
    line(18,30,13+wind,35,ink,2);line(73,24,81+wind,29,shade,2)
    for(const x of [30,55])for(const [u,y] of [[-2,59],[1,60],[4,58]])box(x+u,y,1,1,'#ae4f47')
    eyes(31,55,47,1.02,'#594567','#6b2934')
    for(const x of [31,55]){
      const w=x===31?10:11
      box(x-w,39,2,15,ink);box(x+w-1,39,2,15,ink)
      box(x-w+1,38,2*w-1,3,ink);box(x-w+1,54,2*w-1,2,ink)
      box(x-w+2,41,w,1,'#568498')
      line(x-w+2,46,x-w+5,42,ice,2);box(x-w+3,43,2,2,white)
      box(x+3,53,w-4,1,'#578da9')
    }
    line(41,44,44,44,ink,3);line(65,42,74,44,ink,3);box(67,42,3,1,ice)
    lips(42,67,.94,'#ae483b')
  }else{
    human({wide:-3,chin:-3,nose:-2,skin:'#f5ab89',light:'#ffdc9d',shadow:'#c0696a',deep:'#803549'})
    mane(k,true,true)
    // Cream and blue mesh cap, red visor with a line of pink stitching.
    poly(ink,16,34,20,18,35,6,56,4,73,11,81,22,82,38,72,44,54,36,23,34)
    poly('#425281',19,31,27,16,41,9,59,7,70,12,78,22,80,36,73,41,54,33)
    poly('#7394ae',54,9,66,12,77,22,78,34,71,35,64,20)
    for(let j=0;j<5;j++)for(let i=0;i<4;i++){
      const x=61+i*4+(j%2)*2
      if(x<67+j*3)box(x,15+j*4,2,2,'#303061')
    }
    poly('#beaec4',17,31,22,18,32,10,51,7,60,14,65,32,52,30)
    poly(white,20,28,24,19,33,11,48,8,54,12,59,29,46,27)
    poly('#efc780',36,10,42,9,39,14,35,24)
    oval(46,6,5,3,ink);oval(46,5,4,2,'#bb395b')
    poly(ink,6,34,20,26,41,24,61,29,77,40,72,43,48,34,18,37)
    poly('#a62f52',9,34,21,28,40,26,58,30,71,40,50,33,24,34)
    poly('#ed5572',9,34,20,28,39,26,55,30,29,30)
    for(let i=0;i<8;i++)box(17+4*i,31-round(sin(i*.42)*3),2,1,'#ffa9ac')
    poly('#833c38',74,42,81,35,82,57,90+wind,82,82,76,77,65)
    line(78,42,80+wind,61,gold,2);line(80+wind,61,87,76,'#ffc056')
    line(73,45,77+wind,62,gold,2);line(77+wind,62,73,80,gold)
    line(22,40,18+wind,58,white)
    oval(28,57,4,2,'#f77c64');oval(58,57,5,2,'#f77c64')
    eyes(32,55,46,1.07,'#3b6971','#883840')
    if(!act.eyesShut){
      line(26,45,24,42,ink,2)
      if(!act.wink){line(62,45,65,42,ink,2);line(62,46,65,45,ink)}
    }
    lips(43,66,.96,'#b52e4c')
  }
  return true
}
