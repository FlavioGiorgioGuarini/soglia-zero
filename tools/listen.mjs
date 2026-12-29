import {webkit,chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
const [name,url,output]=process.argv.slice(2)
const b=await ({webkit,chromium}[name]).launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
const p=await b.newPage({viewport:{width:1280,height:720}})
const hit=a=>p.locator('[data-act="'+a+'"]').first().click()
p.setDefaultTimeout(10500)
const report={url,browser:name,version:b.version(),levels:[],errors:[],status:'RUNNING'}
await mkdir(output,{recursive:true})
const save=()=>writeFile(join(output,'sound.json'),JSON.stringify(report,null,2))
p.on('pageerror',err=>report.errors.push(err.message))
p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])})
await p.addInitScript(()=>{
 const original=AudioContext.prototype.createMediaElementSource
 window.songs=[]
 AudioContext.prototype.createMediaElementSource=function(a){window.media=a;window.songs.push(a);window.v=0;return original.call(this,a)}
 const read=AnalyserNode.prototype.getFloatTimeDomainData
 AnalyserNode.prototype.getFloatTimeDomainData=function(a){read.call(this,a);window.v=Math.max(window.v||0,...a)}
})
try{
 await p.goto(url)
 await p.waitForFunction(()=>document.querySelector('#world').getContext('2d').getImageData(450,90,1,1).data[0]>25)
 await p.waitForTimeout(650)
 await p.screenshot({path:join(output,'00-cover.jpg')})
 for(let i=1;i<=15;i++){
  await hit('levels');await hit('level'+i)
  const title=await p.locator('.bubble h2').innerText()
  assert.equal(await p.evaluate(()=>window.songs.filter(x=>!x.paused).length),0,'Music started during the opening scene')
  if([2,5,9,15].includes(i)){await p.waitForTimeout(750);await p.screenshot({path:join(output,i+'-scene.jpg')})}
  await hit('enter')
  await p.waitForFunction(()=>window.media?.currentTime>.34||window.media?.error)
  await p.evaluate(()=>{window.v=0})
  await p.waitForFunction(()=>window.v>.0001||window.media?.error,null,{timeout:11000})
  const info=await p.evaluate(()=>({source:window.media.src.split('/').pop(),error:window.media.error?.message,at:window.media.currentTime,peak:window.v,duration:window.media.duration}))
  assert.equal(info.source,String(i).padStart(2,'0')+'.m4a');assert(!info.error&&info.peak>0&&info.at>.3)
  await hit('pause')
  if(i===1){
    const t=await p.evaluate(()=>media.currentTime)
    await p.waitForTimeout(250)
    assert(await p.evaluate(()=>media.paused))
    assert(Math.abs((await p.evaluate(()=>media.currentTime))-t)<.05)
    await hit('resume');await p.waitForFunction(t=>media.currentTime>t+.1,t);await hit('pause')
    report.pause=true
  }
  report.levels.push({i,title,...info});await save()
  console.log(i,title,info.source,info.at.toFixed(2),info.peak.toFixed(3))
  await hit('menu')
 }
 assert.equal(report.errors.length,0)
 report.status='PASS'
}catch(e){report.status='FAIL';report.failure=String(e);report.media=await p.evaluate(()=>[window.media?.src.slice(-20),window.media?.currentTime,window.media?.paused,window.media?.readyState,window.media?.error?.message,document.querySelector('#ui')?.getAttribute('data-screen')]).catch(()=>null);await p.screenshot({path:join(output,'failure.jpg')});throw e}
finally{await save();await b.close()}
