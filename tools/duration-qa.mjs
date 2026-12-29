// Node 24. Real browser, AAC decoder, controls and ended event. By default
// only the media playhead is advanced, never the game's state or timers.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium,webkit} from 'playwright'
import {comic} from '../src/comic.ts'
import {solve} from './solve.mjs'

const [kind,url,directory,...options]=process.argv.slice(2)
const api={chromium,webkit}[kind]
const realtime=options.includes('--realtime')
if(!api||!directory||!/^https?:/.test(url))
  throw Error('node tools/duration-qa.mjs <webkit|chromium> <url> <output folder> [--realtime]')
assert.equal(comic.length,14)
assert.equal(comic[3].song,'Darktar')
await mkdir(directory,{recursive:true})
const start=Date.now()
const report={
  browser:kind,target:new URL(url).origin+new URL(url).pathname,
  started:new Date(start).toISOString(),realtime,
  timing:realtime?'continuous playback':'media seeks to midpoint and final 1.8 s, native ended',
  status:'RUNNING',chapters:[],errors:[]
}
let browser,page,part
async function save(){
  report.seconds=(Date.now()-start)/1000
  await writeFile(join(directory,'duration.json'),JSON.stringify(report,null,2)+'\n')
}
const screen=name=>page.locator('#ui[data-screen="'+name+'"]').waitFor()
const click=name=>page.locator('#ui [data-act="'+name+'"]').first().click()
const phase=name=>page.waitForFunction(value=>window.probe.phase()===value,name)
const snapshot=()=>page.evaluate(()=>{
  const {audio,ended,phase}=window.probe
  return {screen:document.querySelector('#ui')?.dataset.screen,phase:phase(),
    objective:document.querySelector('#objective')?.innerText,hud:document.querySelector('#vitals')?.innerText,
    src:audio?.currentSrc,at:audio?.currentTime,duration:audio?.duration,
    paused:audio?.paused,loop:audio?.loop,error:audio?.error?.message,ended}
})
async function inConcert(){
  const s=await snapshot()
  assert.equal(s.screen,'play')
  assert.equal(s.phase,'concert')
  assert(s.objective&&s.hud,'Missing on-screen objective or music status')
  assert(!s.ended&&!s.error&&!s.paused&&s.at<s.duration,'Playback interrupted or ended early')
  return s
}
async function reach(seconds){
  if(!realtime)await page.evaluate(t=>{window.probe.audio.currentTime=t},seconds)
  await page.waitForFunction(t=>{
    const a=window.probe.audio
    return !a.seeking&&a.currentTime>t+.18
  },seconds,{timeout:realtime?360000:18000})
}
try{
  browser=await api.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
  report.version=browser.version()
  page=await browser.newPage({viewport:{width:1280,height:720},locale:'it-IT'})
  page.setDefaultTimeout(15000)
  page.on('pageerror',err=>report.errors.push(err.message))
  page.on('response',res=>{if(res.status()>=400)report.errors.push([res.status(),res.url()])})
  await page.addInitScript(()=>{
    const probe=window.probe={count:0,audio:null,ended:null,
      phase(){
        const db=JSON.parse(localStorage.getItem('soglia.orbit.3')||'null')
        return db?.runs[db.last-1]?.phase
      }}
    const create=AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource=function(audio){
      probe.count++
      probe.audio=audio
      probe.ended=null
      audio.addEventListener('ended',()=>{
        if(probe.audio===audio)probe.ended={at:audio.currentTime,duration:audio.duration}
      })
      return create.call(this,audio)
    }
  })
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  await screen('menu')
  await click('levels')
  await screen('levels')
  const menu=page.locator('.levels [data-act^="level"] small')
  assert.deepEqual(await menu.allTextContents(),comic.map(ch=>ch.song))
  await click('menu')
  await click('new')
  for(let n=1;n<=comic.length;n++){
    const {title,song,foe}=comic[n-1]
    const id=String(n).padStart(2,'0')
    const score=JSON.parse(await readFile(new URL('../release/stems/'+id+'.json',import.meta.url),'utf8'))
    assert.equal(score.track,n)
    part={n,title,song,foe,status:'RUNNING',expectedSeconds:score.duration}
    report.chapters.push(part)
    await screen('intro')
    assert.equal(await page.locator('.bubble h2').innerText(),title)
    assert(await page.evaluate(()=>!window.probe.audio||window.probe.audio.paused))
    await click('enter')
    await screen('play')
    await click('auto')
    await page.waitForFunction(i=>{
      const {audio,count}=window.probe
      return count===i&&Number.isFinite(audio.duration)&&audio.currentTime>.25
    },n)
    part.start=await snapshot()
    assert(new URL(part.start.src).pathname.endsWith('/album/'+id+'.m4a'))
    assert(!part.start.loop&&Math.abs(part.start.duration-score.duration)<.15,'Incorrect AAC duration or loop')
    await screen('dialog')
    await click('solve')
    await solve(page,n)
    if(foe){
      await screen('alarm')
      await click('fight')
      await page.keyboard.down('KeyZ')
      try{await phase('concert')}finally{await page.keyboard.up('KeyZ')}
    }else await phase('concert')
    part.before=await inConcert()
    await page.keyboard.press('KeyE')
    await page.waitForFunction(t=>window.probe.audio.currentTime>t+.9,part.before.at)
    part.afterE=await inConcert()
    assert(part.afterE.at-part.before.at<5,'E advanced the audio playhead')
    if(n===2){
      await page.keyboard.press('Escape')
      await screen('pause')
      assert.equal(await page.locator('[data-act="voice"]').count(),0)
      const paused=await snapshot()
      await page.waitForTimeout(300)
      assert(paused.paused&&Math.abs((await snapshot()).at-paused.at)<.05)
      await click('resume')
      await page.waitForFunction(t=>window.probe.audio.currentTime>t+.15,paused.at)
      part.resumed=true
    }
    await reach(part.start.duration*.5)
    part.midpoint=await inConcert()
    if(n===1||n===4||n===14)await page.screenshot({path:join(directory,id+'-concert.jpg')})
    await reach(part.start.duration-1.8)
    await page.keyboard.press('KeyE')
    part.beforeEnd=await inConcert()
    await page.waitForFunction(()=>window.probe.ended!==null)
    await page.waitForFunction(()=>['clear','done'].includes(window.probe.phase()))
    part.afterEnd=await snapshot()
    assert(Math.abs(part.afterEnd.ended.at-part.start.duration)<.15,'Ended before end of track')
    if(part.afterEnd.phase==='clear')await page.keyboard.press('KeyE')
    await screen('outro')
    assert.equal(await page.locator('.bubble h2').innerText(),song)
    await click('next')
    await screen(n===comic.length?'ending':'intro')
    part.status='PASS'
    console.log(id,song,part.start.duration.toFixed(3),'s',part.afterEnd.phase,'PASS')
    await save()
    part=undefined
  }
  await page.locator('#type').filter({hasText:/14\s*\/\s*14/}).waitFor()
  report.ending=await page.locator('#type').innerText()
  await click('credits')
  await screen('credits')
  report.credits=true
  assert.deepEqual(report.errors,[])
  report.status='PASS'
}catch(error){
  report.status='FAIL'
  if(part)part.status='FAIL'
  report.failure=String(error?.stack||error).slice(0,1600)
  if(page){
    report.last=await snapshot().catch(()=>null)
    await page.screenshot({path:join(directory,'failure.jpg'),timeout:3500}).catch(()=>{})
  }
  console.error('FAIL',part?.n,report.failure,report.last)
  process.exitCode=1
}finally{
  await save()
  console.log(report.status,report.chapters.filter(p=>p.status==='PASS').length+'/14',report.seconds+'s')
  await browser?.close()
}
