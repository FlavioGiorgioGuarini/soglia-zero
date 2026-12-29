import type {Kit} from './facekit'

const portraits=new Set(['president','fan','crew','adept','guideorb','infant','runner','debut','ward','responder','castaway','publisher','household','empedocle'])
const cream='#ffefcf',ice='#c9e6f4',gold='#ffd76b',rose='#ff8862',shine='#fffde5'
const plum='#39233f',slate='#3c446b',periwinkle='#8396bd',navy='#263059'
const fair='#ffbd88',bronze='#b96552',umber='#723744',warm='#ffdfab'
const cherry='#cd253a',wine='#731933',scarlet='#ff5146'

export function facesC(id:string,k:Kit):boolean{
  if(!portraits.has(id))return false
  const {box,oval,line,poly,ink,act,wind,human,eyes,lips}=k
  const {round,sin,cos}=Math
  const jaw=act.jaw,drop=round(jaw*.48)
  const sharp=act.mood==='rage'||act.mood==='defiant'
  const alarm=act.mood==='shock'||act.mood==='dread'
  const gleam=(x:number,y:number,r:number,col:string)=>{
    box(x-r,y,r*2+1,1,col);box(x,y-r,1,2*r+1,col);box(x,y,1,1,shine)
  }
  function rivet(x:number,y:number,color=periwinkle){
    oval(x,y,2,2,ink);box(x-1,y-1,3,3,color);box(x-1,y-1,2,1,cream);box(x,y,1,1,ink)
  }
  function shoulder(base:string,shade:string,trim:string,neck=bronze,light=fair){
    poly(ink,0,96,0,88,26,76,29,60,67,61,72,76,95,85,95,96)
    poly(shade,1,96,1,89,29,77,66,74,95,87,95,96)
    poly(base,2,90,25,79,43,91,67,77,90,86,95,96,4,96)
    poly(neck,28,66,65,66,67,78,59,86,43,92,28,82)
    poly(light,58,77,65,66,65,77,57,84,48,88)
    line(2,89,23,80,trim,2);line(72,81,91,87,trim,2)
    line(26,79,42,93,ink,2);line(44,93,68,78,ink,2)
    line(29,84,42,95,trim);line(48,93,65,83,trim)
  }
  function glasses(y:number,frame:string,rim:string){
    for(const x of [31,57]){
      const l=x-11,r=x+11
      box(l,y-7,23,2,frame)
      line(l,y-7,l+2,y+5,frame,2);line(r,y-7,r-2,y+5,frame,2)
      line(l+2,y+5,l+6,y+8,frame,2);line(l+6,y+8,r-6,y+8,frame,2)
      line(r-6,y+8,r-2,y+5,frame,2)
      box(l+3,y-6,9,1,rim);line(l+4,y-4,l+2,y-1,shine)
      box(r-6,y+6,3,1,rim)
    }
    line(41,y-3,46,y-3,frame,3);line(68,y-5,76,y-7,frame,3)
    line(69,y-6,75,y-8,rim)
  }
  function sweat(x:number,y:number){
    const t=y+wind
    poly('#783d56',x,t-5,x+3,t,x+2,t+3,x-1,t+4,x-2,t)
    poly('#89dded',x,t-3,x+2,t+1,x,t+3,x-1,t+1)
    box(x,t-1,1,2,shine)
  }

  // The reader is off-panel in 117. The game opens the purple hatch for the close-up.
  if(id==='fan'){
    const d=jaw>3?wind:0
    box(1,0,94,96,ink);box(3,0,90,96,'#73607b');box(5,0,86,96,'#c7afab')
    box(8+d,0,80,96,ink);box(10+d,0,76,96,'#512341');box(11+d,1,73,95,'#87476f')
    poly('#9c5882',12,1,83,1,83,15,12,78)
    line(12,1,83,1,'#e1989c');line(11,2,11,95,'#c07991')
    box(29,4,35,6,ink);box(30,5,33,4,'#efcab7');box(33,7,13,1,'#895269')
    box(48,7,11,1,'#895269')
    box(10+d,12,75,71,ink);box(11+d,13,73,69,'#65546e')
    box(12+d,13,70,66,'#c2afbd');box(15+d,16,64,61,plum);box(17+d,19,60,55,ink)
    poly('#392a44',18,20,53,20,19,53)
    for(const x of [18,73]){
      box(x,20,3,53,'#544564');box(x,20,1,53,'#80718b')
    }
    // A cold light from the corridor cuts across one side of the face.
    oval(46,45,27,29,'#7f405c');oval(42,45,22,29,'#da8566')
    oval(67,49,6,9,'#a04d55');oval(67,49,3,5,'#703750')
    poly('#ffbf8b',22,37,29,25,44,24,57,38,53,46,46,50,54,60,47,70,32,68,21,54)
    poly('#6a4163',54,31,66,34,65,57,57,67,48,69,55,53,58,51)
    poly('#e49077',44,40,59,39,62,54,51,55,46,49)
    poly('#ffce93',24,44,38,43,35,56,28,58,23,54)
    poly(ink,19,38,20,20,65,19,71,42,61,36,54,25,44,30,47,24,31,32,35,26)
    for(let i=0;i<5;i++)line(27+i*8,21,22+i*8,25,slate,2)
    poly('#ae5256',38,44,34,53,41,56,47,53,42,51);box(36,52,5,2,warm)
    line(51,58,56,62,umber);box(30,70,7,1,bronze)
    // Raised sliding panel and slider handle below the chin.
    box(16+d,74,63,4,'#65546e');box(16+d,74,63,1,cream)
    box(30+d,80,35,10,ink);box(31+d,81,33,6,'#84718a')
    box(34+d,84,27,4,ink);box(34+d,82,27,2,cream)
    for(const x of [13+d,81+d])for(const y of [15,79])rivet(x,y)
    for(let j=0;j<3;j++){
      const x=70+j*4
      line(x,87,x,89+(j===1?jaw:round(jaw/2)),cream,2)
    }
    eyes(30,52,43,.98,'#67304c',ink)
    lips(41,62,.93,'#982942')
    return true
  }
  if(id==='guideorb'){
    const y=46+wind,r=30+round(jaw*.4)
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12+wind*.025
      const len=r+6+(i*7%8)
      const ray=(d:number,offset:number)=>[46+round(cos(a+offset)*d),y+round(sin(a+offset)*d)]
      poly('#9f4d2e',...ray(r,-.12),...ray(len+1,0),...ray(r,.12))
      poly(i%2?'#ffcd52':'#f78632',...ray(r,-.08),...ray(len,0),...ray(r,.08))
    }
    oval(46,y,r+3,r+3,'#b04b25');oval(46,y,r+1,r+1,'#fff291')
    oval(46,y,r,r,'#ec792a');oval(44,y-1,r-2,r-2,gold)
    oval(43,y-2,r-5,r-5,'#ffec76');oval(41,y-5,r-9,r-9,'#fff5b0')
    // Hot core, amber shadow and twin arcs of reflected light on the cheeks.
    poly('#fffce1',21,y-9,28,y-20,44,y-26,53,y-22,39,y-16,29,y-8)
    poly('#ffb438',60,y-15,68,y-7,65,y+10,56,y+16,60,y+5)
    line(22,y+3,28,y+9,'#ffb438',2);line(55,y+9,61,y+4,'#fffcc9',2)
    line(30,y+19,42,y+24,'#fffcd6');line(30,y+21,39,y+24,cream)
    gleam(22,y-15,4,cream);gleam(77,14-wind,3,gold);gleam(13,77+wind,3,gold)
    eyes(31,53,y-4,1.04,'#c05c1d','#82371b')
    lips(42,y+12,.93,'#b5501e')
    return true
  }
  if(id==='castaway'){
    shoulder('#d5c2d7','#86709b',cream,'#6a5273','#ad98b7')
    poly(ink,15,68,82,65,86,81,74,89,40,94,15,86)
    poly('#ad93b5',18,72,80,70,83,80,70,87,40,91,17,84)
    line(19,80,40,86,cream,3);line(40,86,70,82,cream,3)
    oval(48,43,42,42,ink);oval(48,43,40,40,'#8e769f')
    oval(46,39,37,36,'#dcbed7');oval(47,32,31,28,'#ffe9e2')
    poly('#b88fb6',51,4,73,18,80,39,80,59,71,66,69,24)
    oval(39,43,35,37,ink);oval(39,43,33,35,'#eb94ce')
    oval(39,43,32,34,'#402040');oval(36,41,28,30,'#673561')
    // The purple visor in 203 becomes translucent in the dramatic close-up.
    poly('#9e5e9d',16,38,21,24,38,17,54,22,62,35,59,54,48,67,37,72,24,67,15,53)
    poly('#e39bb8',17,39,23,28,42,26,52,31,54,49,44,53,50,61,41,68,29,66,18,55)
    poly('#b36da2',35,40,29,52,36,54,41,50);line(31,51,35,52,'#6b3358',2)
    poly('#fac3d2',17,45,27,49,25,55,18,53)
    line(46,52,55,49,'#ffbedd',2)
    line(15,26,27,16,'#cd86b3',3);line(29,15,41,14,'#f993d3',2)
    line(19,27,27,21,'#ffd3e4',2);line(19,64,26,69,'#965282')
    gleam(48+wind,19,3,'#f8a5da');gleam(64,39,1,ice)
    oval(78,48,13,16,ink);oval(78,47,11,14,'#e6c6d3')
    oval(80,48,9,12,'#665078');oval(81,47,6,9,plum);box(80,41,3,11,'#aa8bb2')
    rivet(77,37);rivet(77,58)
    for(let i=0;i<4;i++)box(68+i*4,74,2,3,jaw>i*2?'#ffeca5':'#58345f')
    eyes(25,46,42,.94,'#42385e',ink);lips(36,59,.92,'#7d305d')
    return true
  }
  if(id==='president'){
    // Ribbed red mask and pencil-ferrule cap. The eyes sit in separate slits.
    poly(ink,0,96,0,73,22,65,41,68,72,61,95,71,95,96)
    poly('#cb9a47',0,96,0,75,25,66,48,75,71,63,95,73,95,96)
    poly('#f0d969',0,96,0,78,22,70,43,82,72,65,95,76,95,96)
    for(const x of [0,78]){
      box(x,69,18,6,wine);box(x,70,17,2,cherry)
      for(let j=1;j<17;j+=3)box(x+j,75,2,7+j%3,wine)
      line(x,69,x+17,69,scarlet)
    }
    poly(ink,21,67,45,82,34,94,18,80)
    poly(gold,23,70,42,82,34,90,20,79)
    poly(ink,49,82,74,63,77,79,56,94)
    poly('#fff096',51,83,73,69,74,79,57,90)
    poly(wine,33,81,56,80,48,91,51,96,39,96,40,90)
    poly(cherry,38,83,51,83,44,90)
    oval(46,48,32,36+drop,ink);oval(46,48,30,34+drop,wine)
    oval(43,48,27,34+drop,cherry)
    for(let i=-6;i<=6;i++){
      const x=45+i*4,j=Math.abs(i)
      line(x,32,x+i*.42,58-j,'#7c1838')
      line(x+i*.42,58-j,x-i*.8,81-j*j*.34+drop,'#8e1736')
      line(x+1,36,x+1+i*.36,53,'#eb4341')
    }
    for(const x of [31,55]){
      oval(x,47,12,10,ink);oval(x,47,10,8,bronze);oval(x,48,9,7,fair)
      line(x-7,54,x+2,56,'#ff7460')
    }
    oval(43,68+drop,14,11+drop,ink);oval(43,68+drop,12,10+drop,bronze)
    oval(41,67+drop,10,9+drop,fair)
    eyes(31,55,47,.88,'#543242',ink);lips(43,68,.92,'#a34440')
    poly(ink,16,30,17,7,23,3,44,1,65,2,74,6,77,30,72,35,22,35)
    poly(cherry,18,28,19,8,24,5,45,3,65,4,72,8,74,28)
    poly('#9f1c38',59,4,71,8,74,25,62,24)
    line(21,8,36,5,scarlet,2);line(37,5,53,5,scarlet)
    for(let j=0;j<3;j++){
      const y=18+j*5
      poly('#37444b',17,y-2,46,y+1,75,y-3,76,y+2,44,y+6,16,y+3)
      poly('#8aa276',18,y-1,46,y+2,74,y-2,74,y+1,45,y+4,18,y+2)
      line(21,y,37,y+2,'#d7dc92')
    }
    return true
  }
  if(id==='infant'){
    // A lower eye line and full cheeks keep the youngest Michele distinct.
    poly(ink,0,96,4,85,24,74,64,71,85,78,95,91,95,96)
    poly('#c4acaf',0,96,7,85,23,78,72,76,89,85,95,96)
    poly(cream,3,96,11,85,25,82,40,90,69,79,81,82,92,96)
    line(23,88,45,94,'#ce9e93',2);line(69,83,48,94,'#debaae',2)
    oval(46,52,34,34+drop,ink);oval(46,52,32,32+drop,'#cc8064')
    oval(42,53,29,30+drop,'#ffca99');oval(39,46,25,21,warm)
    oval(74,58,8,9,ink);oval(74,58,6,7,fair);oval(75,58,3,4,bronze)
    oval(73,60,2,3,fair);oval(21,63,5,3,'#f19579');oval(61,64,7,3,'#ef9678')
    for(let i=0;i<8;i++){
      const x=26+5*i,y=22+(i-4)*(i-4)*.43
      oval(x,y,5,5,ink);line(x-2,y,x+wind,y-7-(i%3)*2,ink,3)
      line(x-3,y-3,x+wind,y-6,plum)
    }
    line(26,30,21,36,bronze);line(65,30,70,39,bronze)
    eyes(30,53,54,1.04,'#553146',plum)
    poly('#d38768',39,59,36,64,43,65,44,63);line(39,62,42,62,cream)
    lips(41,71,.88,'#af5a4a')
    gleam(83,22+wind,6,gold);gleam(87,14,1,cream)
    return true
  }

  if(id==='runner'||id==='debut'){
    const runner=id==='runner'
    shoulder(runner?cherry:'#405898',runner?wine:navy,runner?scarlet:periwinkle)
    if(!runner){
      for(const s of [-1,1]){
        const x=s<0?2:91
        line(x,91,x-s*21,82,'#e1ddc2',2);line(x,95,x-s*19,87,periwinkle)
      }
      box(42,87,5,9,ink);box(43,89,3,5,periwinkle)
    }else{
      for(const [x,y] of [[4,48],[86,18],[79,70]]){
        poly('#5d3742',x,y,x+4,y-4,x+8,y+1,x+6,y+5,x+2,y+5)
        line(x+1,y,x+4,y-3,'#d69272')
        line(x+6,y-2,x+10,y-8,'#e7b989')
      }
    }
    human({skin:fair,light:warm,shadow:bronze,deep:umber,wide:runner?-2:1,chin:runner?-3:1,nose:-1})
    if(runner){
      poly(ink,19,45,13,35,17,19,29,10,52,6,69,13,80,29,74,44,67,50,62,27,37,29,26,34)
      for(let i=0;i<11;i++){
        const x=18+5*i,y=15+round((i-5)**2*.36)+(i%2)*3
        oval(x,y,7,7,ink);oval(x+3,y+3,4,4,plum)
        poly(ink,x-5,y+1,x+5+wind*2,y-13,x+3,y-3,x+10,y-5,x+4,y+2)
        line(x+1,y-6,x+4+wind,y-10,'#684058')
      }
      line(65,33,70,41,plum,3);sweat(66,52);if(alarm||sharp)sweat(22,39)
    }else{
      poly(ink,19,46,15,28,20,14,34,7,62,8,72,14,78,29,74,46,68,46,63,28,44,30,26,26)
      poly(plum,18,27,23,15,36,10,61,10,69,14,73,26,61,21,42,23,29,19)
      line(25,15,49,11,'#664354',2)
      for(let i=0;i<13;i++)box(23+4*i,17+i%3,1,2,'#8a5a61')
      line(70,31,73,40,'#553650',2)
      line(62,59,66,57,'#9b4844',2);line(64,62,68,60,'#a5504a')
    }
    eyes(32,56,47,.96,'#58343a',ink);lips(43,runner?66:68,.94)
    if(!runner){
      // Stage mic tilted away from the mouth, with an enamel switch.
      line(9,95,20,80,ink,12);line(11,95,21,82,slate,6);line(12,92,18,83,ice,2)
      oval(22,76,10,10,ink);oval(21,74,8,7,'#525781');oval(20,72,6,4,'#969ab2')
      for(let j=0;j<4;j++)for(let i=0;i<5;i++)box(16+i*2+j%2,70+j*2,1,1,ink)
      line(14,79,24,82,periwinkle,2);box(10,91,2,3,cherry)
    }
    return true
  }
  if(id==='crew'||id==='empedocle'){
    const edo=id==='empedocle',tail=wind*(edo?3:2)
    // The braided crest on the technician and the volunteer’s low ponytail.
    if(edo){
      poly(ink,63,34,81,32,89+tail,47,85+tail,63,91+tail,77,83+tail,72,78+tail,56,70,51)
      line(82,40,86+tail,49,'#5e3b58',2);line(86+tail,51,83+tail,59,plum,3)
      line(84+tail,62,87+tail,70,'#68445c')
    }else{
      for(let i=0;i<8;i++){
        const x=75+i*2+round(tail*i/7),y=18+i*6
        oval(x,y,5,6,ink);line(x-1,y-2,x+3,y+1,'#563954',2)
      }
    }
    shoulder(edo?navy:'#221d38',ink,edo?periwinkle:'#494469')
    line(19,84,29,95,edo?cherry:'#c19956',2);line(71,81,61,95,edo?cherry:'#c19956',2)
    human({skin:edo?'#fac194':'#d18a70',shadow:edo?'#bf7970':'#9e5457',deep:umber,
      light:edo?'#ffe5bc':'#ffc695',wide:edo?-2:1,chin:edo?1:2,nose:edo?0:1})
    if(edo){
      poly(ink,18,40,15,29,22,18,45,9,65,11,79,22,81,35,74,46,68,46,63,28,40,29,28,32)
      poly('#4d3048',21,33,19,28,31,16,56,11,69,16,77,26,67,24,52,21,30,26)
      for(let i=0;i<4;i++)line(24+3*i,25-i,44+5*i,14+i,'#745068')
      line(48,17,67,21,'#8e5c72',2);line(70,23,75,27,'#ab7282')
      box(78,31,5,3,cherry)
      eyes(32,56,46,1,'#5c394a',plum)
      for(const [x,y] of [[23,54],[28,58],[27,55],[32,56],[35,54],[51,55],[55,58],[59,55],[62,57],[65,54],[56,61],[29,62],[34,60],[49,59]]){
        box(x,y,1+x%2,1,'#90424c')
      }
      lips(43,69,.9,'#a2494a')
      // The pass briefly hides the white mask on Edo’s shirt (223).
      oval(42,95,12,8,ink);oval(42,95,10,7,ice)
      for(const x of [38,46]){oval(x,92,2,2,ink);line(x,93,x,95,slate)}
      line(59,89,67,85,cherry,2);box(58,90,17,6,ink);box(59,91,15,5,cream)
      box(60,92,13,2,slate);box(60,95,11,1,cherry)
    }else{
      poly('#673946',20,39,20,23,32,12,61,11,72,23,76,45,68,39,64,28,52,28,30,24)
      poly(ink,17,23,26,10,41,5,62,5,78,15,79,26,64,20,46,24,27,19)
      poly('#3a253c',22,19,35,9,53,8,71,13,60,14,39,16,31,19)
      for(let i=0;i<4;i++)line(35+i*6,10,32+i*6,15,'#805166')
      for(let i=0;i<16;i++)box(63+(i%4)*2,23+Math.floor(i/4)*3+i%2,1,1,'#996752')
      poly(ink,20,51,27,60,32,63,39,61,45,61,55,64,63,59,71,46,73,62,67,78,55,88+drop,43,91+drop,25,81+drop,20,68)
      poly(plum,64,65,70,57,65,74,55,85+drop,41,88+drop,33,83,52,81)
      for(let i=0;i<9;i++){
        const x=28+4*i,y=81+drop-round(Math.abs(4-i)*1.3)
        line(x,y,x-1,y+4,i%2?plum:'#6b4657',2)
      }
      line(25,57,29,59,'#5c344a');line(32,64,41,62,'#6b4657')
      line(47,62,56,66,'#754854')
      eyes(31,56,46,.97,'#5e3343');lips(43,70,.97,'#bc695a')
      // Smartphone at the ear; a small cool highlight catches the glass.
      poly(ink,75,42,87,39,95,81,81,85)
      poly('#506080',77,43,85,41,93,79,83,82)
      line(80,45,86,80,navy,3);line(85,43,90,68,ice)
      for(let i=0;i<3;i++){
        oval(82+i,55+i*6,7,4,ink);oval(82+i,55+i*6,6,3,bronze)
        line(79+i,54+i*6,83+i,53+i*6,fair,2)
      }
      if(jaw>3)gleam(87,39,2,ice)
    }
    return true
  }

  if(id==='adept'||id==='household'){
    const family=id==='household'
    const sky=family?'#91bdda':'#92a7c7',dark='#4f5a8b',pale='#cce2ea'
    shoulder(family?'#42589a':'#efc997',family?navy:'#926778',family?gold:cream,dark,sky)
    if(family){
      poly(ink,17,32,11,87,20,95,29,95,34,62,82,85,91,77,84,23)
      poly('#6286b3',19,35,14,82,26,91,31,48,70,66,89,73,79,28)
      line(22,44,18,80,ice,2)
    }else{
      poly(navy,58,81,73,76,92,85,79,86,64,95,41,95)
      line(46,95,72,80,gold,2);line(58,95,78,83,periwinkle)
    }
    human({skin:sky,light:pale,shadow:dark,deep:'#34365d',wide:family?-2:-3,chin:family?-1:3,nose:family?-1:3})
    if(family){
      poly(ink,15,28,13,9,20,4,68,1,81,6,83,31,73,41,39,31)
      poly('#374780',17,26,16,10,23,7,73,5,78,8,81,27,73,37,42,28)
      poly('#647ec2',17,12,24,8,64,6,76,9,61,12,36,13)
      poly(gold,16,22,40,21,80,25,80,31,40,27,16,28)
      line(21,23,44,23,cream);line(48,23,72,26,cream)
      for(let i=0;i<9;i++)box(20+7*i,25+round(i*.3),2,2,'#ac6939')
      poly('#bddaf1',65,31,78,35,84,69,71,61)
      line(69,32,75,57,ice,2)
      eyes(31,55,47,1.04,'#976024',slate);lips(42,67,.89,'#a04c66')
      // Her baby shares the foreground without obscuring her mouth (229).
      const y=78+wind
      oval(76,y+8,18,17,ink);oval(76,y+8,16,15,'#6483b4')
      oval(76,y,13,13,ink);oval(76,y,12,12,pale);oval(74,y,10,10,sky)
      oval(71,y-4,6,4,pale);oval(83,y+1,2,3,dark)
      line(69,y+1,72,y+2,ink);line(75,y+2,78,y+1,ink)
      box(72,y+5,3,1,dark);box(68,y+3,2,1,'#c57281')
      poly('#243970',58,y+6,72,y+11,92,y+4,95,95,54,95)
      line(61,y+8,78,94,ice,2);line(69,94,92,y+6,'#749bcc',3)
    }else{
      // Round the crown above the narrow angular face of the unhooded devotee.
      oval(46,26,24,23,ink);oval(46,26,22,21,dark);oval(43,24,19,19,sky)
      oval(39,20,15,13,pale)
      poly(sky,25,27,32,31,50,27,67,33,66,44,39,43,24,40)
      line(29,15,37,10,shine,2);line(39,10,45,10,shine)
      line(31,29,48,27,dark);line(39,32,57,31,dark)
      line(25,55,29,58,dark);line(58,55,63,53,dark)
      line(27,62,30,67,dark);line(56,60,61,69,dark)
      eyes(32,55,46,.94,'#94633c','#434060');lips(43,69,1.1,'#a12e48')
    }
    return true
  }
  if(id==='responder'){
    const teal='#389887',pine='#205063',mint='#99e7c2'
    // Long dark hair tucked behind the ear, falling over the green tunic.
    oval(56,44,37,43,ink);oval(37,44,28,37,ink)
    poly(ink,12,39,86,24,94,83,81,93,13,89,6,73)
    shoulder(teal,pine,mint,'#78363e','#b66049')
    line(19,84,24,95,ink,2);line(76,80,68,95,ink,2)
    box(68,86,17,9,ink);box(69,87,15,7,ice);box(71,90,5,1,cherry);box(73,88,1,5,cherry)
    box(78,89,5,1,slate);box(78,91,4,1,slate)
    human({skin:'#c67954',light:'#ffb86f',shadow:'#92404a',deep:'#59253d',wide:-2,chin:-2,nose:-1})
    poly(ink,13,43,16,15,38,5,59,5,75,18,81,38,73,48,66,34,58,25,48,22,32,28,22,40,18,63)
    poly('#34203b',14,34,17,22,31,9,57,6,72,17,82,35,74,32,60,17,44,16,27,22)
    line(20,25,33,13,'#6c4260',2);line(34,12,47,10,'#94546c')
    line(50,13,65,21,'#7c3d56',2);line(68,23,75,32,'#793750',2)
    for(const s of [-1,1]){
      const x=s>0?86:13
      line(x,38,x+3*s,62,plum,3);line(x+3*s,62,x-4*s+wind,81,plum,3)
      line(x-4*s+wind,81,x-5*s+wind*3,89,ink,2)
      line(x,45,x+2*s,63,'#7c3f5d')
    }
    eyes(31,56,47,1.08,'#4e2034',ink)
    line(24,46,21,43,ink,2);line(63,46,67,43,ink,2)
    line(27,58,30,59,'#ee8961');line(61,56,64,55,'#ee8961')
    lips(42,67,.96,'#83253e')
    oval(75,63,3,4,ink);oval(75,63,2,3,gold);box(74,61,2,2,cream);box(75,63,1,2,plum)
    return true
  }

  // The field physician and the publisher are two different men.
  const publisher=id==='publisher'
  shoulder(publisher?'#392438':cream,publisher?ink:'#a7a5bc',publisher?'#a3675e':ice)
  poly(ink,20,78,43,90,34,96,23,92);poly(cream,23,81,40,90,34,95,26,91)
  poly(ink,43,90,66,76,71,90,56,96);poly(cream,47,90,65,80,68,90,56,95)
  poly(publisher?plum:'#4e4c66',37,89,52,89,48,95,40,95)
  human({skin:publisher?'#dc9668':'#d99b60',light:publisher?'#ffc980':'#ffdc96',
    shadow:publisher?'#a44e4a':'#9d573c',deep:umber,wide:publisher?2:-2,chin:publisher?1:3,nose:2})
  line(32,32,48,30,bronze);line(44,34,55,33,bronze)
  for(const s of [-1,1]){
    const x=s<0?24:65
    line(x,55,x+4*s,52,umber);line(x,57,x+4*s,57,bronze)
  }
  if(publisher){
    poly(ink,16,44,12,26,18,13,31,5,58,1,72,5,81,16,81,34,76,44,70,44,63,27,48,27,36,23,24,31,21,43)
    poly('#807186',18,36,15,25,21,14,34,7,57,4,72,8,79,20,77,39,70,32,63,24,48,25,34,20,24,27)
    poly('#d6c6b5',16,28,20,16,30,9,55,5,71,8,75,15,67,21,46,22,32,18,23,24)
    poly(cream,23,15,34,9,45,9,52,16,41,12,30,13)
    poly(cream,52,9,61,5,71,9,73,14,66,18,70,12,62,10,54,18)
    for(let i=0;i<4;i++){
      line(24+i*4,14-i,32+i*5,17-i,'#967d81')
      line(32+i*5,17-i,37+i*5,23-i,'#967d81')
      line(61+i*4,21+i,71+i*2,16+i,'#685370')
    }
    const b=86+drop
    poly(ink,17,53,28,61,39,60,47,60,61,64,74,48,73,69,62,81,49,b+3,33,b+2,20,72)
    poly('#826f83',19,57,31,66,46,63,58,68,71,54,68,70,56,b-5,46,b+2,33,b,24,74)
    poly('#c4b8b0',21,61,31,69,50,68,55,73,66,62,64,72,48,b,37,b-1,24,72)
    for(let i=0;i<6;i++)line(27+6*i,74+i%3,31+5*i,b-5-Math.abs(3-i)*2,'#efe0c8',2)
    poly('#6a5064',40,60,46,60,64,67,57,73,41,65,31,70,21,66)
    poly(cream,33,60,42,61,32,66,24,66,21,63,28,64)
    poly(cream,43,61,51,60,60,65,65,62,62,67,55,68)
    eyes(31,57,47,.91,'#502435','#635169');glasses(48,ink,'#cc9e65')
    lips(43,70,.89,'#91463c')
  }else{
    poly(ink,19,44,16,26,25,16,46,10,65,14,76,24,74,43,68,45,61,28,53,25,40,23,27,27)
    poly('#ad6b37',19,36,20,25,26,17,44,13,64,16,74,26,71,39,62,23,43,20,26,24)
    for(let i=0;i<8;i++){
      const x=24+i*6,y=15+round(Math.abs(i-3)*1.6)
      oval(x,y,5,5,'#8a522e');oval(x,y-2,4,3,'#c8954e');box(x-2,y-4,4,1,gold)
    }
    line(26,60,30,65,bronze);line(57,60,61,66,bronze)
    poly('#70372f',24,64,34,61,41,61,47,61,58,63,63,60,60,67,52,68,41,65,31,68,21,65,19,60)
    line(24,64,34,62,'#d59a50',2);line(46,62,55,65,'#d59a50',2)
    eyes(31,57,47,.9,'#674329','#70372f');glasses(48,'#493149',gold)
    lips(43,70,.9,'#a6493b')
    line(77,61,83,72,ink,3);line(83,72,78,93,ink,3)
    line(78,62,84,72,slate);line(84,72,79,93,slate)
    oval(78,91,6,5,ink);oval(78,90,5,4,periwinkle);oval(78,90,3,2,slate)
    line(74,89,77,87,ice)
  }
  return true
}
