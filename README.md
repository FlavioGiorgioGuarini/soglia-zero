# ORBIT ORBIT · Attraverso l’odio

[Gioca su GitHub Pages](https://flaviogiorgioguarini.github.io/soglia-zero/)

Avventura 2D indipendente in 14 livelli. Adattamento dal fumetto *Orbit Orbit* di Caparezza, Sergio Bonelli Editore. Scenari e sprite ricreati in pixel art, dialoghi riscritti per il gioco. Il percorso opzionale del manoscritto e del vinile è una proposta ispirata ad *Attraverso l’odio* di Othelloman. Nessuna affiliazione ufficiale.

## Gioca

Premi **F** per entrare e uscire dallo schermo intero. Puoi usare anche il comando nel menu principale, in pausa o il pulsante con i quattro angoli accanto a **Indizi**. L’occhio sulla copertina nasconde e mostra i comandi.

Usa A e D o le frecce. Spazio o W per saltare. Nei capitoli 01, 07, 08, 12 e 13 vola anche in verticale con W e S. Raccogli tre oggetti, raggiungi il personaggio, leggi la scena e risolvi l’enigma. Premi Avanza o E per seguire automaticamente il percorso fino all’incontro. Nei capitoli 04, 07, 09 e 11 tieni premuto Z oppure Impulso e schiva i colpi. Attraversa il varco per terminare ciascuna tappa.

Dopo l’enigma e gli eventuali combattimenti, segui la musica fino all’ultima nota. Raccogli gli oggetti sulla linea tratteggiata, cerca gli anelli d’oro e colpisci i nemici rossi con Z. Ogni sezione del brano cambia la missione indicata in alto. E commuta tra assistenza e comandi manuali. Sbagliare interrompe la combo. Il varco finale si apre soltanto quando il lettore termina la traccia. Se stai ancora risolvendo l’enigma o affrontando un boss puoi concludere con calma.

Ogni traccia ha otto vignette animate. Premi X, B sul gamepad o tocca la vignetta per attivarla sul battito e guadagnare 250 punti. A seconda della scena puoi attirare le note, respingere ostacoli, ottenere uno scudo o raddoppiare i punti per qualche secondo. Puoi rivedere le scene da Indizi → Vignette e a fine capitolo.

Usa Esc per la pausa, I per gli indizi. Il salvataggio locale conserva gli oggetti, la fase, i punti e la posizione nella traccia. Riprendi torna al checkpoint. Scegliendo direttamente un capitolo cominci dalla sua introduzione. La versione 3 tiene separati i salvataggi dalle due edizioni precedenti. Opzioni per volume, muto, movimento ridotto e CRT. La copertina animata si adatta alla finestra. La superficie di gioco Canvas 640 × 360 si adatta alla finestra senza deformare la scena. Puoi scegliere la scala intera dei pixel nelle opzioni. Su telefoni piccoli prova l’orientamento orizzontale.

## Volti e versi a tempo

Nel menu principale apri **Volti del fumetto**. Scegli un personaggio con le frecce o dall’elenco e tocca un’espressione per vederla animata. Tocca di nuovo per fermarla. La galleria raccoglie 34 ritratti, incluse diverse età e trasformazioni dei protagonisti. Ogni ritratto ha 24 espressioni distinte e 12 forme della bocca.

Caparezza canta sullo sfondo dei 14 capitoli. In 52 passaggi entrano tre compagni. Nel primo capitolo, a 3:11, si vedono il responsabile del backstage, Edo e un musicista della band. I ruoli e i punti di ingresso sono scelte di regia ispirate al fumetto e alle frasi dei brani. I tre coristi cantano all’unisono con la voce isolata dal mix. Il gioco legge il labiale ogni 20 ms e assegna a ciascun personaggio sguardi, gesti e reazioni proprie. Nei dialoghi senza voce registrata il movimento delle labbra segue la comparsa del testo.

Con Movimento ridotto restano il labiale e i cambi d’espressione. Il punto rosso segue la parola stimata nella nuvoletta. Le frasi disponibili sono estratti trascritti dalle registrazioni fornite. Nei passaggi strumentali o privi di una trascrizione affidabile compaiono note animate. Le parole e i loro tempi possono contenere imprecisioni. Se carichi audio locale, le parole dell’album vengono disattivate. Puoi nascondere i volti e i versi da Opzioni e audio → Volti e versi a tempo.

## Audio e diritti

Nel menu suona in ciclo la base stereo di *Fluttuo, orbito*, separata dalla registrazione fornita. Il comando con le quattro barre mostra le frequenze della base. Se il browser richiede un gesto, premi **Attiva musica**. Lo stesso pulsante accende e spegne il sottofondo senza disattivare le canzoni dei livelli. La preferenza è disponibile anche in **Opzioni e audio → Musica del menu**.

La base sfuma quando inizi un capitolo. Il brano completo parte dopo la scena introduttiva con Entra o Decolla. La distribuzione web include copie AAC dei 14 brani di Orbit Orbit per il gioco. La base del menu è una copia AAC separata dai 14 capitoli. I WAV, le voci isolate, gli stem di lavoro, il video e le scansioni sono esclusi. Le registrazioni restano dei rispettivi titolari. I 14 capitoli dell’album restano nell’ordine del fumetto. In Opzioni e audio puoi associare più file per titolo o numerazione da 01 a 14. Per un singolo brano scegli il capitolo e seleziona la registrazione autorizzata dal dispositivo. Il file rimane nel browser fino alla chiusura o ricarica. Puoi importare nello stesso modo un elenco JSON di eventi verificati con campi time in secondi e label testuale. Il motore segue currentTime. La distribuzione usa i dati di analisi per battiti, cambi di sezione, attività vocale e accompagnamento. Il mix applica filtri a otto bande al file stereo. I 35 passaggi parlati annotati riguardano i capitoli 02, 06, 08 e 12. Le battute di gioco sono adattamenti.

Per la sola preparazione locale usa `sh tools/import-audio.sh 01 /percorso/master.flac`. FFmpeg crea una copia WAV e le varianti OGG e AAC. I file in src/licensed sono esclusi da Git e dalla build pubblica. Controlla i diritti prima di distribuire una copia con registrazioni.

## Sviluppo

Node 24. Esegui `npm ci --ignore-scripts`, `npm run dev`, `npm test`, `npm run build`. Per giocare offline copia tools/local.mjs e tools/launch.command nella cartella dist e apri launch.command su Mac con Node installato tramite Homebrew. Il lanciatore locale usa la stessa cartella dist tramite Node su 127.0.0.1. La pipeline Pages pubblica dist dopo ogni push riuscito su main. Il tag v2.0.0 conserva la versione a 14 capitoli.

Per il test della durata usa `node tools/duration-qa.mjs chromium http://127.0.0.1:4173/ .local/duration`. Il collaudo salta a metà e verso la fine di ogni brano e aspetta la conclusione effettiva del file. Aggiungi `--realtime` per l’ascolto integrale. I controlli in `npm test` convalidano anche la corrispondenza tra i 14 capitoli e i file audio tramite impronte SHA-256.

Il test `node tools/singers-qa.mjs chromium http://127.0.0.1:4173/ .local/singers` confronta in ogni livello una sequenza di fotogrammi del labiale e la parola evidenziata con la traccia temporale al tempo audio del lettore. Non valuta la correttezza linguistica della trascrizione.

Il comando `node tools/story-qa.mjs chromium http://127.0.0.1:4173/ .local/story` prova le 112 vignette. Avanza la posizione dei brani solo per il collaudo, attiva ciascuna scena con X o con il mouse e confronta i fotogrammi e i salvataggi.

Per il percorso assistito con ascolto abbreviato usa `node tools/run2d.mjs webkit http://127.0.0.1:4173/ .local/results` dopo npm run preview. È supportato anche chromium. La variabile BROWSER_PATH può indicare un eseguibile Playwright già disponibile.

Flavio Giorgio Guarini · Sviluppo assistito da Codex.

Per provare i cori e la galleria avvia la preview sulla porta 4173 ed esegui le prove Playwright. I controlli delle espressioni a bocca chiusa tengono fermi anche i capelli e la testa.

```sh
node tools/choir-qa.mjs chromium http://127.0.0.1:4173/ .local/choir
node tools/gallery-qa.mjs chromium http://127.0.0.1:4173/ .local/gallery
node tools/pose-qa.mjs chromium http://127.0.0.1:4173/ .local/pose
```
