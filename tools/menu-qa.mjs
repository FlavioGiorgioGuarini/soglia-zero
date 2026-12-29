import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const [kind,url,d,policy]=process.argv.slice(2)
await mkdir(d,{recursive:true})
const args=kind==='chromium'&&policy?['--autoplay-policy='+policy]:[]
const browser=await ({chromium,webkit})[kind].launch({headless:true,executablePath:process.env.BROWSER_PATH,args})
const page=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,reducedMotion:"no-preference"})
const report={url,kind,policy,errors:[],states:[]}
const click=id=>page.locator('[data-act="'+id+'"]').first().click()
const shot=id=>page.screenshot({path:d+'/'+id+'.png'})
const snap=async label=>report.states.push({label,...await page.evaluate(()=>window.probe.snapshot())})
page.setDefaultTimeout(13000)
page.on('pageerror',e=>report.errors.push(String(e)))
await page.addInitScript(()=>{
  const list=[]
  let meter
  const old=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(dst,...args){
    if(dst===this.context.destination&&this instanceof GainNode){
      meter=this.context.createAnalyser()
      old.call(this,meter)
    }
    return old.call(this,dst,...args)
  }
  const add=AudioContext.prototype.createMediaElementSource
  AudioContext.prototype.createMediaElementSource=function(a){list.push(a);return add.call(this,a)}
  window.probe={
    get bg(){return list.find(a=>a.src.includes('/menu/'))},
    get level(){return list.find(a=>a.src.includes('/album/'))},
    levelRms(){
      if(!meter)return 0
      const x=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(x)
      return Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
    },
    snapshot(){
      const media=a=>a&&({url:a.currentSrc,time:a.currentTime,duration:a.duration,loop:a.loop,paused:a.paused,error:a.error?.message})
      return {context:meter?.context.state,rms:this.levelRms(),total:list.length,bg:media(this.bg),level:media(this.level),button:document.querySelector('#menuMusic')?.innerText}
    }
  }
})
try{
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
  const button=page.locator('#menuMusic')
  const audible=()=>page.waitForFunction(()=>probe.bg?.currentTime>.18&&!probe.bg.paused&&probe.levelRms()>.0004)
  await button.waitFor()
  await page.waitForTimeout(780)
  await snap('open')
  if(await button.getAttribute('aria-pressed')!=='true')await button.tap()
  await audible()
  await snap('on')
  const on=report.states.at(-1)
  assert(on.bg.url.endsWith('/menu/fluttuo-orbito.m4a')&&on.bg.loop&&Math.abs(on.bg.duration-206.646)<.15)
  assert.equal(on.total,1)
  const bars=()=>page.locator('#menuMusic b').evaluateAll(nodes=>nodes.map(b=>b.style.height).join(','))
  const start=await bars()
  await page.waitForFunction(value=>[...document.querySelectorAll('#menuMusic b')].map(b=>b.style.height).join(',')!==value,start)
  report.bars=[start,await bars()]
  await shot('menu')
  await page.evaluate(()=>{probe.bg.currentTime=probe.bg.duration-.55})
  await page.waitForFunction(()=>probe.bg.currentTime<5&&!probe.bg.seeking&&probe.levelRms()>.0005)
  await snap('loop')
  await click('cast')
  await page.waitForFunction(()=>probe.levelRms()>.0004)
  await click('menu')
  await snap('from gallery')
  assert.equal(report.states.at(-1).total,1)
  await click('settings')
  await page.locator('[name=muted]').check()
  await page.waitForFunction(()=>probe.bg.paused&&probe.levelRms()<.0001)
  await snap('muted')
  await page.locator('[name=muted]').uncheck()
  await audible()
  await click('apply')
  await button.tap()
  await page.waitForFunction(()=>probe.bg.paused)
  await page.reload({waitUntil:'domcontentloaded'})
  await button.waitFor()
  assert.equal(await button.getAttribute('aria-pressed'),'false')
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage['soglia.orbit.3.settings']).menuMusic),false)
  await snap('preference after reload')
  await page.setViewportSize({width:390,height:844})
  await button.tap()
  await audible()
  await shot('mobile')
  await page.setViewportSize({width:1280,height:720})
  await click('new')
  await page.waitForFunction(()=>probe.bg.paused&&probe.levelRms()<.0001)
  await snap('intro')
  await click('enter')
  await page.waitForFunction(()=>probe.level?.currentTime>.32&&probe.levelRms()>.0005)
  await snap('chapter')
  const game=report.states.at(-1)
  assert(game.bg.paused&&!game.level.loop&&game.level.url.endsWith('/album/01.m4a'))
  assert(game.level.time<5)
  await click('pause')
  await click('settings')
  assert(await page.evaluate(()=>probe.bg.paused))
  await click('apply')
  await click('pause')
  await click('menu')
  await audible()
  await page.waitForFunction(()=>probe.bg.currentTime>1.1&&probe.levelRms()>.0004&&document.querySelector('#menuMusic').ariaPressed==='true')
  await snap('back')
  assert.equal(report.states.at(-1).total,2)
  await click('continue')
  await page.waitForFunction(()=>probe.bg.paused&&!probe.level?.paused&&probe.level?.currentTime>.85&&probe.levelRms()>.0004)
  await snap('checkpoint')
  for(let i=1;i<=2;i++){
    await click('pause')
    await click('menu')
    await audible()
    await page.waitForFunction(()=>probe.bg.currentTime>1.1&&probe.levelRms()>.0004)
    await click('continue')
    const index=report.states.at(-1).level.time
    await page.waitForFunction(t=>probe.bg.paused&&!probe.level?.paused&&probe.level?.currentTime>t+.45&&probe.levelRms()>.0004,index)
    await snap('resume '+i)
  }
  assert.deepEqual(report.errors,[])
  report.status='PASS'
  console.log(kind,report.status,report.states.map(s=>s.label+' '+(s.rms||0).toFixed(4)).join(' / '))
}catch(e){
  await snap('failure').catch(()=>{})
  report.status='FAIL';report.error=String(e.stack);process.exitCode=1;console.log(report.states.at(-1),report.errors,e.message);await shot('fail').catch(()=>{})
}finally{
  await writeFile(d+'/menu.json',JSON.stringify(report,null,2))
  await browser.close()
}
