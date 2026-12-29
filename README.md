# ORBIT ORBIT · Attraverso l’odio

[Gioca su GitHub Pages](https://flaviogiorgioguarini.github.io/soglia-zero/)

Avventura 2D indipendente in 14 capitoli. Adattamento dal fumetto *Orbit Orbit* di Caparezza, Sergio Bonelli Editore. Scenari e sprite ricreati in pixel art, dialoghi riscritti per il gioco. Il percorso opzionale del manoscritto e del vinile è una proposta ispirata ad *Attraverso l’odio* di Othelloman. Nessuna affiliazione ufficiale.

## Gioca

Usa A e D o le frecce. Spazio o W per saltare. Nei capitoli 01, 07, 08, 12 e 13 vola anche in verticale con W e S. Raccogli tre oggetti, raggiungi il personaggio, leggi la scena e risolvi l’enigma. Premi Avanza o E per seguire automaticamente il percorso fino all’incontro. Nei capitoli 04, 07, 09 e 11 tieni premuto Z oppure Impulso e schiva i colpi. Attraversa il varco per terminare ciascuna tappa.

Usa Esc per la pausa, I per gli indizi. Il salvataggio locale conserva gli oggetti, la fase e i capitoli completati. La versione 2 conserva separatamente i progressi della precedente edizione 3D. Opzioni per volume, muto, movimento ridotto e CRT. La superficie Canvas 640 × 360 viene ingrandita a fattori interi dove lo spazio lo consente. Su telefoni piccoli prova l’orientamento orizzontale.

## Audio e diritti

Effetti Web Audio originali. Nessun master musicale, video, scansione del fumetto o voce dell’artista distribuiti. In Opzioni e audio scegli il capitolo e seleziona la registrazione autorizzata dal dispositivo. Il file rimane nel browser fino alla chiusura o ricarica. Puoi importare nello stesso modo un elenco JSON di eventi verificati con campi time in secondi e label testuale. Il motore segue currentTime. Non sono inclusi tempi musicali inventati.

Per la sola preparazione locale usa `sh tools/import-audio.sh 01 /percorso/master.flac`. FFmpeg crea una copia WAV e le varianti OGG e AAC. I file in src/licensed sono esclusi da Git e incorporati nelle build locali. Controlla i diritti prima di distribuire una copia con registrazioni.

## Sviluppo

Node 24. Esegui `npm ci --ignore-scripts`, `npm run dev`, `npm test`, `npm run build` e `node tools/offline.mjs` per ottenere il file HTML autonomo. La pipeline Pages pubblica dist dopo ogni push riuscito su main. Il tag v1.0.0 conserva la release precedente.

Per il test completo usa `node tools/run2d.mjs webkit http://127.0.0.1:4173/ .local/results` dopo npm run preview. È supportato anche chromium. La variabile BROWSER_PATH può indicare un eseguibile Playwright già disponibile.

Flavio Giorgio Guarini · Sviluppo assistito da Codex.
