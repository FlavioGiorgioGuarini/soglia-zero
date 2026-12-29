import './style.css'
import * as T from 'three'
import {World} from './world'
import {deck,serial} from './disc'
import {Sound} from './audio'
import {chapters, bosses, stations, fresh, blank, restore, pad, code} from './story'
import {clues,puzzle} from './puzzles'

const $=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
const canvas=$<HTMLCanvasElement>('world'), ui=$('ui')
const audio=new Sound()
const keys=new Set<string>()
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v))
const storageKey='soglia.zero.v1'
let volatile=false
function read(key:string){try{return localStorage.getItem(key)}catch{volatile=true;return null}}
function write(key:string,v:unknown){try{localStorage.setItem(key,JSON.stringify(v))}catch{volatile=true}}
let save=restore(read(storageKey))
let records=(Number(read(storageKey+'.records'))||0)&16383
const settings={volume:45,quality:innerWidth<600?0:1,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,crt:false,blur:false,speed:5}
try{
  const s=JSON.parse(read(storageKey+'.options')||'{}')
  for(const name of ['reduce','crt','blur'] as const)if(typeof s[name]==='boolean')settings[name]=s[name]
  if([0,1,2].includes(s.quality))settings.quality=s.quality
  if(Number.isFinite(s.volume))settings.volume=clamp(s.volume,0,100)
  if(Number.isFinite(s.speed))settings.speed=clamp(s.speed,1,10)
}catch{}
function apply(){
  audio.set(settings.volume/100)
  document.body.classList.toggle('crt',settings.crt)
  document.body.classList.toggle('reduced',settings.reduce)
}
apply()
let world!:World
let n=1,run=save.runs[0],poi=stations(1)
let screen='loading',previous='',elapsed=0,acc=0,animation=0
let cleanup:(()=>void)|undefined
let yaw=0,pitch=0,auto=-1,near=-1,walking=false,step=0,stickX=0,stickY=0
let dragging=-1,stickId=-1,mouseX=0,mouseY=0,turn=0
const player=new T.Vector3(0,1.65,7)
const pos=new T.Vector3()
const count=(v:number)=>v.toString(2).split('1').length-1
const labels=['Eco','Matrice','Impulso']
let messageTime=0
function notify(msg:string,seconds=3){
  $('toast').textContent=msg
  $('toast').classList.add('on')
  messageTime=seconds
}
function checkpoint(){
  save.last=n
  write(storageKey,save)
}
function release(){
  keys.clear()
  stickX=stickY=0
  dragging=stickId=auto=-1
  walking=false
  if(document.pointerLockElement)document.exitPointerLock()
}
function view(mode:string,html:string){
  cleanup?.()
  cleanup=undefined
  release()
  acc=0
  screen=mode
  elapsed=0
  ui.dataset.screen=mode
  ui.innerHTML=html
  ui.scrollTop=0
  $('toast').classList.remove('on')
}
function btn(action:string,text:string,cls=''){
  return `<button type="button" class="key ${cls}" data-act="${action}">${text}</button>`
}
const logo=`<svg aria-hidden="true" class="glyph" viewBox="0 0 46 46" fill="none" stroke="currentColor"><circle cx="23" cy="23" r="15" stroke-width="4"/><ellipse cx="23" cy="23" rx="24" ry="7" stroke-width="2.4" transform="rotate(-38 23 23)"/><circle cx="23" cy="23" r="4" fill="currentColor"/></svg>`
function panel(id:string,title:string,html:string,back=''){
  view(id,`<div class="shade"><article class="panel"><div class="eyebrow">${logo} SOGLIA ZERO　/　${pad(n)}</div><h2>${title}</h2>${html}${back?btn(back,'←　Indietro','back'):''}</article></div>`)
}
function menu(){
  document.documentElement.style.setProperty('--accent','#ff8a50')
  audio.track(0)
  const l=save.last
  const cont=l?btn('continue',`Riprendi <small>${pad(l)} / 14</small>`,'primary'):''
  view('menu',`<div class="home">
    <header>${logo} <span>ATTRAVERSO L’ODIO <b>×</b> ORBIT ORBIT</span></header>
    <div class="mast"><div class="rule">SEGNALE　/　00 <i></i> EDIZIONE ORBITALE</div>
    <h1 aria-label="Soglia Zero"><span>SOGLIA</span><span>ZER<em>O</em></span></h1>
    <nav>${cont}${btn('new',l?'Nuova partita':'Inizia il viaggio',l?'':'primary')}
    ${btn('levels','Capitoli <small>01 — 14</small>')}${btn('settings','Impostazioni')}${btn('credits','Crediti')}</nav></div>
    <footer><span class="dot"></span> ${volatile?'SESSIONE TEMPORANEA':location.protocol==='file:'?'COPIA OFFLINE':'SISTEMA ONLINE'} <i></i> CONCEPT INDIPENDENTE　/　1.0</footer>
    <aside><div class="bars"></div>TX • 071<br><b>NUCLEO DEL RUMORE</b></aside></div>`)
}
function levels(){
  panel('levels','Capitoli',`<div class="levelgrid">${chapters.map(([name],i)=>btn('level'+(i+1),`<b>${pad(i+1)}</b><span>${name}</span>${save.completed&(1<<i)?'✓':save.runs[i].mask?'◐':''}`)).join('')}</div>
    <p>✓ Attraversato　◐ In corso　·　Ogni capitolo conserva il proprio checkpoint.</p>`,'menu')
}
function options(){
  const toggle=(s:'reduce'|'crt'|'blur',text:string)=>`<label>${text}<input type="checkbox" name="${s}" ${settings[s]?'checked':''}></label>`
  panel('settings','Impostazioni',`<form>
    <label>Volume <input type="range" min="0" max="100" name="volume" value="${settings.volume}"></label>
    <label>Rotazione <input type="range" min="1" max="10" name="speed" value="${settings.speed}"></label>
    <label>Qualità <select name="quality">${['Bassa','Media','Alta'].map((x,i)=>`<option value="${i}" ${i===settings.quality?'selected':''}>${x}</option>`).join('')}</select></label>
    ${toggle('reduce','Movimento ridotto')}${toggle('crt','Scansione CRT')}${toggle('blur','Scia della camera')}
    </form><p>La scia richiede qualità media o alta e movimento ridotto disattivato. Tutti i dialoghi sono testuali.</p>${btn('sound','Prova audio')}${btn('apply','Salva e torna','primary')}`)
}
function credits(){
  panel('credits','Titoli di coda',`<div class="credits"><b>SOGLIA ZERO</b>
  <p>Ideazione del progetto e direzione<br>Flavio Giorgio Guarini</p>
  <p>Proposta interattiva indipendente ispirata a<br>Attraverso l’odio · Othelloman<br>Orbit Orbit · Caparezza</p>
  <p>Programmazione e produzione assistite da Codex<br>Three.js · Blender · Vite · Web Audio</p>
  <p>Geometrie, testi di gioco ed effetti sonori originali. Nessuna registrazione degli artisti inclusa. Nessuna affiliazione ufficiale.</p></div>
  ${btn('menu','Menu principale','primary')}${btn('levels','Capitoli')}`)
}
function resetPosition(){
  player.set(0,1.65,7)
  yaw=pitch=0
}
async function start(id:number,restart=false){
  view('loading','<div class="wait">SINTONIZZAZIONE　'+pad(id)+'</div>')
  n=id
  if(restart)save.runs[n-1]=fresh()
  run=save.runs[n-1]
  poi=stations(n)
  checkpoint()
  resetPosition()
  audio.track(n)
  document.documentElement.style.setProperty('--accent','#'+chapters[n-1][2].toString(16).padStart(6,'0'))
  await world.load(n,settings.quality)
  if(run.phase==='done'){recap();return}
  if(run.phase!=='find'||run.mask){resume();return}
  const [name,site,,,text]=chapters[n-1]
  view('intro',`<div class="letter"><div class="caption">
    <div class="eyebrow">${pad(n)} / 14　·　${site}</div>
    <h2>${name}</h2><p>${text}</p>${btn('enter','Entra nella stazione','primary')}
    </div>${btn('menu','Menu','corner')}</div>`)
  audio.ping(50,1.3,96)
}
function explore(){
  const gate=run.phase==='gate',ready=run.mask===7
  const task=gate?'Attraversa la soglia':ready?'Decifra la console':'Recupera i tre segnali'
  const targets=ready?[3]:[0,1,2].filter(i=>!(run.mask&(1<<i)))
  view('explore',`<section class="hud">
    <div class="mission"><small>${pad(n)}　/　${chapters[n-1][0]}</small><b>${task}　${ready?'':count(run.mask)+'/3'}</b></div>
    <div class="actions">${btn('archive','Indizi','tiny')}${btn('pause','Ⅱ','tiny')}</div>
    <div class="reticle"></div>
    ${targets.map(i=>`<button class="pin" data-act="go${i}" id="pin${i}"><strong>${i===3?'◎':pad(i+1)}</strong><small>${i===3?(gate?'Soglia':'Console'):labels[i]}</small></button>`).join('')}
    <div id="stick" aria-label="Movimento"><i></i></div>
    <div id="nav"><div id="goal">Tocca un segnale per raggiungerlo</div><div class="slots">
    ${(ready?[3]:[0,1,2]).map(i=>i<3&&run.mask&(1<<i)?`<span class="got">✓ ${labels[i]}</span>`:btn('go'+i,i===3?(gate?'Vai alla soglia':'Vai alla console'):`${pad(i+1)} ${labels[i]}`,'slot')).join('')}</div></div>
    <div class="keys">WASD　Muovi　 /　 Trascina　Guarda　 /　 E　Usa　 /　 M　Mouse　 /　 Esc　Pausa</div>
    ${btn('use','E','interact')}</section>`)
  near=-1
  hud()
  if(volatile)notify('Salvataggio non disponibile in questo browser')
  else if(n===1&&!run.mask&&!(records&1))notify('In Indizi trovi anche il disco e il manoscritto.',3.1)
}
function archive(){
  panel('archive','Archivio',clues[n-1].map((c,i)=>`<p><b>${pad(i+1)}　${labels[i]}</b><br>${run.mask&(1<<i)?c:'Segnale da recuperare'}</p>`).join('')+btn('disc', '◉　Disco e manoscritto <small>'+count(records)+'/14</small>')+btn('resume','Torna alla stazione','primary'))
}
function vinyl(){
  panel('disc','Frequenza '+serial(n),'<div id="deck"></div>'+btn('archive','←　Indizi','back')+btn('resume','Torna alla stazione'))
  const bit=1<<(n-1)
  cleanup=deck($('deck'),n,!!(records&bit),()=>{
    records|=bit
    write(storageKey+'.records',records)
    audio.effect('get')
  },()=>audio.ping(120,.095,60))
}
function pause(){
  if(!['explore','alarm','boss'].includes(screen))return
  audio.song?.pause()
  panel('pause','In pausa',`<p>${pad(n)}　·　${chapters[n-1][0]}<br>${volatile?'Solo questa sessione':'Checkpoint registrato sul dispositivo'}</p>
    ${btn('resume','Riprendi','primary')}${btn('settings','Impostazioni')}${btn('restart','Ricomincia capitolo')}${btn('menu','Menu principale')}`)
}
function resume(){
  void audio.song?.play().catch(()=>{})
  if(run.phase==='alarm')cinematic()
  else if(['echo','sync','decision'].includes(run.phase))boss()
  else if(run.phase==='done')recap()
  else explore()
}
function interact(i:number){
  if(screen!=='explore'||i<0)return
  auto=-1
  if(i<3){
    if(run.mask&(1<<i))return
    run.mask|=1<<i
    audio.effect('get')
    checkpoint()
    explore()
    notify(labels[i].toUpperCase()+'　/　'+clues[n-1][i],4)
  }else if(run.phase==='gate'){
    run.phase='done'
    save.completed|=1<<(n-1)
    checkpoint()
    audio.effect('gate')
    view('transit',`<div class="letter">${btn('recap','Salta','corner')}</div>`)
  }else if(run.mask===7){
    view('puzzle',`<div class="shade"><article class="panel terminal"><div id="puzzle"></div>${btn('resume','←　Torna alla stazione','back')}</article></div>`)
    cleanup=puzzle($('puzzle'),n,()=>{
      if(bosses[n]){run.phase='alarm';checkpoint();cinematic()}
      else openGate()
    },ok=>audio.effect(ok?'tap':'bad'))
  }else notify('Mancano ancora dei segnali')
}
function cinematic(){
  const b=bosses[n]
  view('alarm',`<div class="letter"><div class="caption"><div class="eyebrow">INTERFERENZA　/　${pad(n)}</div><h2>${b.name}</h2><p>«${b.line}»</p></div>${btn('skip','Salta　→','corner')}</div>`)
  audio.effect('alarm')
}
function openGate(){
  run.phase='gate'
  checkpoint()
  audio.effect('gate')
  explore()
  notify('Soglia aperta　/　Raggiungi l’anello',2.4)
}
let entered:number[]=[],attempts=0
function boss(){
  const b=bosses[n]
  entered=[]
  attempts=0
  const round=run.phase==='echo'?0:run.phase==='sync'?1:2
  const line=round===1?code(n,1):b.pattern
  view('boss',`<div class="combat"><div class="console"><div class="eyebrow">${b.name}　/　FASE 0${round+1}</div>
    ${round===2?`<h3>A chi affidi la frequenza?</h3>
      <p>La tua scelta cambia la luce della soglia e il messaggio che resterà sul disco.</p>
      ${btn('share','Apri il canale a tutti','primary')}${btn('keep','Incidi una voce sola')}`:
      `<h3>${round?'Stabilizza i moduli senza ripetizioni':b.rule}</h3>
      <div class="pattern">${line.map(d=>`<span>${d}</span>`).join('')}</div>
      <div id="response" role="status">${round?'Segui le cifre da sinistra a destra':'Trasmetti la risposta con 1, 2, 3'}</div>
      <div class="digits">${[1,2,3].map(d=>btn('num'+d,''+d)).join('')}</div>`}</div>
      ${btn('pause','Ⅱ','corner')}</div>`)
}
function answer(d:number){
  if(screen!=='boss'||run.phase==='decision')return
  const solution=code(n,run.phase==='echo'?0:1)
  if(solution[entered.length]!==d){
    attempts++
    ui.querySelectorAll('.pattern .matched').forEach(el=>el.classList.remove('matched'))
    entered=[]
    $('response').textContent=attempts>=2?'Aiuto　'+solution.join(' → '):'Fuori fase. Riprova dall’inizio della serie.'
    audio.effect('bad')
    return
  }
  entered.push(d)
  const pulse=ui.querySelectorAll('.pattern span')[entered.length-1]
  pulse?.classList.add('matched')
  audio.ping(170*d,.32,220*d)
  $('response').textContent=entered.join('　·　')+'　 '+ '＿ '.repeat(solution.length-entered.length)
  if(entered.length===solution.length){
    run.phase=run.phase==='echo'?'sync':'decision'
    checkpoint()
    boss()
  }
}
function recap(){
  const [title,,,,,end]=chapters[n-1]
  const decision=run.choice===1?'Il canale resta aperto.':run.choice===-1?'La voce incisa resta tua.':''
  panel('recap',title,`<span class="eyebrow">TRACCIA ${pad(n)}　/　ATTRAVERSATA</span><p>${end} ${decision}</p>
    ${btn('next',n===14?'Ascolta il lato B':'Prosegui　/　'+pad(n+1),'primary')}${btn('again','Rigioca capitolo')}${btn('menu','Menu principale')}`)
}
function ending(){
  const score=save.runs.reduce((a,r)=>a+r.choice,0)
  const text=score>0?'Le voci si sovrappongono fino a formare una piazza. In mezzo, fra migliaia di passi, distingui il tuo.':'Lasci che una sola voce arrivi in fondo alla frase. Sul molo, una bambina appoggia l’orecchio al disco e sorride.'
  view('ending',`<div class="letter"><div class="caption"><div class="eyebrow">LATO B　/　${count(save.completed)} DI 14 TRACCE</div><h2>${score>0?'La piazza':'Il solco'}</h2>
  <p>${text} NODO spegne il filtro. Per la prima volta, tra due voci, il silenzio ha spazio. ${records===16383?'Sul bordo del disco ritrovi, finalmente, la tua calligrafia.':''}</p>
  ${btn('credits','Titoli di coda','primary')}${btn('levels','Capitoli')}</div></div>`)
  audio.effect('gate')
}
function fail(){
  view('error','<div class="shade"><article class="panel"><h2>Segnale interrotto</h2><p>Il motore richiede WebGL 2. Attiva l’accelerazione grafica o prova un altro browser. Puoi riaprire l’ultimo checkpoint registrato.</p>'+btn('reload','Ricarica','primary')+'</article></div>')
}
async function action(a:string){
  audio.unlock()
  if(!a.startsWith('num'))audio.effect('tap')
  switch(a){
    case 'reload':location.reload();return
    case 'menu':menu();return
    case 'levels':levels();return
    case 'credits':credits();return
    case 'settings':previous=screen;options();return
    case 'sound':audio.effect('get');return
    case 'apply':
      write(storageKey+'.options',settings)
      view('loading','<div class="wait">CALIBRAZIONE…</div>')
      await world.load(world.n,settings.quality)
      if(previous==='pause')resume();else menu()
      return
    case 'new':
      if(save.last){
        panel('confirm','Nuovo viaggio',`<p>Ripartirai dalla prima traccia. Vuoi cancellare i progressi di tutti i capitoli?</p>${btn('erase','Azzera e riparti','primary')}`,'menu')
        return
      }
      return start(1)
    case 'erase':records=0;write(storageKey+'.records',0);save=blank();return start(1)
    case 'continue':return start(save.last)
    case 'again':return start(n,true)
    case 'restart':panel('confirm','Riavvia capitolo',`<p>Vuoi ricominciare questa traccia dall’inizio? Gli altri capitoli rimangono salvati.</p>${btn('again','Ricomincia','primary')}`,'resume');return
    case 'pause':pause();return
    case 'resume':resume();return
    case 'archive':archive();return
    case 'disc':vinyl();return
    case 'enter':explore();return
    case 'skip':run.phase='echo';checkpoint();boss();return
    case 'share':case 'keep':run.choice=a==='share'?1:-1;openGate();return
    case 'recap':recap();return
    case 'next':if(n===14){ending();return}return start(n+1)
    case 'use':if(near>=0)interact(near);else notify('Avvicinati al segnale o tocca il suo nome.');return
  }
  if(a.startsWith('num'))answer(Number(a.slice(3)))
  if(a.startsWith('level'))return start(Number(a.slice(5)))
  if(a.startsWith('go')&&screen==='explore'){
    auto=Number(a.slice(2))
    if(settings.reduce) { // Assisted travel with no camera sweep
      const [x,z]=poi[auto]
      player.set(x,1.65,z+1.68)
      yaw=pitch=0
      interact(auto)
    }
  }
}
function doAction(a:string){action(a).catch(e=>{console.error(e);fail()})}
ui.addEventListener('click',e=>{
  const a=(e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act
  if(a)doAction(a)
})
ui.addEventListener('input',e=>{
  const input=e.target as HTMLInputElement
  if(screen!=='settings')return
  const name=input.name
  if(name==='speed'||name==='volume'||name==='quality')settings[name]=+input.value
  else if(name==='blur'||name==='crt'||name==='reduce')settings[name]=input.checked
  apply()
})
function back(){
  if(screen==='disc')archive()
  else if(screen==='pause'||screen==='archive'||screen==='puzzle')doAction('resume')
  else if(screen==='alarm')doAction('skip')
  else if(screen==='settings')doAction('apply')
  else if(screen==='explore'||screen==='boss')pause()
  else if(screen==='confirm')ui.querySelector<HTMLButtonElement>('.back')?.click()
  else if(!['loading','error'].includes(screen))menu()
}
addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return
  if(e.code==='Escape'){back();return}
  if(e.code==='Enter'&&(document.activeElement===document.body||document.activeElement===canvas)){
    const b=ui.querySelector<HTMLButtonElement>('.primary')
    if(b){e.preventDefault();b.click();return}
  }
  if(screen==='alarm'&&(e.code==='Space'||e.code==='Enter')){doAction('skip');return}
  if(screen==='boss'&&/^[123]$/.test(e.key)){answer(+e.key);return}
  if(screen!=='explore')return
  keys.add(e.code)
  if(e.code==='KeyE')doAction('use')
  if(e.code==='KeyI')archive()
  if(e.code==='KeyM'&&canvas.requestPointerLock){
    if(document.pointerLockElement)document.exitPointerLock()
    else Promise.resolve(canvas.requestPointerLock()).catch(()=>notify('Usa il trascinamento per guardarti attorno.'))
  }
  if(/^[1234]$/.test(e.key))ui.querySelector<HTMLButtonElement>('.slot[data-act="go'+(+e.key-1)+'"]')?.click()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();pause();audio.song?.pause()}})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail()})
