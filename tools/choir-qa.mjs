import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {choir} from '../src/ensemble.ts'
import {phones} from '../src/phones.ts'
import {actingA} from '../src/actingA.ts'
import {actingB} from '../src/actingB.ts'
import {actingC} from '../src/actingC.ts'

const [kind,url,d]=process.argv.slice(2)
assert.equal(kind,'chromium')
const script={...actingA,...actingB,...actingC}
const pinned={1:191,3:211.7}
const unique=items=>[...new Set(items)]
const span=.53

// Inspect the vocal timeline independently of the animation. Prefer sustained
// shapes over single 20 ms frames, which can disappear on a slow GPU.
function choose([start,end],track,cues){
  const half=Math.min(span/2,(end-start)*.42),mid=(start+end)/2
  const room=Math.max(0,(end-start)/2-.51)
  let best
  for(let i=-Math.floor(room*50);i<=Math.floor(room*50);i++){
    const t=mid+i/50,from=t-half,to=t+half
    if(cues.some(c=>from<c.end+.06&&to>c.start-.06))continue
    const frames=track.subarray(Math.ceil(from*50),Math.floor(to*50)+1)
    const counts=new Map()
    let power=0
    for(const byte of frames){
      const shape=byte>>3
      counts.set(shape,(counts.get(shape)??0)+1)
      power+=byte&7
    }
    const strong=[...counts.values()].filter(hits=>hits>=3).length
    const rank=Number(counts.size>=3)*100+strong*5+counts.size+power/frames.length
    if(!best||rank>best.rank)best={t,from,to,rank,available:counts.size}
  }
  assert(best,'No clear vocal window in '+start+'–'+end)
  return best
}

await mkdir(d,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,headless:true})
const page=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'no-preference',hasTouch:true})
const report={url,status:'RUNNING',runs:[],errors:[]}
const save=()=>writeFile(d+'/choir.json',JSON.stringify(report,null,2))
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
  // Snapshot synchronously: the same atlas cell can be repainted three times
  // in one frame. Flush via microtask, grouping by paint, not dataset.at.
  const draw=CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage=function(src,...args){
    const value=draw.call(this,src,...args)
    const audio=window.media,w=window.probe,id=src.dataset?.singer
    if(!w||!id||this.canvas.id!=='world'||!audio||audio.seeking||audio.currentTime<w.from||audio.currentTime>w.to)return value
    if(!w.frame){
      w.frame={clock:audio.currentTime,cut:!!document.querySelector('#broadcast'),heads:[]}
      queueMicrotask(()=>{w.frames.push(w.frame);w.frame=null})
    }
    const {at,mouth,jaw,acting}=src.dataset
    const {width,height}=src
    const rgba=src.getContext('2d').getImageData(0,0,width,height).data
    const pixels=new Uint32Array(rgba.buffer)
    let hash=2166136261,painted=0
    for(let i=0;i<pixels.length;i++){
      if(pixels[i]>>>24)painted++
      hash=Math.imul(hash^pixels[i],16777619)
    }
    w.frame.heads.push({id,at:Number(at),mouth:Number(mouth),jaw:Number(jaw),acting,painted,hash:hash>>>0})
    return value
  }
})

async function capture({from,to},rate=1){
  await page.evaluate(({from,to,rate})=>{
    window.probe={from,to,frames:[]}
    window.media.playbackRate=rate
    window.media.currentTime=from-.14
  },{from,to,rate})
  await page.waitForFunction(t=>!window.media.seeking&&window.media.currentTime>=t,to)
  return page.evaluate(()=>{
    const {frames}=window.probe
    window.probe=null
    window.media.playbackRate=1
    return frames
  })
}

// Hold only the media clock to capture the requested time exactly. The game
// still paints through its ordinary RAF and reads the real media element.
async function still(t,id){
  await page.evaluate(t=>{
    window.media.playbackRate=0
    window.media.currentTime=t
    window.probe={from:t-.001,to:t+.001,frames:[]}
  },t)
  await page.waitForFunction(()=>window.probe.frames.length>=2)
  await shot('choir-'+id)
  return page.evaluate(()=>{
    const frame=window.probe.frames.at(-1)
    window.probe=null
    window.media.playbackRate=1
    return frame
  })
}

