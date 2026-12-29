import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {players} from '../src/ensemble.ts'

const [kind,url,d]=process.argv.slice(2)
await mkdir(d,{recursive:true})
const b=await ({chromium,webkit})[kind].launch({executablePath:process.env.BROWSER_PATH,headless:true})
const p=await b.newPage({viewport:{width:1366,height:900},reducedMotion:'no-preference',hasTouch:true})
const data={status:'RUNNING',url,kind,actors:[],errors:[]}
const click=id=>p.locator('[data-act="'+id+'"]').first().click()
p.setDefaultTimeout(7500)
p.on('pageerror',e=>data.errors.push(e.message))
const shot=id=>p.screenshot({path:d+'/'+id+'.png'})
try{
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:45000})
  await click('cast')
  await p.locator('#actorChoice').waitFor()
  const ids=Object.keys(players)
  assert.equal(await p.locator('#actorChoice option').count(),ids.length)
  for(const id of ids){
    await p.locator('#actorChoice').selectOption(id)
    const readTiles=()=>p.evaluate(()=>{
      const cards=[...document.querySelectorAll('.poseGrid button')]
      const poses=cards.map(btn=>{
        const cv=btn.querySelector('canvas'),ctx=cv.getContext('2d')
        const raw=ctx.getImageData(0,0,cv.width,cv.height).data
        let hash=2166136261,count=0
        for(const v of new Uint32Array(raw.buffer)){
          hash=Math.imul(hash^v,16777619)
          if(v>>>24)count++
        }
        return {name:btn.dataset.emotion,hash:hash>>>0,count}
      })
      return {actor:document.getElementById('actorChoice').value,poses}
    })
    const result=await readTiles()
    assert.equal(result.actor,id)
    assert.equal(new Set(result.poses.map(x=>x.name)).size,24)
    assert.equal(new Set(result.poses.map(x=>x.hash)).size,24,id+' duplicate poses')
    assert(result.poses.every(x=>x.count>500),id+' empty portrait')
    if(['capa','edo','manager','band','frog','idea','yanuhk','captain','castaway'].includes(id))await shot(id)
    const target=p.locator('[data-act="pose8"] canvas')
    await click('pose8')
    const fingerprint=()=>target.evaluate(c=>c.toDataURL())
    const before=await fingerprint()
    await p.waitForTimeout(162)
    assert.notEqual((await fingerprint())===before,true,id+' stationary preview')
    await click('pose8')
    // On WebKit a reused source canvas could replace other poses after
    // compositing. Repaint all tiles and compare each to the initial frame.
    await p.locator('#actorChoice').selectOption(ids[(ids.indexOf(id)+1)%ids.length])
    await p.locator('#actorChoice').selectOption(id)
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    assert.deepEqual(await readTiles(),result,id+' changed poses on return')
    result.animated=true
    data.actors.push(result)
  }
  assert.equal(new Set(data.actors.map(x=>x.poses[8].hash)).size,ids.length)
  await click('actorRight')
  assert.equal(await p.locator('#actorChoice').inputValue(),ids[0])
  await p.keyboard.press('Escape')
  await p.setViewportSize({width:390,height:844})
  await click('cast')
  await click('actorRight')
  await shot('phone')
  assert.equal(await p.locator('#actorChoice').inputValue(),'manager')
  assert(await p.locator('.atlas').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await p.locator('[data-act="pose23"]').scrollIntoViewIfNeeded()
  await click('menu')
  await p.locator('#panorama').waitFor()
  assert.deepEqual(data.errors,[])
  data.status='PASS'
  console.log(data.status,data.actors.length,'actors x 24 expressions, animation, menu, mobile')
}catch(err){
 data.status='FAIL';data.error=String(err.stack);console.error(err);process.exitCode=1;await shot('fail').catch(()=>{})
}finally{
 await writeFile(d+'/gallery.json',JSON.stringify(data,null,2))
 await b.close()
}
