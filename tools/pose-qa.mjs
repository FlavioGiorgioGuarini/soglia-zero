import {chromium} from 'playwright'
import {build} from 'vite'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const [,,kind,,d]=process.argv
await mkdir(d,{recursive:true})
const src=await build({configFile:false,publicDir:false,logLevel:'error',build:{
  write:false,minify:false,lib:{entry:'src/troupe.ts',name:'P',formats:['iife']},
  rolldownOptions:{plugins:[{name:'facial-audit',transform(code,id){
    if(id.endsWith('/src/troupe.ts'))return code+"\nexport {poseAt} from './acting';export {players} from './ensemble'"
  }}]}
}})
const js=(Array.isArray(src)?src[0]:src).output.find(x=>x.type==='chunk').code
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true})
const p=await b.newPage({viewport:{width:1296,height:1272}})
try{
await p.setContent('<style>body{margin:0;padding:24px;color:#ffe8a6;background:#090e22;font:700 14px monospace}h1{color:#8ce5ff;letter-spacing:2px;font:900 21px monospace;margin:0 0 15px}main{display:grid;grid-template-columns:repeat(6,1fr);gap:7px}article{display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:radial-gradient(#303455,#171d35);height:188px}canvas{image-rendering:pixelated;width:174px;height:148px}b{height:30px;display:grid;place-items:center;line-height:1.04;padding:0 6px}</style><h1>ORBIT ORBIT　✦　VOLTI DEL FUMETTO</h1><main></main>')
await p.addScriptTag({content:js})
const summary=await p.evaluate(()=>{
 const rows=[]
 for(const [index,[id,name]] of Object.entries(P.players).entries()){
   const canvas=document.createElement('canvas'),c=canvas.getContext('2d',{willReadFrequently:true})
   canvas.width=130;canvas.height=112
   c.imageSmoothingEnabled=false
   const frame=(m,shape=0,display=false)=>{
    c.clearRect(0,0,130,112)
    const jaw=[0,7,5,3,6,4,0,1,3,2,3,3][shape]
    const a=P.poseAt(.53,0,m,m,'speech',1,0,0,0,true,shape,jaw)
    // Keep head tilt, position, hair, lighting and mouth constant to isolate emotion.
    if(!display){a.angle=0;a.bob=0}
    if(!P.portrait(c,id,65,56,id==='capa'?118:103,a,true))throw Error(id+' missing')
    return new Uint32Array(c.getImageData(0,0,130,112).data.buffer)
   }
   function compare(frames){
    let min=Infinity,closest=[]
    for(let i=1;i<frames.length;i++)for(let j=0;j<i;j++){
     let delta=0
     for(let q=0;q<frames[i].length;q++)if(frames[i][q]!==frames[j][q])delta++
     if(delta<min){min=delta;closest=[j,i]}
    }
    return {min,closest}
   }
   const faces=compare(P.moods.map(m=>frame(m)))
   const mouth=compare(Array.from({length:12},(_,i)=>frame('focus',i)))
   rows.push({id,faces,mouth})
   const mood=['awe','defiant','dread','pride','smirk','joy','tender','melancholy','focus','laughter','curious','rage','doubt','relief'][index%14]
   frame(mood,[2,9,4,1,0][index%5],true)
   const card=document.createElement('article'),label=document.createElement('b')
   label.textContent=name;card.append(canvas,label);document.querySelector('main').appendChild(card)
 }
 return rows
})
await p.screenshot({path:d+'/cast.png'})
await writeFile(d+'/poses.json',JSON.stringify(summary,null,2))
for(const key of ['faces','mouth']){
 const lowest=summary.toSorted((a,b)=>a[key].min-b[key].min).slice(0,4)
 console.log(key,lowest.map(e=>[e.id,e[key].min,...e[key].closest]))
 assert(summary.every(row=>row[key].min>0),'Duplicate '+key)
}
console.log('PASS',summary.length,'portraits · 24 neutral-jaw poses and 12 different visemes each')
}finally{await b.close()}
