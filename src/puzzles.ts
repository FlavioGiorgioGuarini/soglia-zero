import './puzzles.css'

// Ordered by chapter. The player can discover the three fragments in any order.
export const clues: string[][] = [
  ['La Scia unisce due segnali.', 'Solo la Torre può emettere il primo impulso.', 'L’Orbita trattiene l’ultimo impulso.'],
  ['L’idea entra da sinistra, in alto.', 'Il flusso deve toccare tutti e quattro i gomiti.', 'L’uscita è in alto a destra.'],
  ['Prima di lasciare il ponte, visita A e poi B.', 'Una lastra spezzata non regge il peso.', 'Tornare su una casella annulla i passi successivi.'],
  ['Il registro distingue i fatti dalle supposizioni.', 'Un silenzio non dimostra l’intenzione di ferire.', 'Un sensore misura tempo e distanze, non i sentimenti.'],
  ['Una mano raccoglie la matita prima di tracciare il varco.', 'Il varco esiste solo quando il tratto si chiude.', 'Il passaggio viene prima della pagina bianca.'],
  ['Ci sono sei tacche di energia in tutto.', 'Il coro deve avere una tacca più della voce.', 'L’eco ne vuole una in meno della voce.'],
  ['Ogni impulso inverte due luci consecutive.', 'Il settore 6 continua sul settore 1.', 'Spegni e riaccendi finché brillano tutti e sei.'],
  ['L’oggetto è nella metà est, in C o D.', 'Il numero della riga è pari.', 'Dista tre passi da A2, senza diagonali.'],
  ['Cerca una croce di cinque punti.', 'Le lenti si sommano, anche se le accendi in ordine diverso.', 'Gli angoli della lente finale sono tutti spenti.'],
  ['Quattro colpi in otto passi.', 'Il primo e l’ultimo passo sono colpi.', 'Due pause seguono il primo colpo e altre due il terzo.'],
  ['All’uscita, il corpo si è mosso a nord.', 'Poi due passi a est.', 'Infine un passo a sud. Rientra sulla stessa traccia.'],
  ['Una risposta deve rispettare ciò che viene chiesto.', 'Chi chiede distanza non vuole essere trattenuto.', 'Il silenzio condiviso può essere una risposta.'],
  ['A bordo restano sette unità di carburante.', 'Il Faro ha lanciato un SOS. Raggiungilo prima del porto.', 'Dal Faro occorrono ancora due unità per l’attracco.'],
  ['Ogni riga deve sommare quindici.', 'Ogni colonna deve dare lo stesso risultato.', 'Il cuore vale cinque e gli angoli restano fermi.']
]

interface Program {
  title: string
  objective: string
  help: [string, string]
  initial: number[]
  draw: (v: number[]) => string
  play: (v: number[], key: number) => string | void
  passed: (v: number[]) => boolean
  // Only for switches and other arrangements where the player explicitly commits a mix.
  verify?: string
}

const equal = (v: number[], target: number[]) => v.length === target.length && target.every((n, i) => v[i] === n)
const row = (n: number, contents: string, extra = '') =>
  `<div class="pzl-grid ${extra}" style="--cells:${n}">${contents}</div>`
const pick = (key: number, label: string, active?: boolean, description?: string) =>
  `<button type="button" class="pzl-key" data-pick="${key}"${active == null ? '' : ` aria-pressed="${active}"`}${description ? ` aria-label="${description}"` : ''}>${label}</button>`
