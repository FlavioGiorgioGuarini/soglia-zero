import {chromium} from 'playwright'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {solve} from '../tools/solve.mjs'
import {lyrics} from '../src/lyrics.ts'
import assert from 'node:assert/strict'
const [kind,url,d]=process.argv.slice(2)
assert.equal(kind,'chromium')
await mkdir(d,{recursive:true})
const b=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true})
const page=await b.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference',hasTouch:true})
const results={url,errors:[],runs:[],status:'RUNNING'}
page.on('pageerror',err=>results.errors.push(err.message))
await page.addInitScript(()=>{
 const orig=AudioContext.prototype.createMediaElementSource
 AudioContext.prototype.createMediaElementSource=function(a){window.media=a;return orig.call(this,a)}
 const print=CanvasRenderingContext2D.prototype.fillText,draw=CanvasRenderingContext2D.prototype.drawImage
 window.notes=[]
 CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
   if(this.canvas.id==='world'&&src.width===116&&src.height===108){
     const idx=window.media.currentTime
     const pixels=src.getContext('2d').getImageData(52,68,31,20).data
     let value=0;for(let i=0;i<pixels.length;i+=4)value=(value+pixels[i]*i+pixels[i+1])>>>0
     window.notes.push({idx,value,words:[],red:''})
     if(window.notes.length>180)window.notes.shift()
   }
   return draw.call(this,src,...args)
 }
 CanvasRenderingContext2D.prototype.fillText=function(w,...args){
   if(this.canvas.id==='world'&&this.font.includes('italic')&&this.font.includes('17px')&&window.notes.length){
     const row=window.notes.at(-1)
     row.words.push(w)
     if(this.fillStyle==='#bc3121')row.red=w
   }
   return print.call(this,w,...args)
 }
})
const click=a=>page.locator('[data-act="'+a+'"]').first().click()
const shot=id=>page.screenshot({path:d+'/'+id+'.jpg',quality:94})
const jump=async t=>{
 await page.evaluate(t=>{window.notes=[];window.media.currentTime=t},t)
 await page.waitForFunction(t=>!media.seeking&&media.currentTime>t+.1&&notes.length>2,t)
}

try{
 await page.goto(url);await page.locator('#panorama').waitFor()
 const steps=[3,1,2,4,5,6,7,8,9,10,11,12,13,14]
 for(const n of steps){
   const id=String(n).padStart(2,'0'),timeline=JSON.parse(await readFile('release/stems/'+id+'.json','utf8'))
   await click('levels');await click('level'+n);await click('enter')
   await page.waitForFunction(()=>window.media?.currentTime>.17&&!media.paused&&document.querySelector('#vitals').innerText.includes('BPM'))
   const list=lyrics[n]||[]
   const ok=t=>!timeline.cues.some(v=>t<v.end+.2&&t+2>v.start)
   const part=t=>timeline.beats.filter(x=>x<=t).length-1
   const candidates=list.filter(([t,to,text])=>to-t>1&&text.split(' ').length>=2&&ok(t))
   const lead=candidates.find(([t])=>part(t)%32<18)??candidates[0]
   const resp=candidates.find(([t])=>part(t)%32>=24&&part(t)%32<30)
   if(n===3){
     await click('auto');await click('solve');await solve(page,n)
     await page.locator('#storyAction').waitFor({timeout:4000})
   }
   const t=lead?.[0]??52
   await jump(t+.02)
   await shot('main-'+id)
   await page.waitForTimeout(880)
   const log=await page.evaluate(()=>window.notes)
   for(const frame of log){
     const cue=list.find(([a,b])=>a<=frame.idx&&b>frame.idx)
     if(!cue||Math.abs(cue[1]-frame.idx)<.05||Math.abs(cue[0]-frame.idx)<.05)continue
     assert.equal(frame.words.join(' '),cue[2])
     const wi=cue[3].filter(t=>t<=frame.idx).length-1
     if(cue[3].every(t=>Math.abs(t-frame.idx)>.05))assert.equal(frame.red,frame.words[wi])
   }
   const seen=log.filter(r=>r.idx>t&&r.idx<t+1)
   const faces=new Set(seen.map(r=>r.value)).size
   const colored=seen.filter(r=>r.red&&r.words.join(' ')===lead?.[2])
   const words=new Set(colored.map(r=>r.red)).size
   assert(faces>1,id+' lips unchanged');assert(words>0,id+' missing words')
   const t2=resp?.[0]??timeline.beats.find((a,j)=>j>20&&j%32===25&&ok(a))
   await jump(t2+.02);await shot('reply-'+id)
   if(n===3){
     const time=list.find(([a,b])=>a<211.7&&b>211.7)??lead
     for(const [w,h] of [[1920,999],[844,390],[390,844],[1280,720]]){
       await page.setViewportSize({width:w,height:h})
       await jump(time?.[0]??211.5)
       await shot(w+'x'+h)
     }
   }
   results.runs.push({n,faces,words,lead:t,reply:t2})
   console.log(id,faces,'mouths',words,'highlighted')
   await click('pause');await click('menu')
   await writeFile(d+'/results.json',JSON.stringify(results,null,2))
 }
 assert.deepEqual(results.errors,[])
 results.status='PASS'
}catch(e){results.status='FAIL';results.failure=String(e.stack);await shot('fail').catch(()=>{});console.error(e);process.exitCode=1}
finally{await writeFile(d+'/results.json',JSON.stringify(results,null,2));await b.close()}