canvas.addEventListener('pointerdown',e=>{
  if(screen!=='explore')return
  if(document.pointerLockElement){if(near>=0)interact(near);return}
  canvas.setPointerCapture(e.pointerId)
  dragging=e.pointerId
  mouseX=e.clientX
  mouseY=e.clientY
})
ui.addEventListener('pointerdown',e=>{
  if(!(e.target as Element).closest('#stick'))return
  $('stick').setPointerCapture(e.pointerId)
  stickId=e.pointerId
  joystick(e)
})
function joystick(e:PointerEvent){
  const el=$('stick'),r=el.getBoundingClientRect()
  stickX=clamp((e.clientX-r.left-r.width/2)/35,-1,1)
  stickY=clamp((e.clientY-r.top-r.height/2)/35,-1,1)
  el.firstElementChild!.setAttribute('style',`transform:translate(${stickX*25}px,${stickY*25}px)`)
}
addEventListener('pointermove',e=>{
  if(screen!=='explore')return
  if(e.pointerId===stickId){joystick(e);return}
  if(dragging!==e.pointerId&&!document.pointerLockElement)return
  const dx=document.pointerLockElement?e.movementX:e.clientX-mouseX
  const dy=document.pointerLockElement?e.movementY:e.clientY-mouseY
  const k=.00084*settings.speed
  yaw-=dx*k
  pitch=clamp(pitch-dy*k,-1.15,1.15)
  turn=Math.min(.012,Math.abs(dx)*.0004)
  mouseX=e.clientX
  mouseY=e.clientY
  auto=-1
})
function endPointer(e:PointerEvent){
  if(e.pointerId===dragging)dragging=-1
  if(e.pointerId===stickId){
    stickX=stickY=0
    stickId=-1
    $('stick')?.firstElementChild?.removeAttribute('style')
  }
}
addEventListener('pointerup',endPointer)
addEventListener('pointercancel',endPointer)

