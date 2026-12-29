// The menu uses the cover's own 1692 x 929 coordinate system.
// The joints are registered on the shoulders, hips and knees of the illustration.
const {sin,cos,round,floor,max,min,abs,PI}=Math
const TAU=2*PI
const leftArm='M772 476L759 495L746 567L748 623L756 631L751 652L770 664L783 657L784 632L775 619L779 575L794 520Z'
const rightArm='M895 474L904 485L920 585L924 636L915 641L914 661L903 677L890 668L894 643L888 604L874 522Z'
const body='M813 454L848 454L901 474L898 495L878 530L879 596L885 623L869 638L831 657L783 637L792 580L789 526L770 474Z'
const head='M775 416L790 393L810 382L857 380L877 389L898 411L892 453L849 465L845 476L826 477L810 461L788 464Z'
const nearLeg='M830 636L877 607L886 620L866 753L829 764L825 684Z'
const farLeg='M783 613L828 642L832 667L822 747L786 739Z'
const nearBoot='M835 745L864 745L871 762L855 872L871 901L869 915L813 916L817 852L819 776Z'
const farBoot='M785 721L818 722L826 741L820 789L821 859L815 875L794 876L784 858L792 805L778 757Z'
const paths=[leftArm,rightArm,body,head,nearLeg,farLeg,nearBoot,farBoot].map(p=>new Path2D(p))
type Ctx=CanvasRenderingContext2D
const mod=(a:number,b:number)=>(a%b+b)%b
function ground(c:Ctx,img:HTMLImageElement,height:number){
  // Continue the ice field in tall windows with ledges, diagonal scree and snow.
  if(height<=927)return
  const gap=height-927
  c.fillStyle='#78b3c2';c.fillRect(0,926,1692,gap+4)
  for(let i=0;i<gap;i+=17)c.drawImage(img,10,746+(i%53),627,17,0,927+i,1692,18)
  for(let j=0;j<3;j++){
    const ink=['#526b87','#243856','#101d38'][j]
    c.fillStyle=ink
    for(let x=0;x<1692;x+=9){
      const offset=80*sin(x*.006+j)+24*sin(x*.025)+8*cos(x*.23)
      const y=round(928+gap*(.29+j*.27)+offset-(x-830)*.13)
      c.fillRect(x,max(928,y),10,height-min(height,max(928,y))+2)
    }
  }
  const shade=c.createLinearGradient(0,917,0,height)
  shade.addColorStop(0,'#1b385200');shade.addColorStop(1,'#031026dd')
  c.fillStyle=shade;c.fillRect(0,917,1692,height-916)
}
function walk(c:Ctx,img:HTMLImageElement,t:number){
  const turn=round(t*16)/16*TAU*.625
  const sway=round(3*sin(turn)),bob=round(-5*abs(sin(turn)))
  // Replace only the occluded strips behind the moving limbs.
  function patch(index:number,x:number,y:number,w:number,h:number,from:number){
    c.save()
    c.strokeStyle='#6694a7'
    if(index>=4){c.lineWidth=4;c.stroke(paths[index])}
    c.clip(paths[index]);c.drawImage(img,from,y,w,h,x,y,w,h);c.restore()
  }
  patch(0,743,470,55,201,931);patch(1,870,470,57,211,938)
  patch(3,772,377,130,100,488)
  for(const i of [4,5,6,7])patch(i,770,613,124,305,650)
  function part(id:number,x:number,y:number,offsetX:number,offsetY:number,angle=0){
    c.save();c.translate(x+offsetX,y+offsetY);c.rotate(angle);c.translate(-x,-y)
    c.clip(paths[id]);c.drawImage(img,0,0);c.restore()
  }
  const leg=(near:boolean)=>{
    const phase=turn+(near?0:PI),step=cos(phase),lift=max(0,sin(phase))
    const dx=round((near?1:-1)*4*step)
    const knee=round((near?-10:11)+step*10-lift*9)
    const foot=round((near?-18:18)+step*18-lift*13)
    // Underlap the knee pads so that the flexible suit stays closed.
    c.fillStyle='#24203a'
    c.fillRect((near?837:795)+dx,709+knee,23,63)
    part(near?4:5,near?855:806,632,dx,knee*.56,(near?-.029:.035)*step)
    part(near?6:7,near?847:802,756,dx,foot,(near?-.065:.075)*sin(phase))
  }
  c.fillStyle='#263857';c.fillRect(788,597,86,39)
  if(cos(turn)>0){leg(false);leg(true)}else{leg(true);leg(false)}
  part(0,776,485,sway,6*cos(turn)+bob,.074*sin(turn))
  part(1,895,485,sway,-6*cos(turn)+bob,.074*sin(turn))
  part(2,832,560,sway,bob)
  part(3,834,450,sway+round(2*sin(turn-.6)),bob+round(2*sin(2*turn)),.013*sin(turn))
  if(t%4.3<.13){
    c.fillStyle='#aa6650';c.fillRect(821+sway,428+bob,10,5);c.fillRect(840+sway,428+bob,9,5)
  }
  for(let i=0;i<2;i++){
    const phase=mod(turn/TAU+i*.5,1)
    if(phase>.45)continue
    for(let j=0;j<17;j++){
      c.globalAlpha=(.45-phase)*1.6
      c.fillStyle=j%3?'#d1f6fc':'#548294'
      c.fillRect(round((i?803:841)+phase*(j-8)*18),round(901+phase*j*2-24*sin(phase*7+j*.06)),7+j%5,4)
    }
  }
  c.globalAlpha=1
}
let last=-1,previous:HTMLCanvasElement|undefined
export function titleFrame(view:HTMLCanvasElement,img:HTMLImageElement,seconds:number,reduce:boolean){
  if(!img.complete||!img.naturalWidth)return
  const frame=reduce?0:floor(seconds*24)
  const ratio=innerWidth/innerHeight
  const tall=ratio<.736
  const height=tall?max(1280,661/ratio):929
  const width=height*ratio
  const center=ratio<1.46&&!tall?max(1184-width/2,846-min(108,(1.46-ratio)*185)):846
  const left=center-width/2
  const scale=min(.60,1120/width,850/height)
  const w=round(width*scale),h=round(height*scale)
  if(view===previous&&last===frame&&view.width===w&&view.height===h)return
  previous=view;last=frame
  if(view.width!==w||view.height!==h){view.width=w;view.height=h}
  const c=view.getContext('2d',{alpha:false})!
  c.imageSmoothingEnabled=false
  const t=frame/24
  const drift=reduce?0:round(5*sin(t*.4))
  c.setTransform(w/width,0,0,h/height,(-left+drift)*w/width,0)
  c.fillStyle='#050920';c.fillRect(left-10,0,width+20,height+1)
  c.save();c.scale(-1,1)
  c.drawImage(img,0,0,513,929,0,0,513,929)
  c.drawImage(img,1179,0,513,929,-2205,0,513,929)
  c.restore()
  c.drawImage(img,0,0)
  ground(c,img,height)
  if(reduce)return
  function glow(x:number,y:number,r:number,color:string,power:number){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color);g.addColorStop(1,color+'00')
    c.globalAlpha=power;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.globalAlpha=1
  }
  function glint(x:number,y:number,size:number,color='#ecfdff'){
    c.fillStyle=color;c.fillRect(x-size,y-1.6,size*2,3.2);c.fillRect(x-1.6,y-size,3.2,size*2)
  }
  // Flares in the upper sky, passing meteors and particles on the planet's rings.
  for(let i=0;i<129;i++){
    const x=left+mod(i*173.33+sin(i*762)*55-t*(1+i%4)*2,width)
    const y=mod(i*419.07+cos(i*123)*51,439)
    if(x>535&&x<1133&&y<389)continue
    const a=sin(t*(1.9+i%3)+i*4.74)*.5+.5
    c.globalAlpha=a*.85
    glint(round(x),round(y),i%7===1?3+a*8:2.4,i%3?'#f0fcff':'#8bd7ff')
  }
  c.globalAlpha=1
  for(let j=0;j<3;j++){
    const p=mod(t+j*3.4,8.2)
    if(p>=1.55)continue
    const x=left+width*(j===1?.36:.99)-p*390,y=28+p*179
    for(let i=0;i<19;i++){
      c.globalAlpha=(1-i/19)*sin(p*2)*.9
      c.fillStyle='#ccf6ff';c.fillRect(round(x+i*7),round(y-i*3.2),9,i>9?2:4)
    }
    c.globalAlpha=1;glint(x,y,7)
  }
  for(let j=0;j<24;j++){
    const p=mod(j/24+t*.098,1)
    const x=985+406*p,y=344+113*p*p+18*p+j%3*8
    if(x<1132&&y<388)continue
    c.globalAlpha=.78*sin(PI*p)
    c.fillStyle='#8bf8ff';c.fillRect(round(x),round(y),10,4)
    if(j%8===1)glint(x,y,8)
  }
  c.globalAlpha=1
  const pulse=.5+.5*sin(t*2.7)
  glow(626,202,52+55*pulse,'#ff6635',.35+.48*pulse)
  glint(627,204,6+10*pulse,'#ffd7a5')
  glow(1110,286,141,'#ffad94',.05+.14*pulse)
  for(const [x,y,j] of [[655,586,0],[942,500,1],[1006,480,2]]){
    const a=max(0,sin(t*3-j*.9))
    glow(x,y,42,'#71fff7',.18+.65*a)
    c.fillStyle='#b8ffff';c.globalAlpha=.42*a;c.fillRect(x-11,y+8-round(a*19),21,5);c.globalAlpha=1
  }
  glow(598,645,35,'#ff3b22',.14+.85*max(0,sin(t*5)))
  for(let i=0;i<18;i++){
    const a=mod(i*.618+t*.25,1)
    c.globalAlpha=(1-a)*.3;c.fillStyle='#cdf6ff'
    c.fillRect(round(1105+99*a+sin(i*9+a*6)*22*a),round(493-a*79),7+32*a,4+12*a)
  }
  c.globalAlpha=1
  walk(c,img,t)
  // Two depths of windblown ice, in front of the actor.
  for(let j=0;j<107;j++){
    const d=j%4,y=570+mod(j*113.7+sin(j)*58,height-570)+sin(j+t*1.7)*6
    const x=left+mod(j*219.68-t*(32+d*40),width)
    c.globalAlpha=(.32+.25*sin(t*3.4+j))*(d+1)/4
    c.fillStyle=j%4?'#f1ffff':'#478aa6';c.fillRect(round(x),round(y),5+4*d,2+d)
  }
  c.globalAlpha=1
}
