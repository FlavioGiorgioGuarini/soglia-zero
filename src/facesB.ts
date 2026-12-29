import type {Kit} from './facekit'

// Each silhouette is drawn on the same 96-pixel grid as the animated features.
export function facesB(id:string,k:Kit):boolean{
  const {box,oval,line,poly,ink,act,wind,human,eyes,lips}=k
  const snow='#fff6df',amber='#ffbd48',maroon='#68233c'
  const blue='#425196',night='#23254f',white='#e1ecfd',lemon='#ffdc70'
  const d=Math.round(act.jaw*.45),w=wind
  function star(x:number,y:number,r:number,color:string){
    box(x-r,y,r*2+1,1,color);box(x,y-r,1,2*r+1,color)
    if(r>2)box(x-1,y-1,3,3,color)
    box(x,y,1,1,'#ffffff')
  }
  function shoulders(base:string,lit:string,shadow:string){
    poly(ink,0,96,0,91,9,83,27,77,32,63,64,62,70,76,88,83,95,89,95,96)
    poly(base,2,96,2,92,11,85,29,79,35,67,61,65,68,78,87,85,94,90,94,96)
    poly(shadow,27,79,61,73,71,81,62,96,29,96)
    poly(lit,2,95,11,86,26,80,11,90,10,95)
    line(70,80,87,86,lit,2);line(89,88,92,91,lit)
  }
  if(id==='idea'){
    const plum='#5e305f',shadow='#913e7f',base='#c965a3',light='#ef93c7',glow='#ffd4ef'
    shoulders(shadow,light,plum)
    poly(base,33,73,62,66,61,84,47,94,31,81)
    poly(light,22,82,42,95,36,95,20,85)
    line(55,95,73,80,light,2)
    // The edges of Idea dissolve into the same flecks as the sisters on Kria-Taur.
    poly(plum,18,37,11,30,10,17,17,23,26,22,39,9,54,10,65,4,70,8,66,15,84,10,91,4,
      89,19,80,26,93,22,90,34,76,45,63,60,31,52)
    poly(base,16,30,12,22,19,25,29,22,41,11,55,12,65,6,66,11,61,18,84,13,89,9,86,18,
      72,28,90,25,84,34,72,41,60,56,31,49)
    oval(46,45,28,29,plum)
    poly(plum,18,41,20,61,27,74,40,83+d,49,82+d,65,72,72,55,69,33)
    oval(46,44,26,26,base)
    poly(base,20,42,22,60,29,73,41,81+d,48,80+d,63,70,70,54,67,35)
    poly(shadow,60,28,67,30,72,42,66,56,65,64,60,72,44,80,51,74,57,65,57,57,64,51)
    poly(light,20,39,22,33,31,27,48,25,30,34,23,49,25,61,21,56)
    poly(light,31,55,38,51,34,58,27,59)
    line(37,54,35,59,plum);line(35,59,41,60,shadow)
    poly(light,19,33,16,29,26,29,43,16,60,15,53,19,45,18,33,27)
    poly(light,42,29,55,21,76,18,88,10+w,84,18+w,75,22,58,23)
    poly(glow,29,24,46,16,60,14,66,8+w,60,16,46,18)
    poly(shadow,54,29,66,25,82,24,72,27,64,27)
    line(59,34,84,30+w,light,2);line(70,36,81,33+w,glow)
    for(let i=0;i<18;i++){
      const x=70+(7*i)%24,y=29+(11*i)%46+w*(i%3)
      const a=i%4===0?2:1
      box(x,y,a,a,i%3===0?glow:base)
    }
    for(const [x,y] of [[11,38],[10,56],[17,70],[61,58],[71,79],[31,28],[53,25]]){
      box(x,y,1,1,glow)
    }
    star(43,29,4+w,glow);star(81,14+w,2,glow);star(20,83,2-w,light)
    eyes(30,53,46,.97,'#f8e3fc','#843169')
    lips(41,67,.83,'#8e315f')
    return true
  }
  if(id==='frog'||id==='magmarana'){
    const red='#d7352a',scarlet='#ff5730',shade='#8b1d30',orange='#ff8426'
    shoulders(red,orange,shade)
    poly(amber,28,81,43,86,64,79,56,95,34,95)
    line(33,88,56,88,orange,2);line(36,93,52,93,shade)
    for(const s of [-1,1]){
      line(46+s*30,84,46+s*26,89,amber,2)
      line(46+s*26,89,46+s*33,94,orange,2)
    }
    // A single hanging flame, with a bright core following the top of the head.
    poly(maroon,34,32,29,20,36,23,39,17,37+3*w,4,52+w,12,56,18,61+2*w,10,62,21,55,32)
    poly(scarlet,36,32,32,23,37,26,42,18,40+3*w,8,50+w,14,54,23,60+2*w,15,59,21,53,32)
    poly(amber,40,31,41,24,46+2*w,20,45+2*w,14,51,20,53,30)
    poly(snow,44,31,47+w,22,51,31)
    box(30+w,12-w,3,3,orange);box(56-w,6+w,2,2,lemon)
    oval(46,56,42,29+d,ink);oval(45,55,40,28+d,shade)
    oval(44,55,38,25,red)
    oval(42,65+d,32,16,shade);oval(40,67+d,27,13,scarlet)
    for(const x of [22,68]){
      oval(x,42,17,20,ink);oval(x,42,16,18,shade)
      oval(x-2,41,13,16,orange);oval(x-1,42,13,15,red)
      oval(x-1,43,12,14,ink);oval(x-2,41,9,11,'#3b1b38')
      box(x-8,34,4,3,snow);box(x-5,32,3,2,snow);box(x+6,49,2,2,'#bb7593')
      line(x+8,45,x+7,49,'#94648c');line(x-8,48,x-5,51,'#8e577c')
      line(x-7,26,x-2,24,lemon,2)
    }
    poly(scarlet,29,54,37,35,43,31,52,34,57,56,54,61,28,60)
    poly(orange,37,41,41,31,47,28,50,33,44,34,43,39)
    oval(41,58,25,10,scarlet);oval(41,58,22,7,'#f54d2e')
    for(const x of [34,48]){oval(x,55,2,2,shade);box(x-1,54,3,2,ink)}
    for(const [x,y,r] of [[13,61,3],[18,57,2],[68,59,2],[73,62,3],[77,57,2],[18,75,2],[66,72,3]]){
      oval(x,y,r,r-1,shade);line(x-r,y+1,x,y+r,orange)
    }
    line(12,65,27,69,ink,2);line(53,69,71,65,ink,2)
    line(58,68,69,65,lemon);line(21,70,26,71,orange)
    eyes(21,67,43,1.08,'#35192d','#652035')
    lips(41,67,1.19,'#9b202f')
    return true
  }
  if(id==='tadpole'){
    const coral='#ef7044',sh='#9e3644',light='#ffc48e',water='#63c6c5'
    for(const [x,y,r] of [[10,23,3],[20,12,2],[75,68,3],[85,56,2],[75,83,1]]){
      oval(x,y+w,r,r,water);box(x-1,y-1+w,2,1,white)
    }
    // Taper the wave in the tail so it stays attached when the water moves.
    poly(ink,44,45,61,34,69,21+3*w,82,14+4*w,94,15+4*w,83,21+4*w,76,30+2*w,71,47,52,68)
    poly(sh,47,45,63,35,70,23+3*w,82,16+4*w,89,16+4*w,81,21+4*w,74,31+2*w,69,46,53,66)
    poly(coral,48,49,68,33,74,23+3*w,83,17+4*w,76,25+3*w,72,39,58,57)
    line(59,42,71,29+2*w,amber,2);line(72,28+2*w,78,22+3*w,light)
    oval(38,59,33,25+d,ink)
    oval(38,59,31,23+d,sh);oval(35,57,28,21,coral)
    oval(34,68+d,23,13,light);oval(30,69+d,17,10,'#ffe2ac')
    for(const x of [21,47]){
      oval(x,44,11,13,ink);oval(x-1,42,8,10,'#6e3444')
      box(x-5,35,4,2,snow)
    }
    for(let i=0;i<4;i++)box(53+i*3,62-i*3,2,2,sh)
    line(10,58,17,55,light,2);line(50,66,55,64,'#d94f38')
    eyes(21,47,45,.88,'#30152c','#8d3139')
    lips(31,66,.77,'#ba4c3f')
    box(6,84,23,1,water);box(21,88,36,1,white);box(53,84,17,1,water)
    return true
  }
  if(id==='darktar'||id==='smalltar'){
    const small=id==='smalltar',mid='#2c2956',shine='#594f8d',edge='#879bc4'
    const x=small?45:42,y=small?54:51,rx=small?22:27,ry=small?25:31
    const coal='#19142f'
    shoulders(coal,shine,ink)
    for(const j of [9,20,64,75]){
      line(j,94,j+8,83,mid,4);line(j,93,j+7,85,shine)
    }
    if(small){
      line(17,81,40,95,ink,7);line(17,81,40,95,'#a45244',4)
      line(17,80,38,93,'#ed9163')
      box(23,84,6,6,amber);box(24,85,4,4,maroon)
    }
    oval(x+5,y+1,rx+9,ry+8,ink);oval(x+6,y-2,rx+6,ry+4,mid)
    // Ink gathers in the hood, then runs out into tapering hooks.
    const strands=[
      [27,30,24,21,18,18,14,18,12,21,15,23],
      [37,24,34,15,25,12,23,8,27,6,29,8],
      [50,21,55,13,51,7,47,5,45,7,47,9],
      [58,27,67,16,73,15,77,18,76,21,72,22],
      [66,36,79,31,85,32,89,29,89,25,85,24],
      [69,46,76,46,84,41,90,42,91,46,87,47],
      [68,57,79,53,85,59,90,59,92,55,89,54],
      [68,68,76,71,82,69,87,71,88,75,85,77]
    ]
    for(const row of strands){
      for(let j=0;j<10;j+=2){
        const x1=row[j]+(small?-3:0)+(j>4?w:0),y1=row[j+1]+(small?7:0)
        const x2=row[j+2]+(small?-3:0)+(j>2?w:0),y2=row[j+3]+(small?7:0)
        line(x1,y1,x2,y2,ink,[11,7,5,3,2][j/2])
        if(j<6)line(x1-1,y1-1,x2-1,y2-1,mid,[5,3,1][j/2])
        if(j===2)line(x1,y1-2,x2,y2-2,shine)
      }
    }
    line(76,38,77,55,mid,2);line(73,61,72,68,edge)
    oval(x,y+d,rx+2,ry+2,ink);oval(x,y+d,rx,ry,'#9da0c0')
    oval(x-2,y-2+d,rx-2,ry-2,'#dad9e0');oval(x-4,y-4+d,rx-5,ry-5,'#fff2e0')
    for(let i=0;i<19;i++){
      const a=i*Math.PI*2/19-.3,co=Math.cos(a),si=Math.sin(a)
      const l=i%3===0?6:3
      line(Math.round(x+co*(rx+1)),Math.round(y+d+si*(ry+1)),
        Math.round(x+co*(rx-l)+si),Math.round(y+d+si*(ry-l)),mid)
    }
    const ey=y-4,first=x-12,second=x+7
    if(act.mood==='grief'||act.mood==='dread'){
      for(const ex of [first,second]){
        line(ex,ey+2,ex+3,ey+10,ink,2)
        line(ex+3,ey+10,ex+2,ey+15+w,mid);oval(ex+2,ey+16+w,1,2,mid)
      }
    }
    eyes(first,second,ey,small?.67:.78,coal,mid)
    const my=y+13
    if(act.smile<=1&&act.jaw<3){
      const a=small?7:9
      line(x-6-a,my+5,x-1-a,my+1,ink,2);line(x-3+a,my+1,x+2+a,my+5,ink,2)
    }
    lips(x-2,my,small?.78:.93,'#30243f')
    return true
  }
  if(id==='captain'||id==='soldier'){
    const officer=id==='captain',brass='#ca803e',ochre='#a44b32',coat='#dfad55'
    const red='#cd2639',cherry='#fa4939',shade='#841e39'
    if(officer){
      // Wide ochre disc behind the peaked cap, unlike the president's eraser.
      oval(49,33,45,32,ink);oval(49,33,43,30,ochre)
      oval(46,29,39,26,brass);oval(45,34,32,22,'#bb5d39')
      line(10,25,18,14,amber);line(18,14,30,8,amber);line(75,12,84,20,coat)
    }else{
      // A sharpened pencil stands behind the right shoulder like a lance.
      poly(ink,72,93,76,23,87,3,95,24,90,95)
      poly(brass,74,92,78,24,93,24,88,95)
      poly(amber,78,24,85,24,80,94,74,94)
      poly('#ffe5a7',78,24,86,8,93,25,88,22,84,26,81,22)
      poly(ink,83,13,87,3,89,13)
      line(80,26,76,93,lemon,2);line(90,25,86,92,ochre,2)
    }
    shoulders(coat,lemon,ochre)
    poly(ink,8,76,11,67,26,61,68,64,80,78,64,85,66,95,24,95,26,85)
    poly(brass,9,75,13,68,26,63,67,66,78,77,64,84,63,95,26,95,27,84)
    poly(coat,12,74,17,68,26,65,41,95,28,95,29,83)
    poly(coat,73,71,77,77,61,84,62,95,45,95,67,68)
    line(11,74,25,67,lemon);line(61,82,75,77,lemon)
    poly(ink,29,74,65,74,50,96,39,96)
    poly(snow,31,76,62,76,48,95,41,95)
    poly(maroon,38,81,51,81,48,88,50,96,39,96,41,88)
    if(officer){
      box(74,82,13,4,maroon);box(75,83,11,2,red)
      for(let j=0;j<5;j++)box(76+j*2,86,1,6,maroon)
    }
    oval(45,49,26,34+d,ink)
    oval(45,49,24,32+d,officer?shade:'#a18e93')
    oval(41,49,20,30+d,officer?red:'#f8eabf')
    poly(officer?cherry:snow,22,47,24,35,41,34,34,56,31,71,25,63)
    poly(officer?maroon:'#9a7181',58,48,65,38,66,55,61,67,56,74,60,61)
    // Thin ink channels trail down the porcelain and red masks.
    for(const x of [31,54]){
      line(x,52,x+1,60,ink);line(x+1,60,x-1,74,ink)
      line(x+1,55,x+2,61,officer?'#f68e7a':'#fffdf4')
    }
    if(officer){
      poly(ink,15,19,30,14,59,12,75,17,71,31,63,35,18,38)
      poly('#3b2338',17,21,30,16,58,14,73,18,70,26,18,31)
      line(20,29,70,25,lemon,2);line(21,27,70,23,brass)
      poly(ink,19,31,70,27,59,34,33,37,8,36)
      line(13,35,37,33,'#56405b');line(39,33,55,31,'#695675')
      oval(41,18,8,8,ink);oval(41,18,7,7,red)
      line(37,13,45,23,lemon,2);line(45,13,37,23,amber,2)
      box(40,17,3,3,snow)
    }else{
      poly(ink,10,42,16,30,19,20,25,15,36,12,55,12,66,15,72,24,75,35,80,43,68,42,65,36,20,37)
      poly(shade,13,40,18,30,21,21,26,17,38,14,54,14,65,17,70,24,73,37,77,41,68,40,64,34,20,35)
      poly(red,18,33,23,20,27,17,38,14,54,15,63,18,66,33)
      poly(cherry,20,32,24,22,31,18,47,16,37,21,36,32)
      line(25,23,31,19,'#ffb483',2);line(32,18,40,17,amber)
      line(17,34,65,33,maroon,2);line(20,35,64,34,cherry)
      box(65,28,5,4,maroon);box(66,28,2,2,amber)
    }
    if(officer){
      for(const x of [31,54]){
        oval(x,47,8,9,shade);oval(x,47,7,8,white)
      }
    }
    eyes(31,54,47,.9,officer?'#7295b9':ink,officer?maroon:ink)
    lips(42,67,.68,officer?'#842138':'#955b51')
    return true
  }
  if(id==='pater'||id==='yanuhk'){
    const elder=id==='pater',skin=elder?'#a1a0af':'#86b4dd'
    const shadow=elder?'#706287':'#54699c',deep=elder?'#493354':'#373968'
    const rim=elder?'#ede2c6':'#bde3ed'
    shoulders(blue,lemon,night)
    poly(amber,2,92,18,82,31,81,45,91,60,80,72,80,88,86,92,94,62,90,53,96,36,96,19,88)
    line(9,89,22,83,lemon,2);line(67,82,83,85,lemon,2)
    poly(night,27,68,62,69,67,86,46,95,25,82)
    poly(shadow,31,65,61,67,61,82,46,92,30,81)
    poly(skin,32,71,43,81,53,83,46,89,33,80)
    human({skin,light:rim,shadow,deep,wide:elder?-3:-1,chin:elder?1:-2,nose:elder?3:2})
    if(elder){
      // The tall, bent mitre is cropped so the drooping brows remain legible.
      poly(ink,16,45,23,19,24,6,23,0,66,0,73,20,75,45,65,34,32,31)
      poly(night,19,39,25,18,26,0,64,0,70,18,73,39,65,32,32,29)
      poly('#39376b',24,31,30,8,31,0,52,0,56,29,34,27)
      poly(blue,29,25,34,0,39,0,35,26)
      line(60,0,66,29,'#5d6397',2);line(25,30,39,27,ink)
      line(27,30,38,28,amber);line(38,28,62,31,amber)
      poly('#b4b1bf',22,59,27,64,36,65,44,69,57,65,68,57,66,75,63,79,
        60,88+d,54,86+d,49,93+d,46,89+d,38,95,33,89,29,90,27,83,23,79)
      poly('#f2e8d1',25,66,35,70,49,72,61,65,63,75,57,84+d,55,78,49,89+d,
        46,84,39,92,34,86,31,87,30,78,27,81)
      for(const [x,y,t] of [[27,69,77],[33,73,83],[40,78,88],[47,78,85],[53,76,82],[57,70,79]]){
        line(x,y,x-2,t,shadow);line(x+2,y+2,x+1,t,snow)
      }
      line(32,62,26,68,shadow);line(49,59,55,66,deep);line(55,66,57,70,shadow)
      line(30,34,43,35,shadow);line(45,35,58,36,shadow)
      line(24,52,29,55,deep);line(56,54,64,51,deep)
      line(56,56,62,54,shadow);line(29,55,32,55,rim)
      line(67,49,63,57,shadow);line(62,59,60,63,shadow)
      line(38,40,40,44,deep);line(45,40,43,44,deep)
      eyes(31,54,47,.89,'#d68428','#eee1c6')
      if(act.mood==='grief'||act.mood==='tender'){
        line(56,51,57,59,'#80cadd',2);line(57,59,55,68,white)
        oval(55,69+w,1,2,'#9bd8f3');box(55,68+w,1,1,snow)
      }
      lips(42,68,.85,'#994249')
    }else{
      poly(ink,17,41,15,19,26,12,42,9,52,10,62,6,77,13,78,29,74,43,62,36,29,32)
      poly(night,19,38,17,20,27,14,43,11,53,12,63,8,75,14,76,28,73,40,63,34,29,30)
      poly(blue,19,32,19,20,29,15,42,12,55,14,67,22,62,32,33,29)
      poly('#575e97',21,22,31,16,42,14,55,16,35,17)
      poly('#393d77',53,14,63,10,74,15,73,31,68,22)
      line(40,13,51,18,night);line(51,18,58,28,night)
      line(19,33,36,31,'#7679ab');line(37,31,63,35,'#7679ab')
      line(64,35,73,39,blue,2)
      line(20,56,26,60,rim);line(60,58,65,55,'#99cbdf')
      line(55,73,60,67,shadow);line(38,75,44,76,rim)
      eyes(31,55,46,1.08,'#e5a331',night)
      lips(42,66,.86,'#984751')
    }
    return true
  }
  if(id==='blond'){
    const root='#733742',deep='#a55734',copper='#d2812e',gold='#efac39',lit='#ffdd67'
    // The asymmetric corona from the chapter portrait is built out of
    // crescent-shaped locks. Their tips move, the hairline stays anchored.
    const locks=[
      [18,63,8],[13,50,8],[12,37,8],[20,25,11],[32,18,11],[47,13,12],[61,15,12],
      [74,21,11],[83,31,9],[84,44,10],[80,57,11],[75,68,9],[66,76,8],[25,71,8]
    ]
    for(let i=0;i<locks.length;i++){
      const [x,y,r]=locks[i],u=x+(i%3-1)*wind
      oval(u,y,r+1,r+1,ink);oval(u,y,r,r,root);oval(u,y-1,r-1,r-2,deep)
    }
    oval(48,42,38,34,copper)
    for(let i=0;i<locks.length;i++){
      const [x,y,r]=locks[i],u=x+(i%3-1)*w,s=x<45?-1:1
      const v=y-1
      oval(u,v,r-1,r-2,copper)
      oval(u-s*2,v-2,r-3,r-4,y>47?gold:lit)
      oval(u-s*2,v,r-4,r-4,y>47?copper:gold)
      line(u+s*2,v+3,u+s*(r-5),v,deep,2)
      box(u+s*2-1,v-2,3,2,lit)
    }
    shoulders('#f8ebc9',snow,'#a86655')
    poly(deep,21,82,30,78,62,70,75,81,60,95,34,95)
    poly('#c77559',28,78,29,60,63,54,67,81,53,95,42,95)
    poly('#eb9c6a',58,74,63,65,66,80,54,94,47,94)
    line(24,78,37,95,gold,4);line(72,79,59,95,gold,5)
    line(73,80,61,95,amber,2)
    human({skin:'#e9996d',light:'#ffc388',shadow:'#b96550',deep:'#823c41',wide:-1,chin:-2})
    // Curls spill forward over the temples and end in two small hooks.
    poly(deep,11,45,11,25,29,13,46,9,67,13,81,31,76,52,68,57,64,41,57,29,50,26,
      42,31,36,26,29,31,21,48,18,62)
    poly(gold,10,37,15,25,30,14,47,10,62,14,79,27,83,42,73,54,68,46,65,36,55,26,
      46,22,44,27,37,24,27,29,19,45,16,56)
    poly(lit,11,35,18,23,31,18,43,14,60,17,68,22,56,19,38,21,25,25)
    for(const [x,y,s] of [[37,21,1],[48,20,-1],[22,29,-1],[62,21,1],[71,31,1],[73,45,-1]]){
      line(x,y,x+4*s,y+6,deep,3);line(x+4*s,y+6,x+2*s,y+10,deep,2)
      line(x+2*s,y+10,x,y+9,deep)
      line(x+2,y,x+4*s+2,y+5,lit,2);box(x+2*s,y+7,2,2,amber)
    }
    for(const [x,y,s] of [[11,38,-1],[15,26,-1],[34,13,-1],[62,12,1],[78,26,1],[83,41,1],[80,55,1],[74,65,1],[17,56,-1]]){
      line(x,y,x+4*s,y-1,copper,3)
      line(x+4*s,y-1,x+6*s+w,y+2,deep,2)
      line(x+6*s+w,y+2,x+4*s+w,y+5,deep)
      line(x,y-1,x+3*s,y-2,lit)
    }
    poly(copper,68,45,73,39,71,59,63,70,58,65,65,62)
    line(68,47,67,57,gold,2);line(65,59,64,63,amber)
    line(25,57,29,60,'#a6534c');line(54,58,62,54,'#a6534c')
    line(33,62,29,69,root);line(53,61,58,68,root)
    // The narrow pointed beard sits forward of the broad golden collar.
    poly(root,30,66,35,71,44,74,53,70,56,65,58,76,56,83+d,49,89+d,
      45,88+d,42,91+d,36,86+d,32,85+d,29,76)
    poly(copper,31,69,42,77,55,68,56,76,52,83+d,43,89+d,38,85+d,33,83+d)
    poly(gold,33,73,43,78,53,73,51,82+d,44,87+d,39,84+d,36,84+d)
    for(const [x,y] of [[34,76],[39,79],[44,78],[49,77],[53,73]]){
      line(x,y+d,x-1,y+4+d,lit);box(x+1,y+4+d,1,2,deep)
    }
    line(30,66,38,62,deep,4);line(38,62,44,63,deep,3);line(44,63,49,62,deep,3)
    line(49,62,56,67,deep,3);line(31,65,37,62,lit,2);line(44,62,53,64,lit,2)
    if(w===1)star(80,24,3,snow)
    if(w===-1)star(15,35,2,snow)
    eyes(31,55,46,.98,'#703440',lit)
    lips(43,68,.93,'#a74e42')
    return true
  }
  if(id==='ozmoroth'){
    const clay='#c4785e',tan='#de9269',sh='#9e4c43',deep='#6e3033',beard='#843530'
    const copper='#b34c30',glow='#e4793c'
    shoulders('#80add0','#cbebf2','#46527b')
    poly(ink,5,96,10,85,24,72,65,66,83,83,93,96)
    poly('#8db6ce',10,95,12,86,24,74,65,69,81,84,89,95)
    poly(sh,22,75,59,62,73,78,66,96,28,96)
    line(21,75,14,92,white,3);line(74,76,85,93,white,3)
    human({skin:clay,light:tan,shadow:sh,deep,wide:4,chin:4,nose:3})
    // Exposed forehead, brushed copper hair and the scarred bridge of the nose.
    poly(ink,14,43,12,23,17,13,32,7,48,10,63,5,76,11,81,22,80,43,75,47,69,28,
      55,22,40,25,27,21,21,27,18,46)
    poly(beard,15,34,14,21,19,14,32,9,49,12,63,7,75,13,79,24,77,42,73,37,68,25,
      55,20,40,23,26,19,19,24)
    for(let i=0;i<12;i++){
      const x=17+i*5,y=17+Math.round(Math.sin(i*1.35)*2)
      line(x,y+4,x+4,y-4,copper,4)
      line(x+4,y-4,x+7,y-5,glow,2);line(x,y+4,x+1,y,deep)
    }
    for(let i=0;i<5;i++){
      line(71,23+i*3,77,20+i*3,copper,2)
      line(73,23+i*3,78,21+i*3,glow)
    }
    line(23,29,31,26,deep);line(31,26,42,31,sh);line(42,31,54,28,sh)
    line(25,32,34,31,sh);line(48,34,62,30,sh);line(49,35,60,33,tan)
    line(37,34,42,44,deep);line(49,34,45,43,sh)
    line(22,52,27,55,deep);line(60,55,68,51,deep)
    line(32,57,26,64,deep,2);line(54,58,63,65,deep,2)
    line(36,59,41,61,deep,2);line(45,60,48,58,deep,2)
    for(const [x,y] of [[26,36],[33,35],[35,28],[48,29],[59,36],[63,28],
      [19,51],[24,56],[28,59],[35,55],[54,55],[58,57],[65,54],[71,51],[68,59]]){
      box(x,y,2,1,deep);box(x-1,y+2,1,1,sh)
    }
    poly(ink,16,49,21,55,25,66,30,68,37,64,49,63,56,67,62,66,72,56,78,46,
      78,66,74,79,64,87,56,91+d,39,92+d,24,87,16,73,14,64)
    poly(beard,17,55,23,68,29,71,36,66,48,65,56,69,63,68,75,55,77,64,71,78,
      61,86,51,89+d,38,90+d,24,84,18,74)
    poly(copper,20,66,24,72,36,75,53,76,68,68,72,65,69,76,62,83,54,84+d,33,84+d,24,80)
    for(let i=0;i<17;i++){
      const x=20+i*3,y=68+Math.round(11*Math.sin(i*Math.PI/16))+i%3+d
      line(x,y,x-1,y+5,beard,2);line(x+1,y+2,x+1,y+5,glow)
    }
    poly(sh,27,70,34,64,52,64,60,70,51,77+d,34,76+d)
    line(27,66,37,62,beard,4);line(37,62,44,64,beard,3)
    line(44,64,50,62,beard,3);line(50,62,60,67,beard,4)
    line(29,65,36,62,glow);line(50,62,56,65,glow)
    eyes(30,56,46,1,'#663b39','#642331')
    lips(43,69,1.12,'#8e443e')
    return true
  }
  return false
}