function checkFrame(n,track,frame,ids,label){
  const {heads,clock,cut}=frame
  assert(!cut,label+' broadcast')
  assert.deepEqual(heads.map(h=>h.id).sort(),[...ids].sort(),label+' cast')
  const at=heads[0].at
  assert(Math.abs(clock-at)<.12,label+' clock')
  const cue=script[n].findLast(row=>row[0]<=at)
  const phone=track[Math.floor(50*at)]
  assert.notEqual(phone,undefined,label+' missing phone')
  for(const h of heads){
    assert.equal(h.at,at,label+' different clocks on '+h.id)
    assert.equal(h.mouth,phone>>3,label+' mouth '+h.id)
    assert.equal(h.jaw,phone&7,label+' jaw '+h.id)
    assert(h.painted>100,label+' blank face '+h.id)
    assert(h.acting,label+' missing expression '+h.id)
    if(h.id==='capa')assert.equal(h.acting,cue[1],label+' lead expression')
  }
  assert.equal(unique(heads.map(h=>h.hash)).length,heads.length,label+' cloned portraits')
  if(ids.length===4)assert(unique(heads.slice().filter(h=>h.id!=='capa').map(h=>h.acting)).length>1,label+' identical guest expressions')
}

function summarize(frames,ids){
  return {
    count:frames.length,first:frames[0]?.clock,last:frames.at(-1)?.clock,
    shapes:unique(frames.map(f=>f.heads[0].mouth)),
    samples:frames.map(f=>[f.heads[0].at,f.heads[0].mouth,f.heads[0].jaw]),
    portraits:ids.map(id=>{
      const faces=frames.map(f=>f.heads.find(h=>h.id===id))
      return {id,acting:unique(faces.map(h=>h.acting)),pixelStates:unique(faces.map(h=>h.hash)).length}
    })
  }
}

try{
  await page.goto(url)
  await page.locator('#panorama').waitFor()
  for(let n=1;n<=14;n++){
    const id=String(n).padStart(2,'0'),timeline=JSON.parse(await readFile('release/stems/'+id+'.json','utf8'))
    const rows=choir[n],track=Buffer.from(phones[n],'base64')
    assert.equal(timeline.track,n)
    assert(rows?.length,'Missing score '+n)
    const run={n,windows:[]}
    report.runs.push(run)
    await click('levels');await click('level'+n);await click('enter')
    await page.waitForFunction(()=>window.media?.currentTime>.17&&!window.media.paused&&document.querySelector('#vitals')?.innerText.includes('BPM'))
    for(const row of rows){
      const [start,end,...trio]=row,ids=['capa',...trio]
      const label=id+' '+start+'–'+end
      const {t,from,to,available}=choose(row,track,timeline.cues)
      const sample={start,end,t,from,to,available,ids,attempts:[]}
      run.windows.push(sample)
      assert.equal(unique(ids).length,4,label+' duplicate ID')
      assert(available>=3,label+' fewer than three reference shapes')
      // Retry an undersampled interval once at half speed, recording both runs.
      for(const rate of [1,.5]){
        const frames=await capture({from,to},rate)
        for(const f of frames)checkFrame(n,track,f,ids,label)
        const summary=summarize(frames,ids)
        sample.attempts.push({rate,...summary})
        if(summary.shapes.length>=3&&summary.last-summary.first>.3)break
      }
      const result=sample.attempts.at(-1)
      assert(result.count>=3&&result.last-result.first>.3,label+' insufficient live frames')
      assert(result.shapes.length>=3,label+' insufficient mouth shapes')
      for(const p of result.portraits)assert(p.pixelStates>1,label+' static '+p.id)
      if(!run.shot&&(pinned[n]===undefined||start<=pinned[n]&&pinned[n]<end)){
        const target=pinned[n]??t
        const frame=await still(target,id)
        checkFrame(n,track,frame,ids,label+' still')
        assert(Math.abs(frame.heads[0].at-target)<.001,label+' screenshot time')
        run.shot={file:'choir-'+id+'.jpg',target,frame}
      }
    }
    assert(run.shot,id+' missing screenshot')
    if(n===1){
      // Check the return to a solo verse and a genuine game-menu pause.
      const solo=await capture({from:30,to:30.53})
      assert(solo.length>=3,'missing solo verse')
      for(const f of solo)checkFrame(n,track,f,['capa'],'01 verse')
      run.solo=summarize(solo,['capa'])
    }
    await click('pause')
    if(n===1){
      const before=await page.evaluate(()=>window.media.currentTime)
      await page.waitForTimeout(210)
      const paused=await page.evaluate(()=>({paused:window.media.paused,after:window.media.currentTime}))
      run.pause={before,...paused}
      assert(paused.paused&&Math.abs(paused.after-before)<.02,'song advanced while paused')
    }
    await click('menu')
    console.log(id,rows.length+' cori, min '+Math.min(...run.windows.map(s=>s.attempts.at(-1).shapes.length))+' forme, foto '+run.shot.target.toFixed(3)+'s')
    await save()
  }
  assert.deepEqual(report.errors,[])
  report.status='PASS'
  console.log('PASS',report.runs.length,'livelli',report.runs.reduce((sum,r)=>sum+r.windows.length,0),'intervalli')
}catch(error){
  report.status='FAIL';report.failure=String(error.stack)
  console.error(error);process.exitCode=1
  await shot('choir-fail').catch(()=>{})
}finally{
  await save()
  await browser.close()
}
