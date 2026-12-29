# SOGLIA ZERO

Una capsula in orbita. Una busta numerata, un disco e una voce interrotta. Esplora la stazione, rimetti insieme i segnali e scegli cosa lasciare sul secondo lato.

Avventura 3D indipendente in italiano, in 14 capitoli. La proposta accosta *Attraverso l’odio* di Othelloman e *Orbit Orbit* di Caparezza. Le due opere restano distinte. I titoli dei capitoli seguono *Orbit Orbit*. Questa interpretazione non ufficiale usa un racconto originale, senza riprodurre tavole, registrazioni, testi musicali o filmati degli artisti.

[Apri il gioco su GitHub Pages](https://flaviogiorgioguarini.github.io/soglia-zero/)

## Giocare

Apri con un browser recente con WebGL 2 e accelerazione grafica attiva. Inizia il viaggio oppure seleziona un capitolo. Raccogli tre segnali, esamina gli indizi, attiva la console e attraversa la soglia. Nei capitoli 01, 04, 07, 11 e 14 affronti anche il Nucleo. Le scelte modificano il colore del passaggio e la conclusione. Ogni capitolo recuperato aggiunge una perla all’anello.

| Azione | Comando |
|---|---|
| Muoversi, correre | WASD, Maiusc o levetta touch |
| Guardare | Trascina, frecce o M per catturare il mouse |
| Raggiungere un segnale | Premi il suo nome o 1, 2, 3. Con 4 raggiungi la console o la soglia |
| Interagire da vicino | E |
| Archivio, pausa | I, Esc |
| Rispondere al Nucleo | 1, 2, 3 oppure i pulsanti a schermo |
| Controller standard, se disponibile | Leve per muoversi e guardare, A per usare, X per raggiungere, Y per leggere, croce per navigare, Start per il menu |

Scegli **Indizi → Disco e manoscritto** per un percorso facoltativo. Allinea il numero della nota al triangolo sul vinile e premi **Leggi il solco**. Ogni capitolo contiene un messaggio diverso. I numeri sono inventati per il gioco.

Premi Indizio due volte per leggere la soluzione di un enigma. Il salvataggio locale conserva l’ultimo capitolo, i segnali, le fasi dei confronti e i capitoli completati. La posizione precisa, le singole mosse di un enigma e le sequenze parziali si azzerano quando lasci la scena. I progressi restano nel browser in uso. Il file offline può avere un salvataggio separato. Alcune modalità private non conservano i dati.

Le impostazioni includono volume, sensibilità, qualità, effetto CRT, scia della camera e movimento ridotto con spostamento assistito immediato. In caso di cali prova la qualità bassa. La qualità alta attiva il riflesso planare nella camera delle lenti.

## Sviluppo e verifica

Con Node 24 e npm dalla cartella del progetto

```sh
npm ci --ignore-scripts
npm run dev
npm test
npm run build
npm run preview -- --port 4219
```

Per le prove con un browser Playwright già disponibile, esegui in un secondo terminale

```sh
node tools/smoke.mjs chromium http://127.0.0.1:4219/ full
node tools/smoke.mjs webkit http://127.0.0.1:4219/ touch
```

Puoi impostare BROWSER_PATH per indicare un eseguibile compatibile. Le schermate rimangono in .local. Dopo la build, `node tools/offline.mjs` crea un solo file HTML nella cartella .local/backup. Aprilo direttamente anche senza connessione.

Il workflow Pages pubblica dist a ogni push su main che supera test e compilazione. Per distribuire una modifica locale, controllare i file inclusi, fare commit e push. Verificare poi l’esito di GitHub Actions e ricaricare il sito. Per ripristinare una versione usare un nuovo commit di revert.

## Struttura e materiali

- src/story.ts contiene episodi, checkpoint e regole del Nucleo. src/main.ts gestisce interfaccia, navigazione, input e regia.
- src/world.ts, src/scenery.ts e src/resonance.ts costruiscono con Three.js le ambientazioni, i materiali e gli effetti. Il ricevitore originale si rigenera con `blender --background --factory-startup --python tools/forge.py`.
- src/puzzles.ts contiene gli enigmi. tools/check-puzzles.mjs verifica le configurazioni e le soluzioni. tools/smoke.mjs attraversa la campagna usando i comandi visibili.
- src/audio.ts genera gli effetti con Web Audio. Solo in locale, per una registrazione fornita e autorizzata, `sh tools/import-audio.sh 01 /percorso/sorgente.wav` genera una copia MP3 con FFmpeg. Le tracce da 01 a 14 in src/licensed sono escluse da Git ma vengono incorporate in ogni build locale. Controllare i permessi di distribuzione prima di condividere tali build.
- Registro dei materiali in [ASSETS.csv](ASSETS.csv). Three.js è distribuito secondo la [licenza MIT](public/THREE-LICENSE.txt). Nessun font esterno, account, tracker o servizio audio obbligatorio.

Progetto di Flavio Giorgio Guarini. Sviluppo assistito da Codex. Il progetto non implica l’adesione degli artisti né una partnership ufficiale.
