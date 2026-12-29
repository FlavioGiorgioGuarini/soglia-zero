export const chapters = [
  ['Fluttuo, orbito', 'Stazione di trasmissione', 0x7fe3e9, 0xff793e,
    'Un disco gira a vuoto nella tua capsula. Sulla busta, a matita, c’è il tuo numero di matricola. Dal solco arriva una voce. «Mi senti ancora?»',
    'Sotto il fruscio compare una firma. NODO. Qualcuno ha spedito il disco prima che esistesse la stazione.'],
  ['Il pianeta delle idee', 'Fonderia del pensiero', 0x91f58a, 0xe9b864,
    'Qui un pensiero si solidifica appena lo pronunci. Ho pensato a casa. La fonderia ha prodotto una porta senza muro.',
    'Dalla porta esce un filo di rame. È ancora caldo. Lo segui fino a una cartina che batte come un cuore.'],
  ['Io sono il viaggio', 'Cartografia vivente', 0x70cffe, 0xffb643,
    'La cartina cancella ogni luogo che lasci. Per sapere chi eri hai sempre tenuto i biglietti. Oggi devi scegliere dove andare.',
    'Le fermate, viste da lontano, disegnano il tuo profilo. All’altezza della gola il percorso si interrompe.'],
  ['Darktar', 'Teatro degli echi', 0xff8664, 0xffcb70,
    'Una figura dietro il sipario ripete ogni tua paura con la voce di un testimone. Una sedia vuota diventa una prova di abbandono.',
    'Dietro il sipario non c’era nessuno. Solo un altoparlante e una pagina piegata in quattro.'],
  ['A Comic Book Saved My Life', 'Biblioteca pieghevole', 0xffdf75, 0xdd719e,
    'A otto anni disegnavi uscite sui muri. Riconosci il tratto. L’ultima vignetta ha la cornice aperta, come una finestra.',
    'La pagina si apre. Per la prima volta vedi una città affollata dall’altra parte del vetro.'],
  ['Il banditore', 'Piazza delle frequenze', 0xffb868, 0x66e8c3,
    'Tre persone nella piazza vogliono la stessa cosa. Farsi sentire. A ogni giro di manopola la più forte copre le altre due.',
    'Le tre voci trovano posto sullo stesso solco. Nella pausa fra due respiri senti il clic di una registrazione.'],
  ['Autovorbit', 'Nodo di ritorno', 0x99a6ff, 0xff7954,
    'La capsula attracca alla stessa banchina per la settima volta. Il nastro si riavvolge ogni volta che NODO prova a dire il tuo nome.',
    'La bobina si ferma sul tuo nome. Eri tu, anni fa, a cancellare i finali dei messaggi che temevi di ascoltare.'],
  ['Curiosity (oltre il bagliore)', 'Osservatorio polare', 0x83ffdc, 0xffd66b,
    'Dietro la luce più vicina c’è una sonda dimenticata. Cerca ancora un punto di vista da cui osservare il buio.',
    'Dalla sonda arriva una foto del lato in ombra della capsula. Sullo scafo qualcuno ha disegnato due occhi.'],
  ['Gli occhi della mente', 'Camera delle lenti', 0xf6a5ff, 0x78edff,
    'Un occhio conserva le cose che vedi. L’altro aggiunge quello che temi. Guardarci dentro insieme richiede un po’ di coraggio.',
    'Le immagini combaciano. Quello che sembrava un pugno chiuso era una mano che proteggeva una perla.'],
  ['Come la musica elettronica', 'Fabbrica del presente', 0x85ecff, 0xff658c,
    'Sui telai scorre il tempo che hai trascorso ad aspettare la frase perfetta. La macchina sa incidere soltanto l’istante presente.',
    'Al primo battito libero la catena rallenta. Resti sospeso tra il rumore del corpo e il silenzio della sala.'],
  ['The NDE', 'Sala extracorporea', 0xe2faff, 0x948cff,
    'Vedi la tua tuta da fuori. Una spia si accende sul petto a ogni parola trattenuta. NODO ha conservato anche quelle.',
    'Rientri nel corpo con un ricordo prestato. Qualcuno, dall’altro capo, ha aspettato una risposta per anni.'],
  ['Pathosfera', 'Faglia del contatto', 0xff98ae, 0xffc787,
    'Qualcosa urta lo scafo. A ogni colpo arriva un bisogno diverso. Il pilota automatico traduce tutto in una sola parola. Attacco.',
    'Ascoltati da vicino, i colpi erano richieste d’attracco. Una piccola flotta prende posto nella tua scia.'],
  ['Cosmonaufrago', 'Porto alla deriva', 0xffce80, 0x60ddd1,
    'Il mare è salito fino alle stelle. Resta poco carburante e nessun faro attivo. Dalla flotta arriva una rotta tracciata a mano.',
    'La capsula tocca terra. Sul molo c’è un giradischi con la puntina sollevata. Manca l’ultima incisione.'],
  ['Perlificat', 'Conchiglia madre', 0xffe69f, 0x83f6ea,
    'Una perla cresce attorno a ciò che irrita la conchiglia. Il tuo disco ha conservato una scheggia di ogni voce incontrata. Decidi cosa lasciarci attorno.',
    'Il disco fa un giro intero. La voce finisce la frase. «Mi senti ancora? Ho lasciato il lato B per te.»']
] as const
export const bosses:Record<number,{name:string,rule:string,pattern:number[],line:string}> = {
  1:{name:'Nucleo del Rumore',rule:'Ripeti la trasmissione',pattern:[1,3,2],line:'Tutto quello che non capisco lo trasformo in rumore.'},
  4:{name:'Il Testimone',rule:'Ribalta la sequenza, dall’ultimo al primo',pattern:[2,1,3,3],line:'Se lo ripeto abbastanza a lungo, diventa vero.'},
  7:{name:'La Bobina',rule:'Avanza ogni cifra di uno. Dopo 3 viene 1',pattern:[3,2,1,2],line:'Hai chiesto tu di restare qui. Hai chiesto tu di restare qui.'},
  11:{name:'Spettro di fase',rule:'Scambia 1 con 3 e 3 con 1, lascia il 2',pattern:[2,3,1,1,2],line:'Da qui riesci a vederti. Ti riconosci?'},
  14:{name:'Madreperla',rule:'Rispondi a ritroso, dall’ultimo al primo',pattern:[3,2,1,3,1,2],line:'Se ti restituisco la voce, che cosa ne farai?'}
}
export const pad=(v:number)=>String(v).padStart(2,'0')
export function code(n:number,round:number){
  const raw=bosses[n].pattern
  if(round===1) return [...new Set(raw)]
  if(n===4||n===14) return raw.slice().reverse()
  return raw.map(d=>n===7?d%3+1:n===11?4-d:d)
}
export type Run={mask:number,phase:'find'|'alarm'|'echo'|'sync'|'decision'|'gate'|'done',choice:number}
export const fresh=():Run=>({mask:0,phase:'find',choice:0})
export const blank=()=>({version:1,last:0,runs:chapters.map(fresh),completed:0})
export function restore(json:string|null){
  try{
    const d=JSON.parse(json||'null')
    if(d.version!==1||!Number.isInteger(d.last)||d.last<0||d.last>14||!Array.isArray(d.runs)||d.runs.length!==14||!Number.isInteger(d.completed)||d.completed<0||d.completed>16383)return blank()
    for(const [i,r] of d.runs.entries()){
      if(!['find','alarm','echo','sync','decision','gate','done'].includes(r.phase)||
        !Number.isInteger(r.mask)||r.mask<0||r.mask>7||![-1,0,1].includes(r.choice)||
        (r.phase!=='find'&&r.mask!==7)||(!bosses[i+1]&&!['find','gate','done'].includes(r.phase)))return blank()
    }
    return d as ReturnType<typeof blank>
  }catch{return blank()}
}
export const stations=(n:number)=>[
  [-5.25+1.3*Math.sin(n*2),1.2+2.6*Math.sin(n)],
  [2.4*Math.cos(n*1.6),-2.6+1.25*Math.cos(n)],
  [5.2+1.1*Math.cos(n*3),1.3+2.35*Math.cos(n*1.5)],
  [0,-7]
]
