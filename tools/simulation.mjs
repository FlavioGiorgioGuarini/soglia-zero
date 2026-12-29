import {registerHooks} from 'node:module'
registerHooks({resolve(src,context,next){return next(/^\.\/\w+$/.test(src)?src+'.ts':src,context)}})
const {Stage,fresh}=await import('../src/stage.ts')
const dt=1/60
function run(n,save=fresh(),idle=false){
  let queue=[],hist=[],result=false,hits=0,minHp=5,won=0
  let g=new Stage({}, {fx(){}},event=>{queue.push(event);hist.push(event)})
  g.load(n,save)
  if(g.run.phase!=='boss')g.use()
  for(let i=0;i<60*30;i++){
    if(g.run.phase==='boss'&&!idle)g.keys.add('fire')
    const hp=g.hp
    g.tick(dt)
    minHp=Math.min(g.hp,minHp)
    if(g.hp<hp)hits++
    for(const ev of queue){
      if(ev==='talk'){
        g.run.phase=g.data.foe?'boss':'clear'
        g.reset()
        if(g.run.phase==='clear')g.use()
      }
      if(ev==='win'){
        won++;g.run.phase='clear';g.reset();g.use()
      }
      if(ev==='retry'&&idle)return {retry:g.hp===5&&g.run.phase==='boss'&&g.run.mask===7,seconds:i/60}
      if(ev==='exit')result=true
    }
    queue=[]
    if(result)return {ok:g.run.mask===7,seconds:(i/60).toFixed(2),hits,minHp,won,hist:hist.join(' ')}
  }
  return {ok:false,x:g.x,y:g.y,target:g.goal,mask:g.run.mask,hist:hist.join(' '),phase:g.run.phase,auto:g.auto}
}
let pass=0,cc=0,retries=0
for(let n=1;n<=15;n++){
 const a=run(n);console.log(n,JSON.stringify(a));pass+=Number(!!a.ok)
 if(a.won){let r=run(n,{mask:7,phase:'boss'},true);console.log('idle',n,r);retries+=Number(!!r.retry)}
 for(let mask of [1,3,7]){let r=run(n,{mask,phase:'roam'});if(r.ok)cc++;else console.log('resume',n,mask,r)}
}
console.log({pass,cc,retries})
let extras=0,allClear=0
for(let n=1;n<=15;n++){
  for(const mask of [2,4,5,6]){let r=run(n,{mask,phase:'roam'});if(r.ok)extras++;else console.log('extra fail',n,mask,r)}
  let r=run(n,{mask:7,phase:'clear'});if(r.ok)allClear++;else console.log('clear fail',n,r)
}
console.log({extras,allClear})
for(const n of [5,8,10,12]) {
  const events=[]
  const stage=new Stage({}, {fx(){}},e=>events.push(e))
  stage.load(n,{phase:'boss',mask:7})
  while(stage.time<4)stage.tick(dt)
  const hp=stage.hp
  stage.keys.add('fire')
  while(stage.time<10&&!events.includes('win'))stage.tick(dt)
  console.log('delayed fire',n,hp,stage.hp,events)
}
let keys=0
for(let n=1;n<=15;n++){
 const evs=[]
 const g=new Stage({}, {fx(){}},e=>evs.push(e))
 g.load(n,fresh())
 let reached=false
 for(let f=0;f<1200&&!reached;f++){
   const to=g.goal
   g.keys.clear()
   if(g.run.phase==='boss')g.keys.add('fire')
   else{
     if(to.x-g.x>6)g.keys.add('right')
     else if(g.x-to.x>6)g.keys.add('left')
     if(g.air){
       if(to.y-g.y>3)g.keys.add('down')
       if(g.y-to.y>3)g.keys.add('up')
     }else if(g.run.mask!==7&&Math.abs(to.x-g.x)<103&&to.y+5<g.y)g.keys.add('up')
   }
   g.tick(dt)
   for(const e of evs.splice(0)){
     if(e==='talk'){g.run.phase=g.data.foe?'boss':'clear';g.reset()}
     if(e==='win'){g.run.phase='clear';g.reset()}
     if(e==='exit')reached=true
   }
 }
 if(!reached)console.log('keys failed',n,g.x,g.y,g.run,g.goal);else keys++
}
console.log({keys})
if(pass!==15||cc!==45||extras!==60||allClear!==15||retries!==4||keys!==15)process.exitCode=1
