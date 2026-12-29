// Local Orbit Orbit launcher. No external dependencies and no file writes.
// node local.mjs [--open] [--no-open] [--port 4388]
import http from 'node:http'
import {constants} from 'node:fs'
import {lstat,open,realpath} from 'node:fs/promises'
import {join,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {pipeline} from 'node:stream/promises'

const host='127.0.0.1'
const root=dirname(fileURLToPath(import.meta.url))
const options=process.argv.slice(2)
let port=4388,show=false
for(let i=0;i<options.length;i++){
  if(options[i]==='--open')show=true
  else if(options[i]==='--no-open')show=false
  else if(options[i]==='--port')port=Number(options[++i])
  else throw Error('Argomento non riconosciuto')
}
if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Porta non valida')

const types={
  '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8',
  '.m4a':'audio/mp4','.aac':'audio/aac','.flac':'audio/flac','.ogg':'audio/ogg',
  '.png':'image/png','.webp':'image/webp','.woff2':'font/woff2'
}
const routes=[
  /^index\.html$/,
  /^assets\/[A-Za-z0-9_-]+\.(?:js|css|png|webp|woff2)$/,
  /^menu\/fluttuo-orbito\.m4a$/,
  /^album\/(?:0[1-9]|1[0-4])\.(?:m4a|aac|ogg|flac)$/,
  /^stems\/(?:0[1-9]|1[0-4])-(?:base|voice)\.(?:flac|m4a|aac|ogg)$/,
  /^stems\/(?:0[1-9]|1[0-4]|tempo|manifest|spoken)\.json$/
]

// Raw, ASCII-only relative paths. No URL decoding or directory requests.
function gameFile(target){
  const raw=target.split('?',1)[0]
  if(raw==='/')return 'index.html'
  if(!raw.startsWith('/'))return ''
  const name=raw.slice(1)
  return routes.some(re=>re.test(name))?name:''
}
async function openGameFile(name){
  const path=join(root,name)
  const parent=dirname(path)
  const dir=await lstat(parent,{bigint:true})
  if(!dir.isDirectory())throw Error()
  const before=await lstat(path,{bigint:true})
  if(!before.isFile()||before.nlink!==1n)throw Error()
  const file=await open(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK)
  try{
    const stat=await file.stat({bigint:true})
    const after=await lstat(parent,{bigint:true})
    if(!stat.isFile()||stat.dev!==before.dev||stat.ino!==before.ino||
       after.dev!==dir.dev||after.ino!==dir.ino||await realpath(path)!==path)throw Error()
    return {file,size:Number(stat.size)}
  }catch(error){
    await file.close()
    throw error
  }
}
function requestedBytes(range,size){
  const m=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
  if(!m||(!m[1]&&!m[2])||!size)return null
  const a=Number(m[1]), b=Number(m[2])
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return null
  const start=m[1]?a:Math.max(0,size-b)
  const end=m[1]&&m[2]?Math.min(b,size-1):size-1
  return start<size&&end>=start?{start,end}:null
}
async function serve(req,res){
  const authority=host+':'+req.socket.localPort
  const finish=status=>{res.writeHead(status,{'Content-Length':0});res.end()}
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob: data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
  if(req.headers.host!==authority||
     (req.headers.origin&&req.headers.origin!=='http://'+authority)||
     (req.headers['sec-fetch-site']&&!['none','same-origin'].includes(req.headers['sec-fetch-site'])))return finish(403)
  if(req.method!=='GET'&&req.method!=='HEAD'){
    res.setHeader('Allow','GET, HEAD')
    return finish(405)
  }
  const name=gameFile(req.url)
  if(!name)return finish(404)
  let file
  try{
    const found=await openGameFile(name)
    file=found.file
    const size=found.size
    const range=req.headers.range
    const span=range!==undefined?requestedBytes(range,size):{start:0,end:size-1}
    res.setHeader('Accept-Ranges','bytes')
    if(!span){
      res.setHeader('Content-Range','bytes */'+size)
      return finish(416)
    }
    const {start,end}=span
    res.setHeader('Content-Type',types[extname(name)])
    res.setHeader('Content-Length',end-start+1)
    if(range!==undefined)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    res.writeHead(range!==undefined?206:200)
    if(req.method==='HEAD'||!size){res.end();return}
    await pipeline(file.createReadStream({start,end,autoClose:false}),res)
  }catch{
    if(!res.headersSent&&!res.destroyed)finish(404)
    else if(!res.destroyed)res.destroy()
  }finally{if(file)await file.close().catch(()=>{})}
}

// Reuse the exact local HTML build, even if it is served by a preview process.
// Never redirect to a random occupant. The bounded probe sends no private data.
function sameEdition(candidate,html){
  return new Promise(resolve=>{
    let timer
    const request=http.get({host,port:candidate,path:'/',agent:false},response=>{
      if(response.statusCode!==200){response.destroy();resolve(false);return}
      let length=0
      const chunks=[]
      response.on('data',part=>{
        length+=part.length
        if(length>html.length){response.destroy();resolve(false)}
        else chunks.push(part)
      })
      response.on('end',()=>resolve(Buffer.concat(chunks).equals(html)))
      response.on('error',()=>resolve(false))
    })
    timer=setTimeout(()=>{request.destroy();resolve(false)},900)
    request.on('close',()=>clearTimeout(timer))
    request.on('error',()=>resolve(false))
  })
}
async function launch(){
  const {file,size}=await openGameFile('index.html')
  let html
  try{
    if(size<1||size>1048576)throw Error()
    html=await file.readFile()
    if(!/Orbit Orbit/i.test(html.toString('utf8')))throw Error()
  }finally{await file.close()}
  const server=http.createServer({requestTimeout:12000,headersTimeout:8000},serve)
  const bind=candidate=>new Promise((resolve,reject)=>{
    const bad=error=>{server.off('listening',ok);reject(error)}
    const ok=()=>{server.off('error',bad);resolve()}
    server.once('error',bad)
    server.once('listening',ok)
    server.listen({host,port:candidate,exclusive:true})
  })
  let reused=false
  for(let offset=0; ;offset++){
    const candidate=offset<8&&port+offset<=65535?port+offset:0
    try{
      await bind(candidate)
      port=server.address().port
      break
    }catch(error){
      if(error.code!=='EADDRINUSE'||candidate===0)throw error
      if(await sameEdition(candidate,html)){
        port=candidate
        reused=true
        break
      }
    }
  }
  const address='http://'+host+':'+port+'/'
  console.log(reused?'Orbit Orbit già in esecuzione':'Orbit Orbit pronto',address)
  if(!reused){
    console.log('Lascia aperta questa finestra durante il gioco. Per fermare il server premi Ctrl+C.')
    const stop=()=>{server.close();server.closeAllConnections()}
    process.once('SIGINT',stop)
    process.once('SIGTERM',stop)
  }
  if(show){
    const browser=spawn('/usr/bin/open',[address],{stdio:'ignore'})
    const fallback=()=>console.log('Apri nel browser',address)
    browser.on('error',fallback)
    browser.on('exit',code=>{if(code)fallback()})
  }
}
launch().catch(error=>{
  console.error('Avvio non riuscito. Controlla che index.html e le cartelle del gioco siano accanto al comando.',error.code||'')
  process.exitCode=1
})
