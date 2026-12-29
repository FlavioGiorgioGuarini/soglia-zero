// Node 24, public UI only. Start a fresh browser context for each run.
import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {comic} from '../src/comic.ts'
import {solve} from './solve.mjs'

const [kind,url,directory] = process.argv.slice(2)
const api = {chromium,webkit}[kind]
if (!api || !url || !directory || !/^(?:https?|file):/.test(url)) {
  throw Error('node tools/run2d.mjs <webkit|chromium> <url> <cartellaOutput>')
}
await mkdir(directory,{recursive:true})
const started=Date.now()
const summary={
  browser:kind,started:new Date(started).toISOString(),
  target:url.startsWith('file:')?'offline':new URL(url).origin+new URL(url).pathname,
  viewport:{width:1280,height:720},status:'RUNNING',steps:[],chapters:[],errors:[],warnings:[]
}
let browser,page,part
const save=async()=>{
  summary.seconds=(Date.now()-started)/1000
  await writeFile(join(directory,'summary.json'),JSON.stringify(summary,null,2)+'\n')
}
const mark=(step)=>{
  summary.steps.push({step,ms:Date.now()-started})
  if(part)part.last=step
}
const screen=async(name,timeout=10000)=>{
  await page.locator('#ui[data-screen="'+name+'"]').waitFor({state:'visible',timeout})
  mark(name)
}
const action=name=>page.locator('#ui [data-act="'+name+'"]').first()
const click=async name=>{
  await action(name).click()
  mark('click '+name)
}
const photo=async name=>{
  await page.screenshot({path:join(directory,name+'.jpg'),type:'jpeg',quality:88,timeout:5000})
}
try {
  browser=await api.launch({headless:true,executablePath:process.env.BROWSER_PATH||undefined})
  summary.version=browser.version()
  const context=await browser.newContext({viewport:summary.viewport,deviceScaleFactor:1,locale:'it-IT'})
  if(url.startsWith('file:')) await context.setOffline(true)
  page=await context.newPage()
  page.setDefaultTimeout(7500)
  page.on('pageerror',e=>summary.errors.push('JS '+e.message))
  page.on('console',m=>{
    if(m.type()==='error')summary.errors.push('CONSOLE '+m.text().slice(0,320))
    if(m.type()==='warning')summary.warnings.push(m.text().slice(0,200))
  })
  page.on('response',r=>{if(r.status()>=400)summary.errors.push('HTTP '+r.status()+' '+r.url().slice(0,240))})
  page.on('requestfailed',r=>summary.warnings.push((r.failure()?.errorText||'network')+' '+r.url().slice(0,220)))
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000})
  await screen('menu',15000)
  await page.waitForTimeout(330);await photo('00-menu')
  await click('new')
  for(let n=1;n<=comic.length;n++){
    const tag=String(n).padStart(2,'0')
    const {title,foe}=comic[n-1]
    part={n,title,foe,status:'RUNNING'}
    summary.chapters.push(part)
    await screen('intro')
    const shown=await page.locator('#ui .bubble h2').innerText()
    if(shown.trim()!==title)throw Error('Expected '+title+', got '+shown)
    await click('enter')
    await click('auto')
    await page.waitForTimeout(760)
    await photo(tag+'-play')
    await screen('dialog',10000)
    await click('solve')
    await solve(page,n)
    mark('puzzle UI')
    if(foe){
      await screen('alarm')
      await click('fight')
      await page.keyboard.down('KeyZ')
      try{
        await page.waitForTimeout(550)
        await photo(tag+'-boss')
        await action('auto').waitFor({state:'visible',timeout:8000})
      }finally{
        await page.keyboard.up('KeyZ')
      }
      mark('boss '+foe)
    }
    await click('auto')
    await screen('outro')
    await click('next')
    await screen(n===comic.length?'ending':'intro')
    part.status='PASS'
    console.log(tag,title,'PASS',foe||'')
    part=undefined
    await save()
  }
  await page.locator('#ui #type').filter({hasText:/15\s*\/\s*15/}).waitFor({state:'visible'})
  summary.ending=await page.locator('#ui #type').innerText()
  await photo('16-ending')
  await click('credits')
  await screen('credits')
  await photo('17-credits')
  summary.status=summary.errors.length?'FAIL':'PASS'
  if(summary.errors.length)process.exitCode=1
}catch(e){
  if(part)part.status='FAIL'
  summary.status='FAIL'
  summary.failure=String(e?.stack||e).slice(0,1400)
  if(page){
    summary.visible=await page.locator('#ui').innerText({timeout:1500}).catch(()=>null)
    await photo('failure').catch(()=>{})
  }
  console.error('FAIL',part?.n,part?.last,summary.failure,summary.visible?.slice(0,300))
  process.exitCode=1
}finally{
  await save()
  console.log(summary.status,summary.chapters.filter(p=>p.status==='PASS').length+'/15',summary.seconds+'s',summary.errors.slice(0,4))
  await browser?.close()
}
