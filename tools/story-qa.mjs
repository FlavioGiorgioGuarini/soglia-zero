// Playwright, Node 24. Seek only the music, never the game's state or timers.
// Launch with node --experimental-strip-types tools/story-qa.mjs chromium URL OUT
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium,webkit} from 'playwright'
import {comic} from '../src/comic.ts'
import {solve} from './solve.mjs'

const [kind,url,out]=process.argv.slice(2)
const api={chromium,webkit}[kind]
if(!api||!out||!/^https?:/.test(url))throw Error('Expected chromium|webkit URL output-directory')
await mkdir(out,{recursive:true})
const started=Date.now()
const report={browser:kind,target:new URL(url).origin+new URL(url).pathname,
  timing:'AAC seeks to eight panels and final 1.4 seconds. Native playback between seeks.',
  chapters:[],activations:0,errors:[],status:'RUNNING'}
let browser,page,part,current
async function save(){
  report.seconds=(Date.now()-started)/1000
  await writeFile(join(out,'story.json'),JSON.stringify(report,null,2)+'\n')
}
const screen=name=>page.locator('#ui[data-screen="'+name+'"]').waitFor()
const click=name=>page.locator('#ui [data-act="'+name+'"]').first().click()
const phase=name=>page.waitForFunction(value=>window.probe.run().phase===value,name)
const shot=name=>page.screenshot({path:join(out,name+'.jpg'),timeout:4000})
// The miniature is a 160×80 game canvas, separate from the animated backdrop.
const frame=button=>button.locator('canvas').evaluate(canvas=>{
  const ctx=canvas.getContext('2d')
  const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data
  let value=0
  for(let i=0;i<rgba.length;i+=4)value=(value+rgba[i]*i+rgba[i+1]*(i+3))>>>0
  return value
})
const snap=()=>page.evaluate(()=>{
  const {audio,run,writes,ended}=window.probe,button=document.querySelector('#storyAction')
  return {screen:document.querySelector('#ui')?.dataset.screen,phase:run()?.phase,
    mark:button?.dataset.mark,page:button?.dataset.page,visible:!!button?.offsetWidth,
    pages:run()?.pages||0,entered:run()?.entered,points:run()?.points,writes,
    t:audio?.currentTime,duration:audio?.duration,paused:audio?.paused,ended,
    broadcast:!!document.querySelector('#broadcast'),error:audio?.error?.message}
})
async function seek(seconds){
  await page.evaluate(t=>{window.probe.audio.currentTime=t},seconds)
  await page.waitForFunction(t=>{
    const a=window.probe.audio
    return !a.seeking&&a.currentTime>=t+.08&&a.currentTime<t+4
  },seconds,{timeout:20000})
}
// Model the same section/beat tolerances independently from the game. Keep
// enough room after the input for the next beat and a duplicate-key probe.
function targets({duration,entered=0},{beats,sections,cues}){
  const first=Math.min(duration*.2,Math.max(0,entered)),span=(duration-first)/8
  const closest=(xs,t,range)=>xs.reduce((best,v)=>
    Math.abs(v-t)<Math.min(range,best===null?Infinity:Math.abs(best-t))?v:best,null)??t
  const cuts=Array.from({length:9},(_,i)=>i===0?first:i===8?duration:
    closest(beats,closest(sections,first+i*span,.21*span),Math.min(1,.035*span)))
  return cuts.slice(0,8).map((lo,i)=>{
    const hi=cuts[i+1],mid=(lo+hi)/2
    for(let d=0;d<span;d+=.25)for(const t of [mid-d,mid+d]){
      if(t<lo+1||t>hi-3)continue
      if(!cues.some(c=>t<c.end+.3&&t+2.7>c.start))return t
    }
    // A long voice sequence can cover a whole panel. Dismiss its foreground
    // using the actual UI instead of editing the cue table or stored state.
    return mid
  })
}
async function panel(n,i,t){
  const number=7+16*(n-1)+2*i,mask=(1<<i)-1,expected=mask|(1<<i)
  current={number,target:t,method:i%2?'click':'KeyX'}
  await seek(t)
  const button=page.locator('#storyAction[data-page="'+number+'"]')
  await page.waitForFunction(p=>document.querySelector('#broadcast')||
    document.querySelector('#storyAction')?.dataset.page===String(p),number,{timeout:4000})
  if(await page.locator('#broadcast').count()){await click('skip');current.dismissed=true}
  await button.waitFor({state:'visible',timeout:4500})
  await button.locator('canvas').waitFor({state:'visible',timeout:3000})
  const pixels=await frame(button)
  const before=await snap()
  assert.equal(before.phase,'concert')
  assert.equal(before.mark,'0')
  assert.equal(before.pages,mask)
  assert(!before.paused&&!before.ended&&!before.error)
  if(i%2)await page.locator('[data-act="story"]').first().click({timeout:3000})
  else await page.keyboard.press('KeyX')
  await page.waitForFunction(m=>window.probe.run().pages===m&&
    document.querySelector('#storyAction')?.dataset.mark==='1',expected,{timeout:3000})
  const after=await snap()
  assert.equal(after.page,String(number))
  assert.equal(after.phase,'concert')
  // An OR mask alone would not reveal a duplicate award. Watch actual
  // checkpoint writes for a second trigger through the following beat.
  await page.keyboard.press('KeyX')
  if(i===2&&[1,4,8,14].includes(n))await shot('page-'+number)
  await page.waitForFunction(t=>window.probe.audio.currentTime>=t+.75,after.t,{timeout:5000})
  const repeat=await snap()
  assert.notEqual(await frame(button),pixels,'Story canvas remained static')
  assert.equal(repeat.pages,expected)
  assert.equal(repeat.mark,'1')
  assert.equal(repeat.writes,after.writes,'Repeated X wrote another checkpoint')
  assert.equal(repeat.points,after.points,'Repeated X changed saved points')
  Object.assign(current,{pressed:before.t,activated:after.t,pages:after.pages,repeatIgnored:true,canvasChanged:true})
  part.panels.push(current);report.activations++;current=undefined
}
try{
  browser=await api.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
  report.version=browser.version()
  page=await browser.newPage({viewport:{width:1280,height:720},locale:'it-IT',reducedMotion:'no-preference'})
  page.setDefaultTimeout(16000)
  page.on('pageerror',err=>report.errors.push(err.message))
  page.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])})
  await page.addInitScript(()=>{
    const key='soglia.orbit.3'
    const probe=window.probe={audio:null,ended:null,writes:0,run(){
      const db=JSON.parse(localStorage.getItem(key)||'null')
      return db?.runs[db.last-1]
    }}
    const store=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      store.call(this,k,v)
      if(k===key&&this===localStorage)probe.writes++
    }
    const create=AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource=function(a){
      probe.audio=a;probe.ended=null
      a.addEventListener('ended',()=>{if(probe.audio===a)probe.ended=a.currentTime})
      return create.call(this,a)
    }
  })
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  await screen('menu');await click('new')
  for(let n=1;n<=14;n++){
    const id=String(n).padStart(2,'0'),{title,song,foe}=comic[n-1]
    const score=JSON.parse(await readFile(new URL('../release/stems/'+id+'.json',import.meta.url),'utf8'))
    part={n,song,status:'RUNNING',panels:[]};report.chapters.push(part)
    await screen('intro')
    assert.equal(await page.locator('.bubble h2').innerText(),title)
    await click('enter');await screen('play');await click('auto')
    await screen('dialog');await click('solve');await solve(page,n)
    if(foe){
      await screen('alarm');await click('fight')
      await page.keyboard.down('KeyZ')
      try{await phase('concert')}finally{await page.keyboard.up('KeyZ')}
    }else await phase('concert')
    await page.waitForFunction(id=>{
      const a=window.probe.audio
      return a?.currentSrc.endsWith('/album/'+id+'.m4a')&&a.currentTime>.2&&Number.isFinite(a.duration)
    },id)
    const start=await snap()
    assert(Math.abs(start.duration-score.duration)<.15)
    part.duration=start.duration;part.entered=start.entered
    for(const [i,t] of targets(start,score).entries())await panel(n,i,t)
    assert.equal((await snap()).pages,255)
    await seek(start.duration-1.4)
    assert.equal((await snap()).phase,'concert')
    await phase('clear')
    const finish=await snap()
    assert(Math.abs(finish.ended-start.duration)<.15)
    assert.equal(finish.pages,255)
    await page.keyboard.press('KeyE');await screen('outro')
    assert.equal((await snap()).pages,255)
    await click('next');await screen(n===14?'ending':'intro')
    part.status='PASS';console.log(id,song,'8/8',report.activations+'/112','PASS')
    await save();part=undefined
  }
  assert.equal(report.activations,112)
  await page.locator('#type').filter({hasText:/14\s*\/\s*14/}).waitFor()
  await click('credits');await screen('credits')
  report.credits=true
  assert.deepEqual(report.errors,[])
  report.status='PASS'
}catch(e){
  report.status='FAIL';report.failure=String(e?.stack||e).slice(0,1300)
  if(part)part.status='FAIL'
  report.current=current
  if(page){
    report.last=await snap().catch(()=>null)
    await shot('failure').catch(()=>{})
  }
  console.error('FAIL',part?.n,current,report.failure,report.last)
  process.exitCode=1
}finally{
  await save()
  console.log(report.status,report.activations+'/112',report.seconds+'s')
  await browser?.close()
}
