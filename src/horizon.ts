// The menu illustration is assembled once, at 1:1 console resolution.
// Extra paint on the two sides allows whole-pixel parallax without stretching.
type Brush=CanvasRenderingContext2D
type Tint=string|CanvasGradient
type Point=[number,number]
type Plates={sky:HTMLCanvasElement,world:HTMLCanvasElement,range:HTMLCanvasElement,flat:HTMLCanvasElement,rim:HTMLCanvasElement,flare:Point[]}
let plates:Plates|undefined
const W=640,H=360,PAD=20,TAU=Math.PI*2
const {round:R,floor:F,sin:S,cos:C}=Math

function paintHorizon():Plates{
  let seed=81433
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const between=(a:number,b:number)=>a+(b-a)*rand()
  let c:Brush
  const layer=()=>{
    const sheet=document.createElement('canvas')
    sheet.width=W+PAD*2;sheet.height=H
    c=sheet.getContext('2d')!
    c.translate(PAD,0)
    c.imageSmoothingEnabled=false
    c.lineJoin='round'
    c.lineCap='round'
    return sheet
  }
  const rect=(x:number,y:number,w:number,h:number,t:Tint)=>{
    c.fillStyle=t
    c.fillRect(R(x),R(y),R(w),R(h))
  }
  const line=(x:number,y:number,u:number,v:number,t:Tint,size=.65)=>{
    c.strokeStyle=t;c.lineWidth=size;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  const poly=(path:Point[],t:Tint,ink?:string,width=.75)=>{
    c.beginPath()
    for(const [x,y] of path)c.lineTo(x,y)
    c.closePath()
    c.fillStyle=t;c.fill()
    if(ink){c.lineWidth=width;c.strokeStyle=ink;c.stroke()}
  }
  const oval=(x:number,y:number,w:number,h:number,t:Tint)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
    c.fillStyle=t;c.fill()
  }
  const grad=(y:number,h:number,stops:[number,string][])=>{
    const g=c.createLinearGradient(0,y,0,y+h)
    for(const [k,v] of stops)g.addColorStop(k,v)
    return g
  }
  const glow=(x:number,y:number,rx:number,ry:number,t:string)=>{
    c.save();c.translate(x,y);c.scale(rx,ry)
    const gl=c.createRadialGradient(0,0,0,0,0,1)
    gl.addColorStop(0,t);gl.addColorStop(1,t.slice(0,7)+'00')
    c.fillStyle=gl;c.fillRect(-1,-1,2,2);c.restore()
  }
  const grain=(x:number,y:number,w:number,h:number,count:number,shadow:string,light:string)=>{
    for(let i=0;i<count;i++)rect(x+w*rand(),y+h*rand(),1,1,rand()<.48?shadow:light)
  }
  // Narrow cobalt bands below the stars are deliberately hard-edged.
  const sky=layer()
  rect(-PAD,0,680,360,grad(0,248,[
    [0,'#000104'],[.11,'#040a16'],[.36,'#101d36'],[.59,'#1c3251'],
    [.611,'#193550'],[.613,'#044467'],[.652,'#064871'],[.661,'#006387'],
    [.726,'#00698b'],[.74,'#097b9c'],[.771,'#6196b6'],[.803,'#b1abc6'],
    [.836,'#efcbdc'],[.94,'#e1f4f4'],[1,'#93b7c8']
  ]))
  glow(442,206,270,47,'#ffaadc54')
  glow(314,164,203,75,'#006aa232')
  const flare:Point[]=[]
  for(let i=0;i<580;i++){
    const x=F(rand()*680)-PAD,y=F(10+rand()**1.65*139)
    const mag=rand()
    c!.globalAlpha=(.13+rand()*.65)*(1-.67*y/155)
    const col=['#9dadd5','#7392b7','#d4e4ee','#c1d9e3','#e8c2c8'][i%5]
    rect(x,y,1,1,col)
    if(mag>.965){
      glow(x,y,3.8,3.8,'#b5ebfe45')
      rect(x-1,y,3,1,'#b1cbf275')
      rect(x,y-1,1,3,'#b1cbf275')
      flare.push([x,y])
    }
  }
  c!.globalAlpha=1
  grain(-PAD,0,680,200,9400,'#04081e0d','#dfcbf008')
  // Smaller, blue secondary moon over the free edge of the title.
  c!.save()
  oval(319,71,13.8,13.8,grad(57,28,[[0,'#185075'],[.6,'#133a59'],[1,'#0e1e35']]))
  c!.clip()
  oval(308,93,22,20,'#0d1930c9')
  grain(303,56,31,31,167,'#111a3c18','#5083b919')
  c!.restore()

  const world=layer()
  c!.save()
  c!.translate(490,103)
  glow(0,-8,87,76,'#e687af22')
  // The ellipse is split at the two tangent points to occlude the back orbit.
  function orbit(front:boolean){
    c.save()
    c.rotate(.295)
    const arcs:[number,number,string,string][]=[
      [96,2.4,'#31457c','#3885ad'],[103,.8,'#524783','#a4dbeb'],
      [109,2.3,'#32376b','#70ccdf'],[115,.95,'#32386a','#89ddeb'],
      [119,.72,'#3c3972','#669fbd'],[124,1.3,'#333466','#62a8c6'],
      [129,1.3,'#272e66','#46a5c1'],[135,3.1,'#242957','#2d8ab1'],
      [142,.9,'#292755','#3d8daf'],[147,.65,'#252651','#2b6f9c']
    ]
    for(const [r,width,a,b] of arcs){
      const blend=c.createLinearGradient(-r,0,r,0)
      blend.addColorStop(0,a);blend.addColorStop(.58,b);blend.addColorStop(1,'#2586a8')
      c.beginPath()
      c.ellipse(0,0,r,r*.084,0,front?0:Math.PI,front?Math.PI:TAU)
      c.strokeStyle=blend;c.lineWidth=width;c.stroke()
    }
    c.restore()
  }
  orbit(false)
  c!.save()
  oval(0,0,55,55,grad(-55,110,[
    [0,'#ab747e'],[.14,'#975978'],[.29,'#90506a'],[.30,'#693760'],
    [.46,'#653764'],[.60,'#4e376a'],[.76,'#28436a'],[1,'#065377']
  ]))
  c!.clip()
  for(let i=0;i<34;i++){
    const y=between(-53,51)
    const path:Point[]=[]
    for(let j=0;j<=12;j++){
      const x=j*10-60
      path.push([x,y+S(.063*x+i)*1.3+C(.18*x)*.58])
    }
    path.push([61,y+between(2,8)],[-60,y+3])
    poly(path,i%2?'#49206212':'#d2849612')
  }
  glow(-41,-49,55,53,'#ffc39746')
  glow(13,42,63,54,'#073f68ab')
  grain(-56,-56,112,112,6600,'#25134617','#ecaff213')
  c!.restore()
  c!.beginPath();c!.arc(0,0,54.7,3.87,5.51);c!.strokeStyle='#d68b9473';c!.lineWidth=.8;c!.stroke()
  orbit(true)
  c!.restore()

  const range=layer()
  // Separate lithographic passes for the broken ice shelf: cool wash, facets,
  // parallel pen strokes on the shaded plane, then the thin white snow edge.
  function shelf(x:number,y:number,w:number,h:number,far=false){
    c.save()
    c.translate(x,y)
    c.scale(w/100,h/40)
    const ink=far?'#645472':'#3e3a58'
    const upper=far?'#9ba4b5':'#8189a2'
    const base=far?'#777e99':'#666984'
    const shade=far?'#6d6387':'#504966'
    const p:Point[]=[[0,0],[12,-5],[25,-9],[43,-17],[63,-27],[81,-34],[100,-40],[98,-36],
      [86,-29],[82,-25],[78,-16],[77,-12],[92,-17],[87,-12],[75,-5],[72,1],[57,4],[33,7],[15,5]]
    poly(p,base,ink,.9)
    c.clip()
    poly([[0,1],[28,-11],[65,-30],[105,-42],[74,-24],[54,-17],[36,-11],[22,-6]],upper)
    poly([[26,4],[66,-22],[100,-39],[83,-24],[70,-3],[50,3]],shade)
    poly([[62,-16],[91,-34],[78,-19],[73,-7],[77,-3],[67,-6]],ink)
    poly([[16,-3],[45,-13],[57,-11],[81,-22],[76,-13],[58,-6],[49,-4]],'#8c96a7')
    poly([[0,4],[35,-4],[53,-5],[86,-16],[73,-7],[48,2],[36,5]],'#626880')
    for(let j=0;j<90;j++){
      const u=between(-3,96),v=between(-37,7)
      const len=between(4,17)
      line(u,v,u+len,v-len*between(.34,.74),j%4?ink+'80':'#c3d6e172',j%3?.48:.73)
    }
    for(let j=0;j<8;j++){
      const a=between(12,75),b=between(-18,1)
      line(a,b,a+11,b-6,ink,.7);line(a+11,b-6,a+16,b-6,ink,.55)
    }
    line(77,-12,89,-17,'#b5c5ce',1.7)
    line(20,-8,63,-27,'#c7cfdf',1.4)
    line(63,-27,82,-34,'#c7cfdf',1.6)
    line(82,-34,100,-40,'#d7dae3',1.8)
    c.restore()
  }
  for(let x=-32;x<690;x+=47) shelf(x,208,between(43,83),between(10,21),true)
  rect(-20,207,680,72,grad(207,34,[[0,'#8a8caa'],[.75,'#a4ced6'],[1,'#b8d2dc']]))
  shelf(-58,210,113,24)
  shelf(40,209,71,19)
  shelf(76,214,129,40)
  shelf(154,212,105,24)
  shelf(225,213,101,17)
  shelf(278,214,121,36)
  shelf(373,215,100,18)
  shelf(430,213,96,23)
  shelf(514,214,88,21)
  shelf(596,217,96,29)
  // Wind-carved bridge, sky visible between the two supports.
  c!.beginPath()
  c!.moveTo(511,216);c!.bezierCurveTo(538,205,565,183,615,179)
  c!.lineTo(612,186);c!.lineTo(603,190);c!.lineTo(596,198)
  c!.lineTo(608,215);c!.lineTo(589,214);c!.lineTo(579,201)
  c!.bezierCurveTo(563,203,553,209,545,217)
  c!.closePath();c!.fillStyle='#565272';c!.fill()
  c!.strokeStyle='#433650';c!.lineWidth=1;c!.stroke()
  c!.save();c!.clip()
  poly([[529,210],[583,180],[626,179],[582,195]],'#8186a0')
  poly([[548,214],[574,196],[608,187],[569,215]],'#403d56')
  poly([[595,188],[591,201],[605,210],[610,203]],'#767892')
  for(let j=0;j<89;j++){
    const a=between(517,613),b=between(182,215)
    line(a,b,a+between(2,15),b-between(2,7),j%3?'#3f345083':'#c5c6e466',.67)
  }
  c!.restore()
  line(576,186,612,179,'#cecbe1',.9)
  rect(-20,198,680,37,grad(198,37,[[0,'#a9cfdb00'],[.32,'#9cc9d339'],[.61,'#b4d7e1b5'],[1,'#e0f6f7']]))
  for(let i=0;i<140;i++)rect(between(-20,660),between(214,231),between(4,72),1,i%3?'#f3fafe30':'#8893af30')

  const flat=layer()
  rect(-20,223,680,138,grad(223,137,[
    [0,'#def7fa00'],[.043,'#deeff5da'],[.085,'#c4e3e5'],
    [.15,'#acd1d3'],[.27,'#91bac6'],[.43,'#86b1c2'],
    [.65,'#82aebe'],[.78,'#79a8b7'],[.91,'#75aab3'],[1,'#699fa7']
  ]))
  glow(442,228,330,24,'#edffffb3')
  glow(540,327,244,60,'#a4d6ce48')
  glow(352,273,235,21,'#b3d3de65')
  poly([[-5,240],[156,239],[284,243],[148,246],[62,244]],'#b4d2e65a')
  poly([[33,278],[183,275],[295,273],[424,280],[337,282],[91,283]],'#81afbf80')
  poly([[335,295],[472,294],[644,297],[643,302],[487,300]],'#82b3c18f')
  poly([[0,326],[165,321],[303,316],[503,323],[639,319],[651,330],[298,328]],'#a7cfc526')
  function chunk(x:number,y:number,r:number,a:number){
    c.save();c.translate(x,y)
    const w=r*1.52
    c.scale(w/25,r/17)
    const block:Point[]=[[-24,0],[-18,-9],[-8,-16],[2,-17],[9,-14],[17,-6],[29,0],[24,4],[12,3],[-1,5],[-10,3]]
    poly(block,a>.5?'#5c647d':'#67718b','#3e3a58',.88)
    c.clip()
    poly([[-25,0],[-10,-19],[3,-17],[-7,-6],[3,-7],[-2,1],[-12,-1]],'#858ea2')
    poly([[-6,5],[2,-6],[2,-17],[10,-12],[21,3]],'#43405b')
    poly([[7,-11],[13,-4],[24,-1],[29,5],[14,2]],'#787f9b')
    line(-19,-8,-7,-16,'#c5d6e5',1.8)
    line(-7,-16,0,-17,'#e1e3e6',2.4)
    line(-2,3,7,-4,'#adb8c9',1.4)
    for(let i=0;i<27;i++){
      const u=between(-21,25),v=between(-16,4)
      line(u,v,u+between(1,9),v-between(1,6),'#392b4a81',between(.42,.91))
    }
    c.restore()
  }
  // Ground clutter kept off the walking silhouette in the right third.
  poly([[75,256],[204,255],[353,263],[397,259],[566,262],[672,265],
    [648,269],[561,266],[507,270],[445,268],[347,276],[273,270],[210,267]],'#485877a1')
  for(let i=0;i<49;i++)chunk(between(492,656),between(262,265),between(1.2,3.8),rand())
  for(let i=0;i<24;i++)chunk(between(230,432),between(260,268),between(2,7),rand())
  chunk(293,264,13,.4);chunk(338,265,24,.7);chunk(367,268,16,.21)
  chunk(389,267,9,.78);chunk(424,265,6,.45);chunk(504,261,8,.35)
  chunk(535,264,14,.77);chunk(553,266,7,.4);chunk(570,265,10,.12)
  for(let i=0;i<82;i++){
    const x=between(146,642),y=between(262,278)
    line(x,y,x+between(2,21),y+between(-1.5,1.3),'#59678263',between(.45,.81))
  }
  rect(-20,257,680,27,grad(257,27,[[0,'#b5dae000'],[.36,'#97c2d141'],[.66,'#a6c5d78c'],[1,'#a8cdde00']]))
  for(let i=0;i<270;i++){
    const x=between(-13,658),y=between(274,360)
    const len=between(1,12)
    line(x,y,x+len,y+between(-.76,.64),i%4?'#46617b59':'#aedce060',between(.4,.8))
  }
  for(const [x,y] of [[292,310],[519,300],[382,289],[586,283],[250,325],[360,337]]){
    for(let i=0;i<6;i++)rect(x+between(-6,13),y+between(-2,2),between(1,5),1,'#566e854b')
  }
  grain(-PAD,244,680,118,10200,'#47567a0e','#d1eddf10')

  const rim=layer()
  // Inked foreground shelf with a jagged snow line and adjacent scree.
  const ledge:Point[]=[[314,369],[338,359],[374,355],[389,350],[422,347],[439,343],[478,340],
    [495,336],[515,336],[558,328],[573,326],[589,326],[623,320],[654,313],[685,310],
    [680,333],[647,338],[636,336],[597,345],[561,346],[499,354],[477,353],[460,357],[432,361],[414,364]]
  poly(ledge,'#4e526c','#474761',1)
  c!.save();c!.clip()
  for(let i=0;i<610;i++){
    const x=between(302,661),y=between(308,364)
    const len=between(3,19)
    line(x,y,x+len,y-len*between(.28,.92),['#28264296','#27253eaa','#898da777','#787c9248'][i%4],between(.38,1.2))
  }
  c!.restore()
  for(let i=0;i<13;i++){
    const [x,y]=ledge[i],[x1,y1]=ledge[i+1]
    line(x,y-.8,x1,y1-.8,'#b8d7dc92',.9)
    line(x+6,y+.8,x1-1,y1+.8,'#6f7991b9',1.4)
    line(x-1,y+1,x+between(6,15),y-3,'#454660',.65)
  }
  for(let i=0;i<70;i++){
    const x=between(414,666),y=360-(x-410)*.121+between(4,21)
    line(x,y,x+between(1,8),y-between(0,3),'#31405eae',between(.5,1.3))
  }
  return {sky,world,range,flat,rim,flare}
}

/** Artwork only. Lettering, characters and contact shadows belong to the caller. */
export function horizon(c:CanvasRenderingContext2D,t:number,reduce:boolean):void{
  const art=plates??(plates=paintHorizon())
  const time=reduce?0:t
  const slide=S(time*.148)
  c.save()
  c.imageSmoothingEnabled=false
  c.globalAlpha=1
  c.drawImage(art.sky,-PAD,0)
  c.fillStyle='#ddf7ff'
  for(let j=0;j<art.flare.length;j++){
    const [x,y]=art.flare[j]
    c.globalAlpha=.35+.26*S(time*(.64+.04*(j%12))+j*6.67)
    c.fillRect(x,y,1,1)
  }
  c.globalAlpha=1
  c.drawImage(art.world,-PAD+R(slide*2),0)
  c.drawImage(art.range,-PAD-R(slide*3),0)
  c.drawImage(art.flat,-PAD-R(slide*5),0)
  c.drawImage(art.rim,-PAD-R(slide*8),0)
  c.restore()
}
