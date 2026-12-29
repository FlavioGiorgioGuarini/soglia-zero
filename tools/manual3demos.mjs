// Keyboard-only regression for the 640×360 edition. Node 24, Playwright.
// Tab and Enter activate controls. No clicks, game-state inspection, save
// injection, debug hooks or assisted movement. Timings use Playwright's clock.
import assert from 'node:assert/strict'
import {mkdir, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {chromium,webkit} from 'playwright'
import {paths as originalPaths,verify as originalVerify} from './solve.mjs'

// The interlude slots into the fourth position on the fifteen-track edition.
// Accept either the original public puzzle fixtures or their updated table.
const paths=originalPaths.slice()
const verify=new Set([...originalVerify].map(n=>paths.length===14&&n>=4?n+1:n))
if(paths.length===14)paths.splice(3,0,[2,0,1])
assert.equal(paths.length,15,'Expected 15 puzzle fixtures')

const [kind,url,directory]=process.argv.slice(2)
const api={chromium,webkit}[kind]
const audioTiming=process.argv.includes('--check-audio-clock')
if(!api||!url||!directory||!/^(file|https?):/.test(url))
  throw Error('node tools/manual3demos.mjs <chromium|webkit> <url> <output folder>')
await mkdir(directory,{recursive:true})
const started=Date.now()
const summary={
  browser:kind,started:new Date(started).toISOString(),
  target:url.startsWith('file:')?'offline':new URL(url).origin+new URL(url).pathname,
  input:'Tab, Enter, D, W, S, Space, Z', clock:'Playwright runFor',
  status:'RUNNING',chapters:[],keys:{},errors:[],warnings:[]
}
let browser,page,part,step,gameMs=0
const save=async()=>{
  summary.seconds=(Date.now()-started)/1000
  summary.elapsedClockMs=gameMs
  await writeFile(join(directory,'summary.json'),JSON.stringify(summary,null,2)+'\n')
}
const run=async ms=>{
  const delta=Math.max(0,Math.round(ms))
  if(delta)await page.clock.runFor(delta)
  gameMs+=delta
}
const screen=async expected=>{
  step='check '+expected
  assert.equal(await page.locator('#ui').getAttribute('data-screen'),expected)
}
const photo=async tag=>page.screenshot({path:join(directory,tag+'.jpg'),type:'jpeg',quality:85,timeout:5000})
const remember=key=>{
  if(!['Tab','Enter','KeyD','KeyW','KeyS','Space','KeyZ'].includes(key))throw Error('Disallowed key '+key)
  summary.keys[key]=(summary.keys[key]||0)+1
}
const press=async key=>{remember(key);await page.keyboard.press(key)}
const down=async key=>{remember(key);await page.keyboard.down(key)}
const up=key=>page.keyboard.up(key)
const activate=async selector=>{
  step='activate '+selector
  const target=page.locator(selector)
  assert(await target.isVisible(),'Control missing: '+selector)
  for(let i=0;i<36;i++){
    if(await page.locator(selector+':focus').count()){
      await press('Enter')
      return
    }
    await press('Tab')
  }
  throw Error('Tab did not reach '+selector)
}
const action=name=>{
  if(name==='auto')throw Error('Auto movement is excluded')
  return activate('#ui [data-act="'+name+'"]')
}
const objective=async()=>page.locator('#objective').innerText({timeout:1800})

// Input sheet for the current placement of platforms and flying pickups.
// No coordinates are obtained from the game at runtime.
async function traverse(n,tag){
  const flight=[1,4,8,9,13,14].includes(n)
  const pxPerSecond=242, flySpeed=274
  const crossing=x=>(x-64)*1000/pxPerSecond
  let elapsed=0,altitude=210
  const until=async stop=>{
    const goal=Math.round(stop)
    assert(goal>=elapsed,'Conflicting input timing')
    await run(goal-elapsed)
    elapsed=goal
  }
  await down('KeyD')
  try{
    for(let i=0;i<4;i++){
      const target=i===3?1330:310+i*373+Math.round(Math.sin(n*2+i)*54)
      step='move '+(i+1)
      if(flight){
        const y=i===3?214:Math.max(108,151+Math.round(Math.sin(n+i*2)*76))
        const vertical=y>altitude?'KeyS':'KeyW'
        await down(vertical)
        try{await until(elapsed+Math.abs(y-altitude)*1000/flySpeed)}finally{await up(vertical)}
        altitude=y
      }else if(i<3){
        await until(crossing(target-94))
        await press('Space')
      }
      await until(crossing(target))
      if(i===3)break
      const goal=await objective()
      const hearts=await page.locator('#vitals').innerText()
      part.pickups.push({objective:goal,hearts,ms:elapsed})
      if(i<2)assert(goal.includes((i+1)+'/3'),goal)
      else assert.match(goal,/Raggiungi/i)
      if(i===1)await photo(tag+'-play')
    }
  }finally{await up('KeyD')}
  await screen('dialog')
}

try{
  browser=await api.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
  summary.version=browser.version()
  const context=await browser.newContext({viewport:{width:1280,height:720},locale:'it-IT'})
  if(url.startsWith('file:')) await context.setOffline(true)
  page=await context.newPage()
  page.setDefaultTimeout(4500)
  page.on('pageerror',e=>summary.errors.push('JS '+e.message))
  page.on('console',m=>{
    if(m.type()==='error')summary.errors.push(m.text().slice(0,220))
    if(m.type()==='warning')summary.warnings.push(m.text().slice(0,220))
  })
  page.on('response',r=>{if(r.status()>=400)summary.errors.push('HTTP '+r.status()+' '+r.url().slice(0,190))})
  const base=Date.now()
  await page.clock.install({time:new Date(base)})
  await page.clock.pauseAt(new Date(base+1000))
  await page.goto(url,{waitUntil:'load',timeout:20000})
  await run(260)
  await screen('menu')
  await action('new')
  for(let n=1;n<=15;n++){
    const tag=String(n).padStart(2,'0')
    await screen('intro')
    const title=await page.locator('#ui .bubble h2').innerText()
    assert.match(await page.locator('.filmhead').innerText(),new RegExp('CAP.\\s*'+tag))
    part={n,title,status:'RUNNING',pickups:[],boss:false}
    summary.chapters.push(part)
    await action('enter')
    await screen('play')
    if(audioTiming){
      // A real media element runs on wall time even while animation time is paused.
      await new Promise(done=>setTimeout(done,1350))
      await run(80)
      part.audioStart=await page.locator('#vitals').innerText()
      part.audioClockAdvanced=/♫\s*(?!0:00)\d+:\d+/.test(part.audioStart)
      console.log('Audio HUD',n,part.audioStart.trim())
    }
    await traverse(n,tag)
    part.audioHud=part.pickups.map(p=>p.hearts.split('♫')[1]?.trim()||null)
    await action('solve')
    await screen('puzzle')
    if(n===4)await photo(tag+'-interlude')
    for(const choice of paths[n-1])await activate('.pzl [data-pick="'+choice+'"]')
    if(verify.has(n))await activate('.pzl [data-do="verify"]')
    part.puzzle='PASS'
    if([5,8,10,12].includes(n)){
      await screen('alarm')
      await action('fight')
      await screen('play')
      await down('KeyZ')
      try{
        await run(880)
        await photo(tag+'-boss')
        await run(2370)
      }finally{await up('KeyZ')}
      part.boss=true
    }
    await screen('play')
    assert.match(await objective(),/varco/i)
    await down('KeyD')
    try{await run(1080)}finally{await up('KeyD')}
    await screen('outro')
    await run(3500)
    part.end=await page.locator('#ui #type').innerText()
    assert(part.end.length>20)
    await photo(tag+'-outro')
    await action('next')
    await screen(n===15?'ending':'intro')
    part.status='PASS'
    console.log(tag,title,'PASS',part.boss?'boss':'',part.pickups.map(p=>p.hearts.trim()).join(' '))
    part=undefined
    await save()
  }
  await run(4100)
  summary.ending=await page.locator('#type').innerText()
  assert.match(summary.ending,/15\s*\/\s*15/)
  await photo('16-ending')
  await action('credits')
  await screen('credits')
  await photo('17-credits')
  if(audioTiming){
    const stalled=summary.chapters.filter(p=>!p.audioClockAdvanced).map(p=>p.n)
    if(stalled.length)summary.errors.push('Audio HUD did not advance: '+stalled.join(', '))
  }
  summary.status=summary.errors.length?'FAIL':'PASS'
  if(summary.errors.length)process.exitCode=1
}catch(e){
  if(part)part.status='FAIL'
  summary.status='FAIL'
  summary.step=step
  summary.failure=String(e?.stack||e).slice(0,1500)
  if(page){
    summary.visible=await page.locator('#ui').innerText({timeout:1400}).catch(()=>null)
    await photo('failure').catch(()=>{})
  }
  console.error('FAIL',part?.n,step,summary.failure,summary.visible?.slice(0,300))
  process.exitCode=1
}finally{
  await save()
  console.log(summary.status,summary.chapters.filter(p=>p.status==='PASS').length+'/15',summary.seconds+'s',summary.errors.slice(0,3))
  await browser?.close()
}