const status = (s: string) => `<div class="pzl-read">${s}</div>`
const indices = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('')
const slot = (text: string) => `<span class="pzl-slot">${text}</span>`
const ordering = (answer: number[], message: string) => (v: number[], k: number) => {
  v.push(k)
  if (v.length === answer.length && !equal(v, answer)) {
    v.length = 0
    return message
  }
}
function swap(v: number[], k: number) {
  const end = v.length - 1
  const i = v[end]!
  if (i === -1) v[end] = k
  else {
    const n = v[i]!
    v[i] = v[k]!
    v[k] = n
    v[end] = -1
  }
}
const signals = ['Orbita', 'Torre', 'Scia']
const glyph = (shape: string) => `<svg class="pzl-glyph" viewBox="0 0 64 36" aria-hidden="true">${shape}</svg>`
const sigils = [
  '<circle cx="32" cy="18" r="10"/><ellipse cx="32" cy="18" rx="26" ry="5" transform="rotate(-20 32 18)"/>',
  '<path d="M25 32L32 10L39 32M28 23H36M22 32H42M24 7Q18 13 24 19M40 7Q46 13 40 19M20 3Q10 13 20 23M44 3Q54 13 44 23"/>',
  '<path d="M3 26L37 14M16 28L38 19M19 15L37 10"/><circle cx="45" cy="13" r="6"/>'
]
const frames = [
  '<path d="M23 32V5H43V32M9 22H54L48 16M54 22L48 28"/><circle cx="34" cy="13" r="3"/>',
  '<path d="M20 28L23 19L45 3L50 10L28 26L20 28M23 19L28 26M40 7L45 14M7 30H55"/>',
  '<path d="M21 33V3H37L44 10V33ZM37 3V10H44"/>',
  '<path d="M12 32H50M16 28V18Q16 4 32 4Q48 4 48 18V28ZM22 27V18Q22 10 32 10Q42 10 42 18V27"/>'
]

const corners = ['destra e basso', 'sinistra e basso', 'sinistra e alto', 'destra e alto']
const logs = ['Ci hanno esclusi.', 'Silenzio da 17 s.', 'Ci vogliono soli.', 'Portello a 6 m.']
const panels = ['Il lettore passa oltre', 'La mano raccoglie la matita', 'Resta una pagina bianca', 'Il tratto chiude il varco']
const voices = ['Coro', 'Voce', 'Eco']
const lenses = [0b010011000, 0b110110011, 0b000100010]
const bitmap = (bits: number) => `<span class="pzl-bits" aria-hidden="true">${indices(9, i =>
  `<i class="${bits & (1 << (8-i)) ? 'lit' : ''}"></i>`)}</span>`
const projected = (v: number[]) => v.reduce((mask, lit, i) => lit ? mask | lenses[i]! : mask, 0)
const compass = ['↑ Nord', '→ Est', '↓ Sud', '← Ovest']
const pleas = ['Lasciami spazio.', 'Resta in silenzio.', 'Mi aiuti a uscire?']
const replies = ['Ti mostro la porta.', 'Mi allontano.', 'Resto qui e taccio.']
const sectors = ['Relitto', 'Rottami', 'Vela', 'Faro', 'Baia', 'Porto']
const paths: number[][] = [[1,2], [3,4], [3,4], [5], [5], []]
const cost: number[][] = [[2,3], [4,2], [2,3], [2], [1], []]
const spent = (v: number[]) => v.slice(1).reduce((total, dest, i) =>
  total + cost[v[i]!]![paths[v[i]!]!.indexOf(dest)]!, 0)
