import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {actingA} from '../src/actingA.ts'
import {actingB} from '../src/actingB.ts'
import {actingC} from '../src/actingC.ts'
import {phones} from '../src/phones.ts'
import {lyrics} from '../src/lyrics.ts'

const [kind,url,d]=process.argv.slice(2)
assert.equal(kind,'chromium')
const script={...actingA,...actingB,...actingC}
const unique=values=>[...new Set(values)]
const span=.86
// Find a clean window in each acting cue. Prioritise changing vocal energy
// and multiple syllables, without relying on what the renderer reports.
function select(n,{duration,lead,cues}){
  const voice=Buffer.from(lead,'base64'),rows=script[n],pool=[]
  for(const [index,[start,emotion,diction]] of rows.entries()){
    const end=rows[index+1]?.[0]??duration
    let best
    for(let i=Math.ceil(Math.max(1,start+.36)*50);i/50+span+.35<end;i+=5){
      const t=i/50
      if(cues.some(c=>t-.4<c.end&&t+span+.35>c.start))continue
      const samples=voice.subarray(i,i+43)
      const active=samples.filter(v=>v>45).length
      const words=lyrics[n].filter(([a,b])=>b>t&&a<t+span)
      const syllables=words.flatMap(row=>row[3]).filter(a=>a>=t&&a<t+span).length
      const vocal=diction!=='rest'
      if(vocal&&(!words.length||active<10))continue
      const score=vocal?active/43+(Math.max(...samples)-Math.min(...samples))/255+Math.min(5,syllables)/5:1-active/43
      if(!best||best.score<score)best={t,emotion,diction,vocal,score}
    }
    if(best)pool.push(best)
  }
  let best,rank=-Infinity
  for(let i=0;i<pool.length;i++)for(let j=i+1;j<pool.length;j++)for(let k=j+1;k<pool.length;k++){
    const group=[pool[i],pool[j],pool[k]]
    if(group.filter(r=>r.vocal).length<2||unique(group.map(r=>r.emotion)).length<3)continue
    const value=10*unique(group.map(r=>r.diction)).length+group.reduce((sum,r)=>sum+r.score,0)+(pool[k].t-pool[i].t)/duration
    if(value>rank){rank=value;best=group}
  }
  assert(best,'No three distinct safe expressions for level '+n)
  return best
}

await mkdir(d,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true})
const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference',hasTouch:true})
const report={url,status:'RUNNING',runs:[],errors:[]}
const save=()=>writeFile(d+'/acting.json',JSON.stringify(report,null,2))
const shot=id=>page.screenshot({path:d+'/'+id+'.jpg',quality:94})
const click=a=>page.locator('[data-act="'+a+'"]').first().click()
page.setDefaultTimeout(10000)
page.on('pageerror',err=>report.errors.push(err.message))
await page.addInitScript(()=>{
  const mediaSource=AudioContext.prototype.createMediaElementSource
  AudioContext.prototype.createMediaElementSource=function(a){
    window.media=a
    return mediaSource.call(this,a)
  }
  const draw=CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
    const value=draw.call(this,src,...args)
    const audio=window.media,w=window.capture
    if(!w||this.canvas.id!=='world'||src.width!==116||src.height!==108||
       !audio||audio.paused||audio.seeking||audio.currentTime<w.from||audio.currentTime>w.to)return value
    const idx=audio.currentTime
    const data=src.dataset??{}
    const ctx=src.getContext('2d')
    const fingerprint=(x,y,width,height)=>{
      const pixels=ctx.getImageData(x,y,width,height).data
      let h=2166136261
      for(const byte of pixels)h=Math.imul(h^byte,16777619)
      return h>>>0
    }
    const hud=document.getElementById('vitals')?.textContent?.match(/♫\s*(\d+):(\d+)/)
    w.frames.push({idx,at:Number(data.at),emotion:data.acting,diction:data.diction,
      mouth:Number(data.mouth),jaw:Number(data.jaw),elapsed:hud?60*Number(hud[1])+Number(hud[2]):null,
      cut:!!document.getElementById('broadcast'),eyes:fingerprint(49,49,34,9),
      brows:fingerprint(49,39,34,10),lips:fingerprint(53,68,31,20)})
    return value
  }
})