let padX=0,padY=0,padTurn=0,padTilt=0,prevPad:boolean[]=[]
function gamepad(){
  const g=navigator.getGamepads?.()[0]
  padX=padY=padTurn=padTilt=0
  if(!g)return
  const axis=(i:number)=>Math.abs(g.axes[i])>.18?g.axes[i]:0
  padX=axis(0);padY=axis(1);padTurn=axis(2);padTilt=axis(3)
  const hit=(i:number)=>g.buttons[i]?.pressed&&!prevPad[i]
  if(hit(9)||hit(1))back()
  else if(screen==='explore'){
    if(hit(0))doAction('use')
    if(hit(2))ui.querySelector<HTMLButtonElement>('.slot')?.click()
    if(hit(3))archive()
  }else{
    const list=Array.from(ui.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'))
    const i=list.indexOf(document.activeElement as HTMLButtonElement)
    if(hit(0))list[Math.max(0,i)]?.click()
    else if(hit(12)||hit(14))list[(i+list.length-1)%list.length]?.focus()
    else if(hit(13)||hit(15))list[(i+1)%list.length]?.focus()
  }
  prevPad=g.buttons.map(b=>b.pressed)
}
function tick(dt:number){
  const held=(k:string)=>+keys.has(k)
  yaw+=dt*(held('ArrowLeft')-held('ArrowRight')-padTurn)*2
  pitch=clamp(pitch+dt*(held('ArrowUp')-held('ArrowDown')-padTilt)*1.5,-1.15,1.15)
  const x=held('KeyD')-held('KeyA')+stickX+padX,z=held('KeyS')-held('KeyW')+stickY+padY
  let vx=x*Math.cos(yaw)+z*Math.sin(yaw),vz=z*Math.cos(yaw)-x*Math.sin(yaw)
  const speed=auto>=0?7:held('ShiftLeft')?6.6:4.7
  if(x||z)auto=-1
  if(auto>=0){
    vx=poi[auto][0]-player.x
    vz=poi[auto][1]-player.z
    const a=Math.atan2(-vx,-vz)-yaw
    yaw+=Math.atan2(Math.sin(a),Math.cos(a))*dt*8
    pitch*=1-dt*7
    if(Math.hypot(vx,vz)<(auto===3?2.45:1.75)){
      yaw=Math.atan2(-vx,-vz)
      pitch=0
      interact(auto)
      return
    }
    // Steer around receivers that lie on the approach.
    for(const [i,[ox,oz]] of poi.entries()){
      if(i===auto||i===3)continue
      const dx=ox-player.x,dz=oz-player.z,len=Math.hypot(vx,vz)
      const proj=(dx*vx+dz*vz)/len,side=(dx*vz-dz*vx)/len
      if(proj>0&&proj<2.25&&proj<len&&Math.abs(side)<1.02){
        const ax=vx
        vx-=Math.sign(side||1)*vz
        vz+=Math.sign(side||1)*ax
      }
    }
  }
  const len=Math.max(1,Math.hypot(vx,vz))
  walking=!!(vx||vz)
  player.x+=vx/len*dt*speed
  player.z+=vz/len*dt*speed
  player.x=clamp(player.x,-8.72,8.72)
  player.z=clamp(player.z,-9.6,9.58)
  for(const [i,[ox,oz]] of poi.entries()){
    const dx=player.x-ox,dz=player.z-oz,dist=Math.hypot(dx,dz)
    const r=i===3?1.95:.86
    if(dist<r&&dist>0){
      player.x=ox+dx*r/dist
      player.z=oz+dz*r/dist
    }
  }
  if(walking){
    step+=dt*speed
    if(step>2.65){step=0;audio.effect('step')}
  }
}
function hud(){
  const cam=world.camera
  cam.position.copy(player)
  if(walking&&!settings.reduce)cam.position.y+=Math.sin(step*2.37)*.029
  cam.rotation.set(pitch,yaw,0,'YXZ')
  cam.updateMatrixWorld()
  near=-1
  let distance=3.08
  for(const [i,[x,z]] of poi.entries()){
    const el=$('pin'+i)
    if(!el)continue
    const d=Math.hypot(x-player.x,z-player.z)
    if(d<distance){near=i;distance=d}
    pos.set(x,i===3?2.64:2.41,z).project(cam)
    el.hidden=pos.z>=1||pos.z<=0||Math.abs(pos.x)>.91||Math.abs(pos.y)>.75
    if(!el.hidden)el.style.transform=`translate(${(pos.x+1)*innerWidth/2}px,${(1-pos.y)*innerHeight/2}px) translate(-50%,-50%)`
  }
  const text=auto>=0?'In avvicinamento…':near>=0?'[ E ]　'+(near===3?(run.phase==='gate'?'Attraversa':'Apri console'):'Leggi '+labels[near]):'Tocca un segnale per raggiungerlo'
  const goal=$('goal')
  if(goal.textContent!==text)goal.textContent=text
  goal.classList.toggle('ready',near>=0)
  $('nav').classList.toggle('travelling',auto>=0)
}
function camera(){
  const c=world.camera,still=settings.reduce,k=still?0:animation
  const vertical=innerWidth<innerHeight*1.04
  if(screen==='explore'){hud();return}
  if(screen==='menu'){
    c.position.set(vertical?1.6:2.55+.7*Math.sin(k*.22),vertical?1.4:1.14+.24*Math.cos(k*.26),vertical?1.7:-.55)
    c.lookAt(vertical?-1:-2.36,vertical?.55:2.14,-7)
  }else if(screen==='intro'){
    const s=still?1:Math.min(1,elapsed/5)
    c.position.set(6-4*s,4.7-2*s,6.6)
    c.lookAt(0,3,-7)
  }else if(screen==='alarm'){
    const p=still?1:Math.min(1,elapsed/8),sign=(n===4||n===11)?-1:1,tilt=n===7?Math.PI*.67:n===11?-Math.PI*.38:0
    if(p<.25){c.position.set(.9-p*3,2.1+p*2,-4.65);c.lookAt(0,2.45,-6)}
    else if(p<.7){c.position.set(sign*(-4+p*5),1.1+p*3.1,-5+p*(n===14?11:9));c.lookAt(0,2.32,-7)}
    else{c.position.set(sign*(1-p)*4,1.12,-.36+(1-p)*4);c.lookAt(0,2.27,-7)}
    if(!still)c.rotateZ(tilt*Math.sin(Math.PI*p))
  }else if(screen==='boss'){
    c.position.set(.62*Math.sin(k*.34),1.44,vertical?1.65:-.36)
    c.lookAt(0,vertical?.1:1.4,-7)
  }else if(screen==='transit'){
    const p=still?0:Math.min(1,elapsed/1.6)
    c.position.set(0,2.22,-2-p*p*5.82)
    c.lookAt(0,2.41,-9)
  }else if(screen==='ending'){
    c.position.set(3.2*Math.sin(k*.22),3.12,2.4)
    c.lookAt(0,1.38,-7)
  }
}
let last=0,frames=0,windowTime=0
function frame(ms:number){
  if(screen==='error')return
  const dt=last?Math.min((ms-last)/1000,.12):0
  last=ms
  if(!document.hidden&&screen!=='loading'){
    gamepad()
    elapsed+=dt
    if(messageTime>0&&(messageTime-=dt)<=0)$('toast').classList.remove('on')
    if(screen==='alarm'&&elapsed>8)doAction('skip')
    if(screen==='transit'&&elapsed>1.65)recap()
    if(['pause','settings','puzzle','levels','credits','archive','disc','recap','confirm'].includes(screen)&&elapsed>.25){
      requestAnimationFrame(frame)
      return
    }
    if(screen!=='pause'&&screen!=='settings'&&screen!=='puzzle'){
      animation+=dt*(settings.reduce?.17:1)
      if(screen==='explore'){
        acc+=dt
        while(acc>=1/60&&screen==='explore'){tick(1/60);acc-=1/60}
      }
    }
    camera()
    turn*=.77
    world.frame(animation,screen==='menu'?0:run.mask,screen==='menu'?'menu':['alarm','boss'].includes(screen)?screen:run.phase,elapsed/8,
      settings.blur&&!settings.reduce?(screen==='transit'?.013:turn):0,run.choice,save.completed)
    if(screen==='explore'&&++frames>=50){
      if(windowTime&&ms-windowTime>1800&&world.scale>.7){world.scale-=.12;world.resize()}
      frames=0;windowTime=ms
    }
    if(screen!=='explore'){frames=0;windowTime=0}
  }
  requestAnimationFrame(frame)
}
async function boot(){
  world=new World(canvas)
  addEventListener('resize',()=>{world.resize();if(!['alarm','transit'].includes(screen))elapsed=0})
  await world.load(1,settings.quality)
  menu()
  requestAnimationFrame(frame)
}
boot().catch(e=>{console.error(e);fail()})
