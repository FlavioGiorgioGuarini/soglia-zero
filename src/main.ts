import {fullButton,isFull,syncFull,toggleFull} from './fullscreen'
import {Gallery,galleryMarkup} from './gallery'
import {titleFrame} from './title'
import './style.css'
import './story.css'
import {paintStory,chapters,cast} from './story'
import {comic} from './comic'
import {Stage,fly,pad,fresh,type Save} from './stage'
import {Sound} from './audio'
import {mapAlbum} from './album'
import {puzzle,clues} from './puzzles'
import {deck} from './disc'

const screen=document.querySelector<HTMLCanvasElement>('#world')!
const ui=document.querySelector<HTMLElement>('#ui')!
const el=(s:string)=>document.getElementById(s)!
const sound=new Sound()
const stage=new Stage(screen.getContext('2d',{alpha:false})!,sound,event)
for(const [key,file] of Object.entries(import.meta.glob<string>('./art/*.webp',{query:'?url',import:'default',eager:true}))){
  const img=new Image()
  img.src=file
  stage.art[key.match(/(cover|menu|scene[0-9]+)/)![0]]=img
}
const key='soglia.orbit.3'
let temporary=false
function load(k:string){
  try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}
}
function persist(k:string,data:unknown){try{localStorage.setItem(k,JSON.stringify(data))}catch{temporary=true}}
function empty(){return {version:3,last:0,runs:comic.map(fresh),complete:0,records:0}}
function read(){
  const o=load(key)
  // Port checkpoints from the previous edition without moving an extra save into Darktar.
  if(o?.version===3&&Array.isArray(o.runs)&&o.runs.length===15){
    o.runs.splice(3,1)
    for(const field of ['complete','records'])o[field]=(o[field]&7)|((o[field]>>>1)&0x3ff8)
    if(o.last>4)o.last--
  }
  if(o?.version===3&&Number.isInteger(o.last)&&o.last>=0&&o.last<=14&&Array.isArray(o.runs)&&o.runs.length===14&&
    o.runs.every((r:Save,i:number)=>r&&Number.isInteger(r.mask)&&r.mask>=0&&r.mask<8&&['roam','boss','concert','clear','done'].includes(r.phase)&&
    (r.phase==='roam'||r.mask===7)&&(r.phase!=='boss'||comic[i].foe)))return o as ReturnType<typeof empty>
  return empty()
}
let db=read()
const settings={menuMusic:true,integer:false,singers:true,dynamic:true,volume:55,muted:false,crt:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
const config=load(key+'.settings')
if(config&&Number.isFinite(config.volume)&&config.volume>=0&&config.volume<=100){
  settings.menuMusic=config.menuMusic!==false
  settings.integer=!!config.integer
  settings.singers=config.singers!==false
  settings.dynamic=config.dynamic!==false;settings.volume=config.volume;settings.muted=!!config.muted;settings.crt=!!config.crt;settings.reduced=!!config.reduced
}
function mix(){
  size()
  sound.showSingers=settings.singers
  sound.score.amount=settings.dynamic?1:0;sound.volume=settings.volume/100;sound.muted=settings.muted;sound.mix()
  sound.menu.configure(settings.menuMusic)
  document.body.classList.toggle('crt',settings.crt)
  document.body.classList.toggle('reduced',settings.reduced)
  persist(key+'.settings',settings)
}
mix()
let mode='',age=0,time=0,n=1,acc=0,stamp=0,prior='menu',lastMode='play'
let release:(()=>void)|undefined
let text='',typed=0,toastTimer=0
let padState:boolean[]=[]
const gallery=new Gallery()
const page=()=>comic[n-1]
const run=()=>db.runs[n-1]
const count=(v:number)=>v.toString(2).split('1').length-1
const names:Record<string,string>={capa:'Caparezza',terra:'Michele',idea:'Idea',darktar:'Darktar',magmarana:'Magmarana',frog:'Magmarana',pater:'Pater',blond:'Il Biondo',yanuhk:'Yanùhk',captain:'Capitan Fumetto',empedocle:'Empedocle',speaker:'Universo',soldier:'Soldato matita',matita:'Soldato matita',ozmoroth:'Ozmoroth',pearl:'Perla',perla:'Perla',ship:'Airstream',enemy:'Catrame'}
function save(){
  db.last=n
  if(sound.id===n&&sound.song){
    const r=run()
    if(sound.song.currentTime>0&&!sound.song.seeking)r.at=sound.song.currentTime
    if(r.phase==='concert')r.points=stage.concert.points
  }
  persist(key,db)
}
function clock(t:number){
  return Math.floor(t/60)+':'+pad(Math.floor(t%60))
}
addEventListener('pagehide',()=>{if(sound.id===n&&n>0)save()})
function toast(t:string){
  el('toast').textContent=t
  el('toast').hidden=false
  toastTimer=2
}
sound.onCue=toast
function change(next:string,html:string){
  release?.();release=undefined
  stage.keys.clear()
  age=0;acc=0;mode=next;typed=0;text=''
  ui.dataset.screen=next;ui.innerHTML=html;ui.scrollTop=0;el('toast').hidden=true
}
const btn=(a:string,v:string,cls='')=>`<button class="key ${cls}" data-act="${a}">${v}</button>`
function panel(id:string,title:string,content:string,back=''){
  change(id,`<div class="shade"><article class="panel"><div class="kicker">✦　 ORBIT ORBIT　 /　 ${pad(n)}</div><h2>${title}</h2>${content}${back?btn(back,'◀　Indietro','back'):''}</article></div>`)
}
function home(){
  if(sound.id===n&&n>0)save()
  sound.track(0)
  stage.load(1,fresh())
  document.documentElement.style.setProperty('--accent','#87d9e8')
  change('menu',`<section class="home" aria-label="Caparezza · Orbit Orbit">
    <img class="cover" src="${stage.art.cover.src}" alt="Caparezza · Orbit Orbit" draggable="false">
    <canvas id="panorama" aria-hidden="true"></canvas>
    <nav aria-label="Menu principale">${db.last?btn('continue','Riprendi　'+pad(db.last),'primary'):''}${btn('new',db.last?'Nuova partita':'Inizia il viaggio',db.last?'':'primary')}
    ${btn('levels','Capitoli　01–14')}${btn('cast','Volti del fumetto')}${btn('settings','Opzioni e audio')}${btn('credits','Crediti')}${fullButton()}</nav>
    <button id="menuMusic" type="button" data-act="menuMusic" aria-label="Musica del menu · Fluttuo, orbito strumentale" aria-pressed="false"><i aria-hidden="true"><b></b><b></b><b></b><b></b></i><span>Attiva musica</span></button>
    <button class="viewCover" data-act="cover" aria-label="Nascondi o mostra i comandi" title="Copertina senza comandi"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 10L6 5H14L19 10L14 15H6Z"/><path d="M9 9H11V11H9Z"/></svg></button>
  </section>`)
  sound.menu.enter()
}
function levels(){
  panel('levels','Scegli il capitolo',`<div class="levels">${comic.map((p,i)=>btn('level'+(i+1),`<b>${pad(i+1)}</b><span>${p.title}<small>${p.song}</small></span>${db.complete&(1<<i)?'✓':db.runs[i].mask?'◐':''}`)).join('')}</div>`,'menu')
}
function credits(){
  panel('credits','Titoli di coda',`<p>Orbit Orbit · v3.7.3<br>Un gioco di Flavio Giorgio Guarini<br>Realizzazione assistita da Codex</p>
  <p>Adattamento indipendente da <i>Orbit Orbit</i> di Caparezza, edito da Sergio Bonelli Editore. Il percorso del disco e del manoscritto è ispirato ad <i>Attraverso l’odio</i> di Othelloman.</p>
  <p>Soggetto e sceneggiatura del fumetto di Caparezza. Disegni di Laura Camelli, Sergio Gerasi, Nicola Mari, Renato Riccio, Stefano Tamiazzo, Riccardo Torti e Yi Yang. Copertina e design di Matteo De Longis. Copertine interne di Marco Nizzoli.</p>
  <p>Dialoghi riscritti, grafica pixel originale e suoni Web Audio. Copertina adattata in pixel art e fondali aggiuntivi creati con Higgsfield. Musiche originali incluse. Orbit Orbit di Caparezza. Proposta non ufficiale.</p>${btn('menu','Menu principale','primary')}${btn('levels','Capitoli')}`)
}
function options(){
  const box=(k:'menuMusic'|'integer'|'singers'|'muted'|'crt'|'reduced'|'dynamic',label:string)=>`<label>${label}<input type="checkbox" name="${k}" ${settings[k]?'checked':''}></label>`
  panel('settings','Opzioni e audio',`<label>Volume <input type="range" min="0" max="100" value="${settings.volume}" name="volume"></label>
   ${box('muted','Silenzioso')}${box('menuMusic','Musica del menu')}${box('dynamic','Mix dinamico voce e base')}${box('singers','Volti e versi a tempo')}${box('integer','Scala intera dei pixel')}${box('crt','Scansione CRT')}${box('reduced','Movimento ridotto')}
   ${btn('test','Prova effetti')}
   <label>Sostituisci più brani <input type="file" id="album" accept="audio/*" multiple></label>
   <small>Musiche già incluse. Per sostituirle usa i titoli dei brani o i file da 01 a 14. I file restano sul tuo dispositivo.</small>
   <label>Traccia <select id="track">${comic.map((p,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${pad(i+1)} · ${p.song}</option>`).join('')}</select></label>
   <label>Audio locale <input type="file" id="record" accept="audio/*"></label>
   <label>Tempi dei dialoghi <input type="file" id="cues" accept=".json"></label>
   <small id="status">Le sostituzioni restano in memoria solo durante questa sessione.</small>
   ${btn('apply','Salva e torna','primary')}`)
}
let skipUntil=0
function begin(i:number,replay=false){
  sound.menu.leave(true)
  skipUntil=0
  n=i
  if(replay||run().phase==='done')db.runs[n-1]=fresh()
  // Earlier releases marked a gate as open immediately after the puzzle.
  const r=run()
  if(r.phase==='clear'&&!r.at)r.phase='concert'
  stage.load(n,r)
  sound.track(r.phase!=='clear'&&(r.mask||r.at)?n:0,r.at)
  save()
  document.documentElement.style.setProperty('--accent',stage.accent)
  if(run().phase==='boss')film('alarm')
  else if(run().mask||run().at)play()
  else film('intro')
}
function film(which:'intro'|'dialog'|'alarm'|'outro'|'ending'){
  const p=page(),who=names[p.ally]||p.ally
  const story={
    intro:[p.title,p.intro,'enter',fly(n)?'Decolla':'Entra'],
    dialog:[who,p.speech,'solve','Apri enigma'],
    alarm:[names[p.foe]||p.foe,(n===4?'Apri una via di fuga nella pece.':n===7?'Disperdi le paure che assediano Darktar.':n===9?'Spezza l’incanto del Biondo.':'Resisti a Ozmoroth sulla torre.')+' Tieni premuto Z o Impulso e schiva i colpi.','fight','Combatti'],
    outro:[p.song,p.outro+(run().points?'　✦ '+run().points+' punti':''),'next',n===14?'Epilogo':'Capitolo '+pad(n+1)],
    ending:['PERLE IDEE','La pagina che credevi bianca era piena di possibilità. Le tue idee restano in orbita.　'+count(db.complete)+' / 14 capitoli attraversati.','credits','Titoli di coda']
  }[which]
  change(which,`<div class="film"><div class="filmhead"><span>${which==='outro'?'✦ FINE':which==='ending'?'EPILOGO':'CAP.'} ${pad(n)}　 /　 ${p.song}</span>${btn('menu','Menu','tiny')}</div>
    <div class="bubble"><div><h2>${story[0]}</h2><p id="type"></p></div>${btn(story[2],story[3],'primary')}${which==='outro'?btn('albumArt','Vignette','tiny')+btn('again','Rigioca','tiny'):''}</div></div>`)
  text=story[1]
  if(settings.reduced)typeAll()
  sound.fx(which==='alarm'?'hit':'warp')
}
function typeAll(){typed=text.length;if(el('type'))el('type').textContent=text}
function play(){
  const boss=run().phase==='boss',concert=run().phase==='concert'
  change('play',`<div class="heads"><div class="top"><div class="info"><strong>${pad(n)} / ${page().title}</strong><span id="objective"></span></div>
  <div class="actions">${btn('archive','Indizi','tiny')}${fullButton(true)}${btn('pause','Ⅱ','tiny')}</div></div>
  <div id="vitals"></div>
  ${concert?'<button id="storyAction" data-act="story" hidden><canvas width="160" height="80" aria-hidden="true"></canvas><span><b></b><em></em><strong></strong></span></button>':''}
  <div id="radioLine" hidden></div><div class="timeline"><i></i></div><button hidden id="audioRetry" data-act="retryMusic">Riprendi la musica ▶</button><div class="controls"><div class="pad">
  <button data-hold="left">◀</button><button data-hold="right">▶</button>
  <button data-hold="up">${fly(n)?'▲':'Salta'}</button>${fly(n)?'<button data-hold="down">▼</button>':''}</div>
  <div class="pad">${boss||concert?'<button data-hold="fire" class="fire">Z · Impulso</button>':''}${boss?'':btn('auto','Avanza ▶','tiny auto')}</div>
  </div><div class="help">${fly(n)?'WASD · Pilota':'A D · Muovi　 SPAZIO · Salta'}　 E · ${boss?'Colpisci':concert?'Assistenza　 Z · Impulso　 X · Vignetta':'Avanza'}　 F · Schermo intero　 ESC · Pausa</div></div>`)
  hud()
}
function hud(){
  const r=run(),boss=r.phase==='boss'
  const objective=r.phase==='concert'?stage.concert.objective:boss?'Tieni premuto Z e schiva':r.phase==='clear'?'Raggiungi il varco':r.mask===7?'Raggiungi '+(names[page().ally]||page().ally):'Raccogli '+page().item+'　'+count(r.mask)+'/3'
  if(el('objective').textContent!==objective)el('objective').textContent=objective
  const song=sound.song
  const length=song&&Number.isFinite(song.duration)?song.duration:0
  const progress=length?Math.min(1,sound.clock/length):0
  const life=(r.phase==='concert'?'✦ '+stage.concert.points+'　×'+stage.concert.combo:'♥'.repeat(stage.hp)+'♡'.repeat(5-stage.hp))+
    (song?'　♫ '+clock(sound.clock)+(length?' / '+clock(length):''):'')
  ui.querySelector<HTMLElement>('.timeline i')!.style.transform='scaleX('+progress+')'
  el('audioRetry').hidden=!(song&&!song.ended&&(song.error||song.paused&&age>1.5))
  if(song&&song.currentTime>(r.at||0)+5)save()
  const beat=sound.score.data?' · '+Math.round(sound.score.data.bpm)+' BPM':''
  if(el('vitals').textContent!==life+beat)el('vitals').textContent=life+beat
  paintCard()
  const b=ui.querySelector('.auto')
  const s=r.phase==='concert'?(stage.auto?'Manuale':'Assisti'):stage.auto?'Ferma ■':r.phase==='clear'?'Varco ▶':'Avanza ▶'
  if(b&&b.textContent!==s)b.textContent=s
}
let lastPaint=-1
function paintCard(){
  const sequence=stage.concert.sequence,shot=sequence.panel,box=el('storyAction')
  const cut=sound.score.cut,broadcast=!!el('broadcast')
  const radio=el('radioLine')
  radio.hidden=!cut||broadcast||!!sound.song?.ended
  if(!radio.hidden&&cut&&radio.dataset.at!==String(cut.start)){
    radio.dataset.at=String(cut.start)
    radio.textContent='◉ '+(cast[cut.actor]||'Radio')+'　'+cut.note
  }
  if(!box)return
  box.hidden=!shot||broadcast
  if(!shot||broadcast)return
  const [page,actor,,word,verb]=shot
  const mark=String(sequence.status),progress=sequence.queued?'2':mark
  if(box.dataset.page!==String(page)||box.dataset.state!==progress){
    box.dataset.page=String(page);box.dataset.mark=mark;box.dataset.state=progress
    box.querySelector('b')!.textContent=(cast[actor]||actor)+'　'+(sequence.index+1)+'/8'
    box.querySelector('em')!.textContent=word
    box.querySelector('strong')!.textContent=sequence.status?'✓ '+verb:sequence.queued?'Sul prossimo battito…':'X　'+verb
    lastPaint=-1
  }
  const frame=Math.floor(15*sound.clock)
  if(frame!==lastPaint){
    lastPaint=frame
    const c=box.querySelector('canvas')!.getContext('2d')!
    paintStory(c,shot,sound.clock,settings.reduced,sound.beat,sound.score.voice,sound.high,sequence.active,sound.urls[n]||!sound.showSingers?0:n,sound.score.phase)
  }
}
function event(what:string){
  switch(what){
    case 'page':save();break
    case 'pick':save();toast(clues[n-1][Math.min(2,count(run().mask)-1)]);break
    case 'talk':film('dialog');break
    case 'retry':toast('Riprova dal checkpoint');break
    case 'win':
      run().entered=sound.song?.currentTime||0
      run().phase='concert'
      stage.reset();save();play()
      toast('Segui il ritmo · Schiva o colpisci con Z')
      break
    case 'lastNote':
      if(!sound.song?.ended)return
      save()
      run().phase='clear';stage.reset();save();play();toast('Ultima nota · Varco aperto!')
      break
    case 'exit':if(run().phase!=='clear')return;run().phase='done';db.complete|=1<<(n-1);save();film('outro');break
  }
}
function puzzleScreen(){
  panel('puzzle','',`<div id="puzzle"></div>${btn('play','◀ Torna al gioco','back')}`)
  release=puzzle(el('puzzle'),n,()=>{
    if(!page().foe){event('win');return}
    run().phase='boss'
    stage.reset();save();film('alarm')
  },ok=>sound.fx(ok?'tap':'hit'))
}
function pause(){
  if(!['play','dialog','intro','alarm','outro','ending'].includes(mode))return
  lastMode=mode;stage.auto=false
  sound.pause();save()
  panel('pause','In pausa',`<p>${page().song} · ${temporary?'Salvataggio temporaneo':'Checkpoint attivo'}</p>
   ${btn('resume','Riprendi','primary')}${btn('settings','Opzioni e audio')}${fullButton()}${btn('restart','Ricomincia capitolo')}${btn('menu','Menu principale')}`)
}
let galleryFrom='',leaf=0
function albumArt(i:number){
  leaf=(i+8)%8
  const [pageNo,actor,,line,verb]=chapters[n-1][leaf]
  const inked=!!((run().pages||0)&(1<<leaf))
  panel('book',page().song,`<div class="bookstrip">
    <div><b>${cast[actor]||actor}</b><span>${pad(leaf+1)} / 08</span></div>
    <canvas id="bookFrame" width="160" height="80" aria-label="${cast[actor]||actor}"></canvas>
    <p>${line}</p><small>${inked?'✦ ':''}${verb}　·　pp. ${pageNo}–${pageNo+1}</small>
    <div class="leafnav">${btn('leafPrev','◀','tiny')}${btn('bookBack','Indietro','tiny')}${btn('leafNext','▶','tiny')}</div></div>`)
}
function archive(){
  panel('archive','Taccuino',clues[n-1].map((c,i)=>`<p>${pad(i+1)} · ${run().mask&(1<<i)?c:'Da scoprire'}</p>`).join('')+btn('albumArt','Vignette　'+count(run().pages||0)+'/8')+btn('disc','Disco e manoscritto　'+count(db.records)+'/14')+btn('play','Torna al gioco','primary'))
}
function action(a:string){
  if(a==='menuMusic'){
    if(settings.muted||!settings.volume){prior=mode;options();return}
    settings.menuMusic=sound.menu.toggle()
    mix()
    return
  }
  sound.unlock();if(!sound.song)sound.fx('tap')
  switch(a){
    case 'cover':ui.querySelector('.home')?.classList.toggle('clean');return
    case 'full':void toggleFull(toast);return
    case 'menu':home();return
    case 'levels':if(sound.id)sound.track(0);levels();return
    case 'new':if(db.last){panel('reset','Nuova partita',btn('erase','Azzera i progressi e riparti','primary'),'menu');return}begin(1);return
    case 'erase':db=empty();begin(1);return
    case 'continue':begin(db.last);return
    case 'restart':panel('reset','Ricomincia?',btn('again','Riavvia questo capitolo','primary'),'resume');return
    case 'again':begin(n,true);return
    case 'enter':case 'play':case 'fight':if(sound.id!==n&&run().phase!=='clear')sound.track(n,run().at);stage.auto=false
      if(a==='play'&&stage.x>=1290&&run().phase==='roam'&&run().mask===7)stage.x=1250
      play();return
    case 'auto':stage.use();return
    case 'story':if(mode==='play'&&run().phase==='concert')stage.concert.sequence.trigger(stage);return
    case 'skip':skipUntil=sound.score.cut?.end??0;return
    case 'pause':pause();return
    case 'resume':sound.resume();if(lastMode==='play')play();else film(lastMode as 'dialog'|'alarm'|'intro'|'outro'|'ending');return
    case 'settings':prior=mode;options();return
    case 'apply':if(prior==='pause'){const id=lastMode==='intro'?0:n;if(sound.id!==id&&run().phase!=='clear')sound.track(id,run().at);action('resume')}else home();return
    case 'solve':puzzleScreen();return
    case 'retryMusic':
      if(sound.song?.error)sound.track(n,run().at)
      else sound.resume()
      return
    case 'next':if(n===14)film('ending');else begin(n+1);return
    case 'cast':change('cast',galleryMarkup);gallery.show(ui,settings.reduced);return
    case 'actorLeft':gallery.step(-1);return
    case 'actorRight':gallery.step(1);return
    case 'credits':credits();return
    case 'test':sound.fx('warp');return
    case 'archive':archive();return
    case 'albumArt':galleryFrom=mode;albumArt(0);return
    case 'leafPrev':albumArt(leaf-1);return
    case 'leafNext':albumArt(leaf+1);return
    case 'bookBack':
      if(galleryFrom==='outro')film('outro')
      else if(galleryFrom==='levels')levels()
      else archive()
      return
    case 'disc':{
      panel('disc','Disco e manoscritto','<div id="deck"></div>'+btn('archive','◀ Indizi')+btn('play','Torna al gioco'))
      const bit=1<<(n-1)
      release=deck(el('deck'),n,!!(db.records&bit),()=>{db.records|=bit;save();sound.fx('pick')},()=>sound.fx('tap'))
      return
    }
  }
  if(mode==='cast'&&a.startsWith('pose'))gallery.pick(Number(a.slice(4)),age,settings.reduced)
  if(a.startsWith('level'))begin(Number(a.slice(5)),true)
}
ui.addEventListener('click',e=>{
  const a=(e.target as Element).closest<HTMLElement>('[data-act]')?.dataset.act
  if(a!=='menuMusic')sound.menu.gesture()
  if(a)action(a)
  else if((e.target as Element).closest('.bubble'))typeAll()
})
ui.addEventListener('input',e=>{
  const f=e.target as HTMLInputElement
  if(f.name==='volume')settings.volume=+f.value
  else if(f.name==='menuMusic'||f.name==='integer'||f.name==='singers'||f.name==='dynamic'||f.name==='muted'||f.name==='reduced'||f.name==='crt')settings[f.name]=f.checked
  else return
  mix()
})
ui.addEventListener('change',async e=>{
  const f=e.target as HTMLInputElement
  if(!f.files?.length)return
  const id=+(el('track') as HTMLSelectElement).value
  sound.unlock()
  if(f.id==='album'){
    const tracks=mapAlbum([...Array.from(f.files)])
    for(const [i,file] of tracks)sound.attach(i,file,false)
    const skipped=f.files.length-tracks.size
    el('status').textContent=tracks.size+' brani associati · '+[...tracks.keys()].sort((a,b)=>a-b).map(pad).join(' ')+(skipped?' · '+skipped+' esclusi, usa Audio locale per sceglierli manualmente.':'')
    return
  }
  if(f.id==='record'){
    sound.attach(id,f.files[0],false)
    el('status').textContent='Audio locale · '+comic[id-1].song
    if(prior==='pause'&&lastMode!=='intro'&&id===n)sound.track(0)
  }
  if(f.id==='cues')try{
    const list=JSON.parse(await f.files[0].text())
    if(!Array.isArray(list)||!list.every(i=>Number.isFinite(i.time)&&i.time>=0&&typeof i.label==='string'))throw Error()
    sound.cues[id]=list.sort((a,b)=>a.time-b.time)
    sound.cueIndex=0;el('status').textContent='Tempi caricati per '+comic[id-1].song
  }catch{el('status').textContent='File di tempi non valido.'}
})
const controls:Record<string,string>={KeyA:'left',KeyD:'right',KeyS:'down',KeyW:'up',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Space:'up',KeyZ:'fire',KeyE:'fire'}
function press(k:string){
  stage.keys.add(k)
  if(k==='up')stage.jump()
  if(k==='fire')stage.fire()
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if((e.target as HTMLElement)?.id!=='menuMusic')sound.menu.gesture()
  if(e.code==='KeyF'&&!(e.target as HTMLElement)?.closest('input,select,textarea,[contenteditable]')){
    e.preventDefault();action('full');return
  }
  if(e.code==='Escape'){
    if(isFull()){void toggleFull(toast);return}
    if(mode==='play')pause()
    else if(mode==='pause')action('resume')
    else if(mode==='settings')action('apply')
    else if(mode==='book')action('bookBack')
    else if(['archive','puzzle','disc'].includes(mode))action('play')
    else home()
    return
  }
  if(mode==='cast'&&!(e.target instanceof HTMLSelectElement)&&['ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();gallery.step(e.code==='ArrowRight'?1:-1);return
  }
  if(mode==='play'){
    if(e.code==='KeyE'&&run().phase!=='boss'){action('auto');return}
    if(e.code==='KeyX'){action('story');return}
    if(e.code==='KeyI'){archive();return}
    if(controls[e.code]){e.preventDefault();press(controls[e.code])}
  }else if(e.code==='Enter'&&document.activeElement===document.body)ui.querySelector<HTMLButtonElement>('.primary')?.click()
})
addEventListener('keyup',e=>stage.keys.delete(controls[e.code]))
const touches=new Map<number,string>()
ui.addEventListener('pointerdown',e=>{
  const b=(e.target as Element).closest<HTMLElement>('[data-hold]')
  if(!b)return
  b.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,b.dataset.hold!)
  press(b.dataset.hold!)
})
function lift(e:PointerEvent){stage.keys.delete(touches.get(e.pointerId)||'');touches.delete(e.pointerId)}
addEventListener('pointerup',lift);addEventListener('pointercancel',lift)
addEventListener('blur',()=>{stage.keys.clear();if(mode==='play')pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();sound.pause()}else if(mode!=='pause')sound.resume();sound.menu.sync()})
function size(){
  const available=Math.min(innerWidth/640,innerHeight/360)
  const scale=settings.integer&&available>=1?Math.floor(available):available
  screen.style.width=640*scale+'px';screen.style.height=360*scale+'px'
}
addEventListener('resize',size)
for(const name of ['fullscreenchange','webkitfullscreenchange']){
  document.addEventListener(name,()=>{syncFull();requestAnimationFrame(size)})
}
function controller(){
  const g=navigator.getGamepads?.()[0]
  if(!g)return
  const edge=(i:number)=>g.buttons[i]?.pressed&&!padState[i]
  if(edge(9)){if(mode==='pause')action('resume');else pause()}
  else if(mode==='play'){
    for(const [i,name] of ['left','right','up','down','fire'].entries()){
      const on=[g.axes[0]<-.32,g.axes[0]>.32,g.axes[1]<-.32||g.buttons[0]?.pressed,g.axes[1]>.32,g.buttons[2]?.pressed][i]
      if(on)stage.keys.add(name);else stage.keys.delete(name)
    }
    if(edge(3))action('auto')
    if(edge(1))action('story')
  }else{
    const list=Array.from(ui.querySelectorAll('button'))
    const i=list.indexOf(document.activeElement as HTMLButtonElement)
    if(edge(0))list[Math.max(0,i)]?.click()
    if(edge(13)||edge(15))list[(i+1)%list.length]?.focus()
    if(edge(12)||edge(14))list[(i+list.length-1)%list.length]?.focus()
  }
  padState=g.buttons.map(b=>b.pressed)
}
function frame(ms:number){
  const dt=Math.min(.085,(ms-stamp)/1000);stamp=ms
  if(!document.hidden){
    age+=dt;controller()
    if(toastTimer>0&&(toastTimer-=dt)<=0)el('toast').hidden=true
    if(mode!=='pause'){
      time+=dt;sound.sample(dt,mode)
      const cut=sound.score.cut
      const onAir=mode==='play'&&!sound.song?.ended&&cut&&sound.clock>=skipUntil&&stage.keys.size===0&&!stage.auto
      if(onAir&&cut){
        if(!el('broadcast')){
          const box=document.createElement('div')
          box.id='broadcast'
          box.innerHTML='<strong></strong><span></span>'+btn('skip','Continua','tiny')
          ui.appendChild(box)
        }
        const element=el('broadcast')
        if(element.dataset.from!==String(cut.start)){
          element.dataset.from=String(cut.start)
          element.querySelector('strong')!.textContent=names[cut.actor]||'Trasmissione'
          element.querySelector('span')!.textContent=cut.note
        }
      }else el('broadcast')?.remove()
      if(mode==='play'&&cut&&!onAir)skipUntil=cut.end
      if(mode==='play'&&!onAir){
        acc+=dt
        while(acc>=1/60&&mode==='play'){acc-=1/60;stage.tick(1/60)}
      }
      if(mode==='play')hud()
      if(text&&typed<text.length){
        const x=Math.floor(age*42)
        if(x>typed){typed=x;el('type').textContent=text.slice(0,x)}
      }
      if(mode==='cast')gallery.frame(age,settings.reduced)
      else if(mode==='book')paintStory((el('bookFrame') as HTMLCanvasElement).getContext('2d')!,chapters[n-1][leaf],age,settings.reduced,sound.beat,sound.score.voice,sound.high,age%4>3)
      else if(mode==='menu'){
        titleFrame(el('panorama') as HTMLCanvasElement,stage.art.cover,time,settings.reduced)
        if(!settings.reduced)sound.menu.frame(time)
      }
      else if(age<.2||['play','intro','dialog','outro','ending','alarm','settings'].includes(mode))stage.paint(time,onAir?'broadcast':mode,age,settings.reduced,text)
    }
  }
  requestAnimationFrame(frame)
}
home();requestAnimationFrame(frame)