const cross = 0b010111010
export const programs: Program[] = [
  {
    title: 'Rilancio orbitale',
    objective: 'Trasmetti i tre impulsi nel giusto ordine.',
    help: ['Chi emette il segnale? Chi lo riceve?', 'Premi Torre → Scia → Orbita.'],
    initial: [],
    draw: v => row(3, indices(3, i => slot(signals[v[i]!] ?? '·'))) +
      row(3, signals.map((s, i) => pick(i, glyph(sigils[i]!)+s, v.includes(i))).join('')),
    play: ordering([1,2,0], 'Il segnale si è disperso. Riparti dalla sorgente.'),
    passed: v => equal(v,[1,2,0])
  },
  {
    title: 'Stampo delle idee',
    objective: 'Ruota i gomiti con un tocco. Forma un tubo continuo tra le frecce.',
    help: ['Il tubo deve scendere a sinistra e risalire a destra.', 'Dopo il ripristino, tocca due volte in alto a sinistra e una volta ciascuno degli altri tre.'],
    initial: [3,3,2,1],
    draw: v => row(2, v.map((d,i) => pick(i,
      `<svg viewBox="0 0 64 64" aria-hidden="true"><path transform="rotate(${90*d} 32 32)" d="M66 32H44Q32 32 32 44V66" /></svg>`,
      undefined, `Gomito ${i+1}, aperto a ${corners[d]}. Ruota.`)).join(''), 'pzl-pipes'),
    play(v,k) { v[k] = (v[k]!+1)%4 },
    passed: v => equal(v,[1,0,3,2]),
    verify: 'Immetti flusso'
  },
  {
    title: 'La rotta si scrive',
    objective: 'Tocca una casella adiacente alla tua posizione ◆. Arriva a Fine passando da A e B.',
    help: ['Parti in alto, poi svolta a destra. Niente diagonali.', 'Dal via, procedi ↑ → → ↓ → ↑ ↑.'],
    initial: [8],
    draw(v) {
      const tiles = ['×','·','·','Fine','·','A','·','·','Via','×','B','·']
      return row(4, tiles.map((s,i) =>
        s === '×' ? slot('×') : pick(i, i === v[v.length-1] ? '◆ ' + s : s,
          v.includes(i), `Riga ${1+Math.floor(i/4)}, colonna ${1+i%4}, ${s}${i === v[v.length-1] ? ', posizione corrente' : ''}`)
      ).join('')) + status(`A ${v.includes(5) ? '✓' : '–'} &nbsp; B ${v.includes(10) ? '✓' : '–'}`)
    },
    play(v,k) {
      const from = v[v.length-1]!
      if (Math.abs(k%4-from%4) + Math.abs(Math.floor(k/4)-Math.floor(from/4)) !== 1)
        return 'Scegli una casella vicina, in verticale o orizzontale.'
      if (k === 10 && !v.includes(5)) return 'La prima tappa è A.'
      if (k === 3 && !v.includes(10)) return 'Prima attraversa entrambi i punti di controllo.'
      if (v.includes(k)) v.splice(v.indexOf(k)+1)
      else v.push(k)
    },
    passed: v => v.includes(10) && v[v.length-1] === 3
  },
  {
    title: 'Filtro del sospetto',
    objective: 'Lascia passare solo i due messaggi che riportano un fatto misurabile.',
    help: ['Escludi gli intenti attribuiti a chi è dall’altra parte.', 'Seleziona Silenzio da 17 s e Portello a 6 m.'],
    initial: [0,0,0,0],
    draw: v => row(2, logs.map((s,i) => pick(i, s, !!v[i])).join('')),
    play(v,k) { v[k] = 1-v[k]! },
    passed: v => equal(v,[0,1,0,1]),
    verify: 'Filtra il registro'
  },
  {
    title: 'Fuori dalla pagina',
    objective: 'Ricostruisci la storia dall’1 al 4. Tocca due vignette per scambiarle.',
    help: ['La matita apre la sequenza, il foglio vuoto la chiude.', 'Ordina mano → tratto → lettore → pagina.'],
    initial: [0,1,2,3,-1],
    draw: v => row(2, indices(4, i => pick(i, `<small>0${i+1}</small>${glyph(frames[v[i]!]!)}${panels[v[i]!]}`, v[4] === i))),
    play: swap,
    passed: v => equal(v,[1,3,0,2,-1]),
    verify: 'Sfoglia'
  },
  {
    title: 'Nessuna voce coperta',
    objective: 'Abbassa un canale con − per liberare energia, poi alzane un altro con +.',
    help: ['La voce è a metà tra il coro e l’eco.', 'Porta Coro a 3, Voce a 2 ed Eco a 1.'],
    initial: [1,1,4],
    draw: v => row(3, voices.map((s,i) =>
      `<div class="pzl-channel">${pick(i,'+',undefined,'Alza '+s)}<strong>${s} · ${v[i]}</strong><span class="pzl-meter" aria-hidden="true">${indices(6, n => `<i class="${n<v[i]!?'lit':''}"></i>`)}</span>${pick(i+3,'−',undefined,'Abbassa '+s)}</div>`
    ).join('')) + status(`Riserva &nbsp; ${6-v.reduce((a,b)=>a+b)} / 6`),
    play(v,k) {
      if (k<3 && v.reduce((a,b)=>a+b) === 6) return 'Riserva vuota. Libera una tacca con −.'
      if (k>=3 && !v[k%3]) return 'Canale già a zero.'
      v[k%3] = v[k%3]! + (k<3 ? 1 : -1)
    },
    passed: v => equal(v,[3,2,1]),
    verify: 'Vai in onda'
  },
  {
    title: 'Circuito di ritorno',
    objective: 'Accendi tutti i settori. Ogni tasto inverte il proprio settore e il successivo.',
    help: ['Inizia da una luce spenta e sposta il buio in avanti.', 'Dopo il ripristino premi, nell’ordine, 1 → 2 → 3.'],
    initial: [0,1,1,0,1,1],
    draw: v => row(3, v.map((n,i)=>pick(i,`${i+1} ${n?'●':'○'}<small>→ ${i===5?1:i+2}</small>`, !!n)).join('')) +
      status(`${v.reduce((a,b)=>a+b)} / 6 attivi`),
    play(v,k) {
      v[k] = 1-v[k]!
      v[(k+1)%6] = 1-v[(k+1)%6]!
    },
    passed: v => v.every(Boolean),
    verify: 'Chiudi l’anello'
  },
  {
    title: 'Oltre il riflesso',
    objective: 'Triangola l’oggetto sulla carta celeste. Un passo vale una casella in orizzontale o verticale.',
    help: ['Confronta le distanze di C2, D2, C4 e D4 dal punto A2.', 'Da A2 muoviti a destra tre volte. Seleziona D2.'],
    initial: [-1],
    draw: v => row(4, indices(16, i=>pick(i,`${'ABCD'[i%4]}${1+Math.floor(i/4)}${i===4?' ✦':''}`,v[0]===i))),
    play(v,k) { v[0] = k },
    passed: v => v[0] === 7,
    verify: 'Punta il telescopio'
  },
  {
    title: 'Camera oscura',
    objective: 'Attiva le lenti per far coincidere la proiezione con la croce. Ripremi per spegnerle.',
    help: ['Scarta la lente che aggiunge luce negli angoli.', 'Attiva solo le lenti I e III.'],
    initial: [0,0,0],
    draw(v) {
      const field = projected(v)
      const captions = ['Lente I, luce in alto, al centro e a destra', 'Lente II, luce anche negli angoli', 'Lente III, luce a sinistra e in basso']
      return row(2,slot('Modello'+bitmap(cross))+slot('Proiezione'+bitmap(field))) +
        row(3, lenses.map((bits,i)=>pick(i,`Lente ${'I'.repeat(i+1)}${bitmap(bits)}`, !!v[i], captions[i])).join(''))
    },
    play(v,k) { v[k] = 1-v[k]! },
    passed: v => projected(v) === cross,
    verify: 'Metti a fuoco'
  },
  {
    title: 'Otto passi',
    objective: 'Tocca le celle per scrivere il ritmo. ● indica un colpo, ○ una pausa.',
    help: ['La prima metà si ripete identica nella seconda.', 'Lascia accesi i passi 1, 4, 5 e 8.'],
    initial: [0,0,0,0,0,0,0,0],
    draw: v => row(4, v.map((on,i)=>pick(i, `${i+1} ${on?'●':'○'}`,!!on)).join(''), 'pzl-steps') +
      `<div aria-hidden="true" class="pzl-track">${v.map((on,i)=>`<i class="${on?'lit':''}" style="--step:${i}"></i>`).join('')}</div>` +
      status(`${v.reduce((a,b)=>a+b)} colpi / ${8-v.reduce((a,b)=>a+b)} pause`),
    play(v,k) { v[k] = 1-v[k]! },
    passed: v => equal(v,[1,0,0,1,1,0,0,1]),
    verify: 'Sincronizza'
  },
  {
    title: 'Ritorno al corpo',
    objective: 'Ripercorri i quattro passi a ritroso. Inverti sia l’ordine sia le direzioni.',
    help: ['L’ultimo passo è a sud, quindi il primo al ritorno è a nord.', 'Scegli Nord → Ovest → Ovest → Sud.'],
    initial: [],
    draw: v => row(4,indices(4, i=>slot((compass[v[i]!] ?? '·').slice(0,1)))) +
      row(2,compass.map((s,i)=>pick(i,s)).join('')),
    play: ordering([0,3,3,2], 'La traccia sfuma. Prova a partire dalla fine.'),
    passed: v => equal(v,[0,3,3,2])
  },
  {
    title: 'La distanza giusta',
    objective: 'Scegli una richiesta a sinistra e la risposta corrispondente a destra.',
    help: ['Una richiesta d’aiuto ha bisogno di una via d’uscita.', 'Abbina spazio a Mi allontano, silenzio a Resto qui, uscire a Ti mostro.'],
    initial: [-1,0,0,0],
    draw(v) {
      return row(2, indices(3, i =>
        (v[i+1] ? slot('✓ '+pleas[i]) : pick(i,pleas[i]!,v[0]===i)) +
        (v[(i+2)%3+1] ? slot('✓ '+replies[i]) : pick(i+3,replies[i]!))
      ))
    },
    play(v,k) {
      if (k<3) v[0] = k
      else if (v[0] === -1) return 'Ascolta prima una richiesta a sinistra.'
      else if ((v[0]!+1)%3 !== k-3) return 'Questa risposta lascia inascoltata la richiesta.'
      else {
        v[v[0]!+1] = 1
        v[0] = -1
      }
    },
    passed: v => equal(v, [-1,1,1,1])
  },
  {
    title: 'Ultima deriva',
    objective: 'Scegli la prossima tappa. Salva il Faro e raggiungi il Porto con il carburante rimasto.',
    help: ['La tratta più economica all’inizio allunga il viaggio.', 'Dopo il ripristino scegli Vela → Faro → Porto.'],
    initial: [0],
    draw(v) {
      const current = v[v.length-1]!
      return status(v.map(i=>sectors[i]).join(' → ')) + status(`Carburante &nbsp; ${7-spent(v)} / 7`) +
        row(2, paths[current]!.map((n,i)=>pick(n,`${sectors[n]} · −${cost[current]![i]}`)).join('') +
          (v.length>1 ? pick(6,'↶ Indietro') : '')) +
        status('Rottami → Faro 4 / Baia 2<br>Vela → Faro 2 / Baia 3<br>Baia → Porto 1')
    },
    play(v,k) {
      if (k === 6) { v.pop(); return }
      if (k === 5 && !v.includes(3)) return 'Il Faro attende ancora. Torna indietro.'
      v.push(k)
      if (spent(v)>7) {
        v.pop()
        return 'Carburante insufficiente. Torna indietro e prova un’altra rotta.'
      }
    },
    passed: v => v.includes(3) && v.includes(5) && spent(v)<=7
  },
  {
    title: 'La perla comune',
    objective: 'Ricomponi le nove perle. Tocca due numeri mobili per scambiarli e bilancia tutte le linee.',
    help: ['Calcola il numero mancante tra 8 e 6, poi tra 8 e 4.', 'Scambia 9 con 1, poi 7 con 3. La prima riga deve essere 8 · 1 · 6.'],
    initial: [8,9,6,7,5,3,4,1,2,-1],
    draw(v) {
      const total = (a:number,b:number,c:number) => v[a]! + v[b]! + v[c]!
      const lines = [total(0,1,2),total(3,4,5),total(6,7,8),total(0,3,6),total(1,4,7),total(2,5,8)]
      return row(3, indices(9, i=> i%2 ? pick(i,String(v[i]),v[9]===i) : slot(String(v[i]))),'pzl-pearl') +
        status(`Linee a 15 &nbsp; ${lines.filter(n=>n===15).length} / 6`)
    },
    play: swap,
    passed: v => equal(v,[8,1,6,3,5,7,4,9,2,-1]),
    verify: 'Libera la perla'
  }
]

