import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {solve} from './solve.mjs'
import {code,bosses} from '../src/story.ts'
const [name='chromium',url='http://127.0.0.1:4219/',mode='full',out='.local/qa']=process.argv.slice(2)
await mkdir(out,{recursive:true})
const type=name==='webkit'?webkit:chromium
const browser=await type.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
const touch=mode==='touch'
const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1280,height:760},hasTouch:touch,reducedMotion:mode==='fast'?'reduce':'no-preference'})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,350))})
page.on('console',m=>{if(m.type()==='error'){console.error('console',m.text().slice(0,520));errors.push(m.text().slice(0,90))}})
page.on('response',r=>{if(!r.ok()&&r.status()>=400)errors.push([r.status(),r.url()])})
page.setDefaultTimeout(7500)
const act=a=>page.locator('[data-act="'+a+'"]').last()
const hit=a=>touch?act(a).tap():act(a).click()
const wait=s=>page.locator('#ui[data-screen="'+s+'"]').waitFor()
const shot=s=>page.screenshot({path:out+'/'+s+'.jpg',quality:86,timeout:6000})
console.log(name,browser.version(),mode,url)
try{
 if(url.startsWith('file:'))await page.context().setOffline(true)
 await page.goto(url,{waitUntil:'load',timeout:22000})
 await wait('menu')
 await page.waitForTimeout(380)
 await shot('menu')
 if(mode==='quick'){await hit('new');await wait('intro');await shot('intro');await hit('enter');await wait('explore');await shot('explore')}
 else{
 await hit('new')
 for(let n=1;n<=(mode==='one'||touch?1:14);n++){
   await wait('intro')
   await hit('enter')
   await wait('explore')
   await page.waitForTimeout(170)
   await shot('chapter-'+String(n).padStart(2,'0'))
   for(const i of [0,1,2]){
     await hit('go'+i)
     await page.locator('.got').nth(i).or(page.locator('.slot[data-act="go3"]')).first().waitFor()
     if(i===0&&n===1){
       await hit('archive');await wait('archive');await hit('disc');await wait('disc')
       await page.locator('[data-needle]').click()
       assert.match(await page.locator('#groove').innerText(),/muto/)
       for(let turn=0;turn<2;turn++)await page.locator('[data-rotate="-1"]').click()
       await page.waitForTimeout(330)
       await shot('disc')
       await page.locator('[data-needle]').click()
       await page.locator('.engraved').waitFor()
       await hit('resume')
       await page.reload();await wait('menu');await hit('continue');await wait('explore')
       assert.equal(await page.locator('.got').count(),1)
     }
   }
   await hit('go3');await wait('puzzle')
   await shot('puzzle-'+n)
   await solve(page,n)
   if(bosses[n]){
     await wait('alarm')
     if(n===1&&mode==='full'){await shot('alarm');await page.locator('#ui[data-screen="boss"]').waitFor({timeout:15000})}
     else await hit('skip')
     await wait('boss')
     await shot('boss-'+n)
     if(n===1){await hit('num3');assert.match(await page.locator('#response').innerText(),/Fuori fase/)}
     for(const round of [0,1])for(const d of code(n,round))await hit('num'+d)
     await hit(n%2?'share':'keep')
   }
   await wait('explore')
   await hit('go3')
   await wait('transit');await hit('recap');await wait('recap')
   console.log('PASS',n,await page.locator('h2').innerText(),'errors',errors.length)
   await hit('next')
 }
 if(!touch&&mode!=='one'){
   await wait('ending');await shot('ending')
   await hit('credits');await wait('credits');await hit('menu')
   await hit('levels');assert.equal(await page.locator('.levelgrid button').count(),14)
   await shot('levels')
   const state=await page.evaluate(()=>JSON.parse(localStorage.getItem('soglia.zero.v1')))
   assert.equal(state.completed,16383)
   console.log('END',state.runs.map(r=>r.phase).join('/'))
 }
 }
 assert.deepEqual(errors,[])
 console.log('PASS RUN')
}catch(e){
 console.error('FAIL',String(e).slice(0,850),(await page.locator('#ui').innerText()).slice(0,380))
 await shot('failed').catch(()=>{})
 process.exitCode=1
}finally{await browser.close()}