async function capture({t},screenshot){
  await page.evaluate(({t,span})=>{
    window.capture={from:t,to:t+span,frames:[]}
    window.media.currentTime=t-.34
  },{t,span})
  const wait=until=>page.waitForFunction(time=>!window.media.seeking&&window.media.currentTime>=time,until)
  if(screenshot){await wait(t+.23);await shot(screenshot)}
  await wait(t+span)
  return page.evaluate(()=>{
    const frames=window.capture.frames
    window.capture=null
    return frames
  })
}

try{
  await page.goto(url)
  await page.locator('#panorama').waitFor()
  for(let n=1;n<=14;n++){
    const id=String(n).padStart(2,'0')
    const timeline=JSON.parse(await readFile('release/stems/'+id+'.json','utf8'))
    assert.equal(timeline.track,n)
    const track=Buffer.from(phones[n],'base64')
    const targets=select(n,timeline)
    const run={n,windows:[]}
    report.runs.push(run)
    await click('levels');await click('level'+n);await click('enter')
    await page.waitForFunction(()=>window.media?.currentTime>.17&&!window.media.paused&&document.querySelector('#vitals')?.innerText.includes('BPM'))
    for(const target of targets){
      const {t,emotion,diction,vocal}=target
      const label=id+' @ '+t+'s'
      const screenshot=target===targets.find(r=>r.vocal)?'acting-'+id:null
      const frames=await capture(target,screenshot)
      const sample={t,emotion,diction,screenshot,frames}
      run.windows.push(sample)
      assert(frames.length>=3&&frames.at(-1).idx-frames[0].idx>.35,label+' too few portrait frames')
      for(const frame of frames){
        assert(!frame.cut,label+' unexpected broadcast')
        assert(Math.abs(frame.at-frame.idx)<.12,label+' stale portrait clock')
        // HUD is truncated to seconds, dataset.at may round up to a boundary.
        assert(Number.isInteger(frame.elapsed)&&frame.at>=frame.elapsed-.012&&frame.at<frame.elapsed+1.012,label+' HUD time')
        assert.equal(frame.mouth*8+frame.jaw,track[Math.floor(frame.at*50)],label+' wrong vocal frame')
        assert.equal(frame.emotion,emotion,label+' emotion')
        assert.equal(frame.diction,diction,label+' diction')
        assert(Number.isInteger(frame.mouth)&&frame.mouth>=0&&frame.mouth<=11,label+' mouth id')
        assert(Number.isInteger(frame.jaw)&&frame.jaw>=0&&frame.jaw<=7,label+' jaw')
      }
      assert(frames.at(-1).at>frames[0].at+.25,label+' portrait clock did not advance')
      sample.mouths=unique(frames.map(f=>f.mouth))
      sample.moving=vocal&&sample.mouths.length>1&&unique(frames.map(f=>f.lips)).length>1
      sample.maxDrift=Math.max(...frames.map(f=>Math.abs(f.at-f.idx)))
    }
    const broadcast=timeline.cues.find(c=>c.actor==='capa'&&c.end-c.start>2)
    if(broadcast){
      const frames=await capture({t:broadcast.start+.57},'broadcast-'+id)
      assert(frames.length>=3&&frames.every(f=>f.cut),id+' Caparezza close-up')
      for(const f of frames)assert.equal(f.mouth*8+f.jaw,track[Math.floor(f.at*50)],id+' dialogue sync')
      run.broadcast={start:broadcast.start,frames:frames.length}
    }
    const all=run.windows.flatMap(w=>w.frames)
    run.eyeStates=unique(all.map(f=>f.eyes)).length
    run.browStates=unique(all.map(f=>f.brows)).length
    assert(run.eyeStates>1&&run.browStates>1,id+' eyes or eyebrows unchanged')
    assert(run.windows.filter(w=>w.diction!=='rest'&&w.frames.some(f=>f.jaw>0)).length>=2,id+' fewer than two vocal passages')
    assert(run.windows.some(w=>w.moving),id+' no changing vocal mouth shapes')
    console.log(id,run.windows.map(w=>w.emotion+'/'+w.diction+' '+w.mouths.length).join(', '),'eyes',run.eyeStates,'brows',run.browStates)
    await click('pause');await click('menu')
    await save()
  }
  assert.deepEqual(report.errors,[])
  report.status='PASS'
}catch(error){
  report.status='FAIL';report.failure=String(error.stack)
  console.error(error);process.exitCode=1
  await shot('acting-fail').catch(()=>{})
}finally{
  await save()
  await browser.close()
}