// No global listeners, dynamic user content, timers or hidden state shared across consoles.
clues.splice(3,0,['Segui la scia luminosa.', 'Poi compi un’orbita.', 'La torre riceve il segnale.'])
programs.splice(3,0,{...programs[0],title:'Eco di ritorno',objective:'Ricostruisci il percorso del segnale riflesso.',
  help:['La torre riceve per ultima.', 'Scia → Orbita → Torre.'],play:ordering([2,0,1],'Eco fuori fase. Riparti dalla scia.'),passed:v=>equal(v,[2,0,1])})
export function puzzle(host: HTMLElement, chapter: number, solved: () => void, feedback: (ok: boolean) => void): () => void {
  const program = programs[chapter-1]!
  const root = document.createElement('section')
  root.className = 'pzl'
  root.setAttribute('aria-label', program.title)
  root.dataset.chapter = String(chapter)
  root.innerHTML = `
    <h2>${program.title}</h2>
    <p class="pzl-objective">${program.objective}</p>
    <ol>${clues[chapter-1]!.map(s=>`<li>${s}</li>`).join('')}</ol>
    <div class="pzl-board"></div>
    <div class="pzl-notice" role="status" aria-live="polite"></div>
    <div class="pzl-actions">
      <button type="button" data-do="reset">Ripristina</button>
      <button type="button" data-do="hint">Indizio</button>
      ${program.verify ? `<button type="button" data-do="verify">${program.verify}</button>` : ''}
    </div>`
  host.append(root)
  const board = root.querySelector<HTMLElement>('.pzl-board')!
  const notice = root.querySelector<HTMLElement>('.pzl-notice')!
  const hint = root.querySelector<HTMLButtonElement>('[data-do="hint"]')!
  let value = [...program.initial]
  let failures = 0
  let help = 0
  let complete = false
  function redraw(focusKey?: number) {
    board.innerHTML = program.draw(value)
    if (focusKey !== undefined) {
      const next = board.querySelector<HTMLButtonElement>(`[data-pick="${focusKey}"]`) ?? board.querySelector('button')
      next?.focus({preventScroll:true})
    }
  }
  function announce(s: string, error = false) {
    notice.textContent = s
    notice.classList.toggle('pzl-error',error)
  }
  function assist() {
    help = Math.min(2,help+1)
    hint.textContent = 'Soluzione'
    announce(program.help[help-1]!)
  }
  function reject(message: string) {
    failures++
    if (failures === 2) help = Math.max(help,1)
    else if (failures >= 3) help = 2
    if (help) hint.textContent = 'Soluzione'
    announce(message + (help ? ' '+program.help[help-1] : ''),true)
    feedback(false)
  }
  function finish() {
    complete = true
    feedback(true)
    solved()
  }
  function onClick(event: MouseEvent) {
    if (complete || !(event.target instanceof Element)) return
    const btn = event.target.closest('button')
    if (!btn || !root.contains(btn)) return
    const action = btn.dataset.do
    if (action === 'hint') { assist(); return }
    if (action === 'reset') {
      value = [...program.initial]
      redraw()
      announce(help ? program.help[help-1]! : 'Configurazione iniziale ripristinata.')
      return
    }
    if (action === 'verify') {
      if (program.passed(value)) finish()
      else reject('Configurazione incompleta. Riprova.')
      return
    }
    if (btn.dataset.pick === undefined) return
    const key = Number(btn.dataset.pick)
    const error = program.play(value,key)
    redraw(key)
    if (error) reject(error)
    else if (!program.verify && program.passed(value)) finish()
    else {
      announce(help ? program.help[help-1]! : '')
      feedback(true)
    }
  }
  redraw()
  root.addEventListener('click',onClick)
  return () => {
    complete = true
    root.removeEventListener('click',onClick)
    root.remove()
  }
}
