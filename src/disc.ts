// The labels and serials are fictitious and have no external use.
const message=[
  'Ho inciso la domanda sul bordo, dove la puntina rischia di scivolare. Per trovarla devi cominciare piano.',
  'La casa con la porta senza muro l’ho disegnata io. Volevo che tu potessi entrare da ogni parte.',
  'Conservo ancora i tuoi biglietti. Sul retro di ognuno c’è il ritratto di un passeggero sconosciuto.',
  'Quella sera la sedia era vuota perché ero fuori a cercarti. Il teatro aveva già chiuso.',
  'Disegnavi finestre sul muro della cucina. Quando abbiamo traslocato ne ho tagliata una via insieme all’intonaco.',
  'In piazza mancava un microfono. Ce lo siamo passati di mano per tutta la sera.',
  'Ogni volta che cancellavi la fine di una frase, rimettevo la bobina da capo. Pensavo di aver sbagliato io.',
  'Ho mandato una sonda con un solo incarico. Riportare una fotografia in cui ci fossimo entrambi.',
  'Quel pugno conteneva il bottone che ti mancava sulla manica. Sembrava una perla.',
  'Sul tavolo è rimasto il segno delle tue dita. Battevano sempre lo stesso ritmo prima di una domanda difficile.',
  'Quando hai smesso di parlare ho avvicinato il microfono. Volevo sentire se respiravi ancora.',
  'Il primo colpo sullo scafo era il mio. Avevo paura di bussare troppo forte.',
  'Ho disegnato il porto dove ricordavo la tua casa. Mi sono accorto dopo che era la nostra.',
  'Una copia di questo disco è partita con te. L’altra ha tenuto aperta la porta per tutti questi anni.'
]
message.splice(3,0,'Il segnale è tornato più debole. Ma adesso so dove cercarti.')
export const serial=(n:number)=>String(71+(n-1)*17).padStart(3,'0')
export function deck(host:HTMLElement,n:number,found:boolean,unlock:()=>void,click:()=>void){
  const wanted=serial(n)
  const p=(n*5+5)%8
  const labels=Array.from({length:8},(_,i)=>String((+wanted+i*113)%1000).padStart(3,'0'))
  let step=p||3
  host.innerHTML=`
    <div class="turntable"><div class="disc">
      ${labels.map((v,i)=>`<span style="transform:rotate(${i*45}deg)">${v}</span>`).join('')}
      <strong>SOGLIA<br>•<br>ZERO</strong></div></div>
    <div class="slip"><small>MANOSCRITTO　/　${String(n).padStart(2,'0')}</small>
      <b>N° ${wanted}</b><div>«Posa la puntina dove ritrovi il mio numero.»</div>
    </div>
    <div class="transport">
      <button class="key" data-rotate="-1" aria-label="Numero precedente">◀</button>
      <button class="key primary" data-needle>Leggi il solco</button>
      <button class="key" data-rotate="1" aria-label="Numero successivo">▶</button>
    </div>
    <div id="groove" role="status"></div>`
  const disc=host.querySelector<HTMLElement>('.disc')!
  const note=host.querySelector<HTMLElement>('#groove')!
  const controls=host.querySelector<HTMLElement>('.transport')!
  function update(){
    disc.style.transform='rotate('+(-step*45)+'deg)'
    note.textContent='Sotto la puntina　/　'+labels[(step%8+8)%8]
  }
  function reveal(){
    step=Math.round(step/8)*8
    update()
    controls.hidden=true
    note.textContent=message[n-1]
    note.classList.add('engraved')
  }
  if(found)reveal()
  else update()
  host.onclick=e=>{
    const button=(e.target as Element).closest('button')
    if(!button||controls.hidden)return
    if(button.dataset.rotate){
      step+=Number(button.dataset.rotate)
      click()
      update()
    }else if(step%8===0){
      reveal()
      unlock()
    }else{
      note.textContent='Il solco è muto. Usa le frecce per allineare '+wanted+' al triangolo.'
    }
  }
  return ()=>{host.onclick=null}
}
