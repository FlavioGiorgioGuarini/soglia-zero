import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const [kind,url,d]=process.argv.slice(2)
await mkdir(d,{recursive:true})
const b=await ({chromium,webkit})[kind].launch({headless:true,executablePath:process.env.BROWSER_PATH})
const p=await b.newPage({viewport:{width:1280,height:720}})
const report={kind,url,steps:[],errors:[]}
p.on('pageerror',e=>report.errors.push(e.message))
p.setDefaultTimeout(7500)
const click=a=>p.locator('[data-act="'+a+'"]').first().click()
const shot=id=>p.screenshot({path:d+'/'+id+'.png'})
const check=async (name,on)=>{
  await p.waitForFunction(on=>!!(document.fullscreenElement||document.webkitFullscreenElement)===on&&document.querySelector('[data-act="full"]')?.getAttribute('aria-label')===(on?'Esci da schermo intero':'Schermo intero'),on)
  report.steps.push(name)
}
try{
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
  await p.locator('#panorama').waitFor()
  report.support=await p.evaluate(()=>document.fullscreenEnabled??document.webkitFullscreenEnabled)
  await click('cover')
  assert(await p.locator('.home nav').isHidden())
  await click('cover')
  assert(await p.locator('.home nav').isVisible())
  await shot('home')
  await click('full')
  if(!report.support){
    await p.locator('#toast').waitFor()
    report.status='UNAVAILABLE'
    report.message=await p.locator('#toast').innerText()
  }else{
    await check('menu',true)
    await shot('full')
    await p.keyboard.press('f')
    await check('F exits',false)
    await click('new')
    await click('enter')
    await click('full')
    await check('HUD',true)
    await shot('play')
    await click('pause')
    await check('pause',true)
    await click('full')
    await check('pause exits',false)
    await click('resume')
    await p.keyboard.press('f')
    await check('F enters',true)
    await p.keyboard.press('Escape')
    await check('Escape',false)
    assert.equal(await p.locator('#ui').getAttribute('data-screen'),'play')
    report.status='PASS'
  }
  assert.deepEqual(report.errors,[])
}catch(e){
  report.status='FAIL';report.error=String(e.stack);process.exitCode=1;await shot('fail').catch(()=>{})
}finally{
  console.log(report)
  await writeFile(d+'/fullscreen.json',JSON.stringify(report,null,2))
  await b.close()
}
