# The Snow Remembers · Fase 5A.2 · Director’s Cut

**Consolidamento** · [Rapporto e ripristino](CONSOLIDATION_REPORT.md) · [Controlli manuali](PLAYTEST_CHECKLIST.md) · [Questioni aperte](KNOWN_ISSUES.md)

Per pubblicare il gioco copia tutto il contenuto di `dist/` nella sottocartella scelta. Per giocare offline conserva il file HTML autonomo accanto alle due cartelle musicali. Dopo ogni modifica esegui `npm run build`. Il comando `npm run verify` controlla la corrispondenza fra i pacchetti e la musica su disco.

[Revisione e collaudo con spoiler](REVISIONE-5A2.md) · [Grafo](Indagine.svg) · [Note sui 52 reperti e le 43 transizioni](SCHEDE-5A2.md)

Le cinque sequenze di riflessione avanzano da sole. E o → avanza, ← rilegge, Spazio o Esc salta. Ritrovi il ragionamento in Cronologia. Nei confronti usa ↑ e ↓ per scorrere i documenti se necessario. Nel menu di pausa regoli la frequenza dei promemoria e i volumi.

Apri **The Snow Remembers.html** in Chrome desktop con WebGL 2 attivo. Il file contiene il codice, i caratteri del titolo e i dati. Per ascoltare anche la musica, tieni le cartelle `music` e `introspective-music` accanto all’HTML. Un clic su **Inizia l’indagine** abilita l'audio. Spazio salta il prologo.

| Tasto | Azione |
| --- | --- |
| WASD | Cammina rispetto allo schermo. Combina due tasti per le diagonali |
| E | Interagisci, approfondisci un reperto, poi torna indietro |
| Tab | Apri o chiudi il taccuino. Usa ← → per le sezioni, ↑ ↓ per scorrere ed E per rileggere. Puoi usare anche il mouse e i numeri 1–9 |
| Esc | Chiudi la scheda o metti in pausa |
| M | Planimetria e posizione di Jack |
| C | Nel taccuino, confronta le prove quando disponibili. Scegli con 1, 2 o 3 |
| F2 | Apri o chiudi i parametri e le statistiche |

La lettera è nell'auto. Segui il marciapiede verso la veranda a sinistra del diner. Avvicinati ai mobili per esaminarli. Il taccuino riporta la pista attuale. La partita si salva sul dispositivo a ogni scoperta, durante gli spostamenti e quando lasci la pagina. Al titolo premi Invio per riprendere, N e poi S per ricominciare o Esc per annullare. Usa lo stesso browser, profilo e percorso. Spostare l'HTML può separare la partita dal suo salvataggio. Il salvataggio conserva luogo, coordinate, direzione, letture, scoperte, eventi e monologhi. La ripresa conserva anche il punto delle sequenze durante un normale ricaricamento.

## Comandi touch

Sugli schermi touch compaiono un joystick (8 direzioni) e i pulsanti a icona Interagisci (lente), Taccuino, Mappa e Pausa. Il pulsante **Comandi: Touch / Tastiera**, in alto a destra nel titolo, in gioco e in pausa, cambia modalità e ricorda la scelta. L'icona a cursori in alto a destra apre il menu dei parametri (come F2). Sugli schermi touch la dimensione ASCII predefinita è 6 invece di 7. Il codice è isolato in `src/touch.ts` e `src/touch.css`.

## Director’s Cut

Il checkpoint Git `fase-4` (335ba01) conserva la versione approvata. La nuova edizione ha 52 reperti e cinque confronti. Per vedere tutto l'arco di Blackwell inizia una partita nuova in un profilo separato. Gli slot precedenti mantengono le rivelazioni già raggiunte. Una nuova partita confermata sostituisce lo slot del profilo attivo.

In pausa (Esc) trovi la frequenza degli aiuti e i due volumi. Gli aiuti contano solo il tempo di esplorazione senza progressi. Dopo il primo richiamo al taccuino arriva un suggerimento più preciso. Una nuova deduzione attiva una breve intuizione con **Tab → C**. Puoi scegliere Disattivati. La pista resta consultabile nel taccuino.

Alcuni documenti possono essere riesaminati sul posto sotto una luce diversa. Ritorna allo stesso mobile e leggi l’azione proposta. La scheda precedente rimane disponibile nel taccuino. Per raggiungere Blackwell entra nel vicolo fra il Roosevelt e il giornale e segui l'insegna fino al cancello. Dal cortile la porta centrale dà sull’officina, quella di destra sui ricambi.

[Cortile](screenshots/blackwell.png) · [Officina](screenshots/officina.png) · [Contabilità](screenshots/ufficio.png) · [Ricambi](screenshots/ricambi.png) · [Passaggio al Roosevelt](screenshots/roosevelt-nord.png) · [Note tecniche e verifiche](DIRECTORS-CUT.md)

## Come proseguire

Dopo la scheda di trasferimento esci dal distretto, vai verso l’incrocio accanto al Roosevelt e risali North Avenue. Premi **E** vicino al cartello della stazione per passare alla periferia. Gli archivi sono a est della banchina. Per tornare in centro attraversa i binari verso sud e cerca il varco fra le staccionate, di fronte alla stazione. La mappa è schematica. Nei nuovi esterni i tratti di collegamento si attraversano con E.

Durante la sequenza alla sepoltura il testo avanza con pause automatiche. Usa E, Spazio o → per proseguire e ← per rileggere. L’ultima battuta attende conferma. Puoi riesaminare la tomba. Il controllo ritorna al termine dell’allontanamento della camera. La visita conserva la battuta in corso alla chiusura della pagina.

## Il capitolo conclusivo

Dal cancello est del deposito entra con E. Ci sono tre interni collegati. Se hai perso la pista, apri il taccuino e leggi la riga in alto. I testi di regia avanzano da soli, con pause di silenzio. Puoi rileggere una battuta con ←. La lettera resta aperta fino alla tua conferma, si scorre con ↑ ↓ e si può riaprire dal taccuino. Per tornare in centro attraversa il varco di fronte alla stazione. L’auto è su Main Street, davanti alla casa di Jim.

Il salvataggio automatico usa lo slot locale `snow-case-v2`. Riapri lo stesso file con lo stesso browser e profilo. Spostarlo o cambiare porta di Vite può cambiare l’origine. Una chiusura forzata può riportarti all’ultimo checkpoint. Dai titoli premi Invio. Nel menu finale T apre il taccuino, C i crediti, N avvia una nuova partita previa conferma con S.

F2 → Simula fase include l'ingresso, la scatola, il ricordo, il confronto e le sequenze successive fino ai crediti. Ricarica per lasciare la simulazione. Il tag Git `fase-3` conserva la versione precedente.

Il [canone](CANONE.md), il [grafo](Indagine.svg), la [scheda di prova](PLAYTEST.md) e le catture contengono anticipazioni.

## Fasi precedenti

- Main Street prosegue oltre North Avenue. Puoi entrare nel distretto, nell'Hotel Roosevelt e al Bitter Creek Herald, attraversare il vicolo e raggiungere il parcheggio. Il nuovo percorso è segnalato sulla [planimetria](Bitter-Creek.svg).
- Undici reperti aggiunti ai sette originali. Nel taccuino puoi distinguere fatti, ipotesi, collegamenti e domande, filtrare ciò che resta da leggere e seguire le rettifiche in ordine cronologico.
- Sagoma e animazione di Jack aggiornate, respiro, impronte, raffiche, luci instabili, insegne mobili e dettagli natalizi. La neve a terra ora è disposta in modo deterministico.
- Il [grafo delle dipendenze](Indagine.svg) contiene anticipazioni. La Fase 2 si ferma alla prima rivelazione.

## Catture

[Magazzino](screenshots/magazzino.png) · [Studio](screenshots/stanza-jim.png) · [Verbale](screenshots/firma.png) · [Confronto](screenshots/confronto-finale.png) · [Lettera](screenshots/lettera.png) · [Ultimo viaggio](screenshots/ritorno.png) · [Fari](screenshots/fari.png) · [Filmato muto](Il%20perdono.mp4)

[Stazione](screenshots/stazione.png) · [Sala d’attesa](screenshots/attesa.png) · [Archivi](screenshots/archivi.png) · [Cancello](screenshots/cancello.png) · [Cimitero](screenshots/cimitero.png) · [Custode](screenshots/custode.png) · [Deposito](screenshots/deposito.png) · [Filmato Fase 3](North%20Avenue.mp4)

[Prima](screenshots/prima.png) · [Dopo](screenshots/strada.png) · [Casa prima](screenshots/prima-casa.png) · [Casa dopo](screenshots/casa.png) · [Distretto](screenshots/polizia.png) · [Lobby](screenshots/hotel.png) · [207](screenshots/camera207.png) · [Redazione](screenshots/redazione.png) · [Vicolo](screenshots/vicolo.png) · [Filmato](Bitter%20Creek.mp4)

Il filmato muto della Fase 3 è una sequenza di fotogrammi del gioco acquisiti a passo fisso, con spostamenti F2 fra le scene. Non misura gli FPS del dispositivo. Per rigenerarlo usa `node film.mjs` dopo la build.

## Sviluppo

Con Node.js 25 (versione usata per la verifica) e npm, dalla cartella del progetto, esegui `npm ci` se mancano le dipendenze. Per l'installazione serve rete. Su Windows puoi usare `npm.cmd`.

- `npm run dev` avvia Vite sull'indirizzo indicato nel terminale.
- `npm run build` verifica TypeScript, prepara `dist/` e rigenera l'HTML autonomo con `offline.mjs`.
- `npm test` dopo la build usa Chrome installato, Playwright Core e l'anteprima locale di Vite. Scrive le catture in `test-results/` senza toccare quelle approvate. Imposta ALL_SHOTS=1 per rigenerare anche quelle precedenti. Il test del grafo controlla gli insiemi raggiungibili tenendo conto dei vincoli di accesso, senza simulare la geometria. Il percorso in Chrome usa un orologio controllato e input da tastiera simulati. La verifica separata del file offline usa il tempo reale. Il test di compatibilità usa Git per servire la build del tag `fase-2` nella stessa origine fino al trasferimento e poi ricarica la build attuale. Cambia anche l’ordine dei reperti. In PowerShell imposta `$env:RESUME="1"` prima di `npm.cmd test`.
- `npm run test:all` ricompila ed esegue in sequenza le verifiche di progressione, regia, continuità, migrazione, musica e touch. Servono Chrome e i tag Git storici. Ogni esecuzione diretta di `node tests.mjs` accetta al massimo una fra ALT, MINI, FINAL, NORTH e RESUME. MINI usa già l’itinerario alternativo.

Per verificare le riprese del finale separatamente, esegui `$env:FINAL="1"` e `node tests.mjs` in una nuova sessione PowerShell. Per il percorso completo lascia FINAL, RESUME e NORTH non impostate. Il filmato si rigenera con `node final-film.mjs` dopo la build, usando i checkpoint a 16 fotogrammi al secondo.

## Estensione tecnica

`src/finale.json` contiene gli otto reperti aggiunti del finale, le dipendenze, il confronto, le rettifiche e le battute. Se cambi il numero delle battute, aggiorna anche le durate in `src/ending.ts`. Trovi i crediti in `src/credits.json`, gli interni in `src/depot.ts` e la partenza in `src/world.ts`.

`src/north.json` contiene indizi, eventi, confronto, monologo e rettifiche. `src/story.ts` combina questi dati con le prime due parti. I tre eventi di interazione sono il confronto ferroviario, la lettura del referto e la soglia del deposito. Il test `node story-test.mjs` verifica il grafo, mentre `tests.mjs` percorre le stanze con input simulati. `$env:NORTH="1"` è una scorciatoia di collaudo con stato costruito, da lasciare disattivata per verificare la migrazione reale.

`src/places.ts` contiene i passaggi tra ambienti e le posizioni di arrivo. `src/north.ts` usa le geometrie condivise di `world.ts`. Un taglio locale dei frammenti davanti a Jack attenua le occlusioni in esterno. I piccoli dislivelli sono resi con cumuli, traversine e quota della banchina, con collisioni sul piano. La camera del nord abbassa di cinque gradi l’inclinazione. Il cambio di volume nella sequenza passa per il guadagno degli effetti di ambiente in `src/audio.ts`.

## Modificare la scena e gli indizi

In `src/blackwell.json` (Director’s Cut), `src/clues.json` (prima parte) oppure `src/chapter.json` (seconda parte) o `src/north.json` (terza parte) o `src/finale.json` (finale) duplica una voce e assegna un `id` univoco. Scegli `area` fra street, home, diner, police, hotel, hall, suite, press, north, station, archive, yard e keeper. Le coordinate `x` e `z` sono locali all'ambiente, in unità di scena. Verifica che il punto sia raggiungibile entro 1,9 unità (2,15 nei nuovi interni arredati). Gli arredi e le relative collisioni si definiscono in `src/world.ts` e `src/interiors.ts`. L'ingresso sostituisce l'esterno con un interno in sezione, senza tetto e con le pareti verso la camera abbassate.

- `title`, `type`, `content`, `comment` e `detail` compongono la scheda. Usa testo semplice e dati fidati. Aggiungi un disegno monospaziato in `src/art.ts` usando lo stesso identificativo.
- `requires` contiene gli ID da scoprire prima che l'oggetto sia disponibile. `discovered` è lo stato iniziale.
- `updates` accetta voci come `{"when":"ledger","text":"Una nuova osservazione."}`. L'aggiornamento riapre l'approfondimento nel taccuino.
- In `src/events.json`, ogni evento ha un identificativo, prerequisiti, sezione e testo. `activeLead()` in `src/story.ts` sceglie una pista aperta usando `src/intentions.json`. `puzzle` contiene le risposte e i suggerimenti. `src/story.ts` propaga le scoperte e ricostruisce la cronologia al caricamento. Gli accessi fisici sono in `src/main.ts`, i luoghi in `src/places.ts`. Mantieni gli ID univoci e stabili per i salvataggi.
- Dopo le modifiche rigenera il file HTML. Il test di percorso si aspetta posizioni e titoli precisi.

## Regia e suono

F2 propone tre preset. **Fase 1** disattiva le quattro nuove regolazioni dello shader sulla scena aggiornata. **Neve** è il nuovo profilo di partenza. **Argento** usa celle più piccole e maggiore contrasto. `shoulder` comprime le alte luci, `local` rinforza i bordi, `stable` miscela i glifi adiacenti e `occlusion` regola una stima delle ombre di contatto ottenuta da quattro campioni di profondità. La stabilizzazione è spaziale e può restare dello scintillio in movimento.

I menu Teletrasporto e Simula fase aprono una sessione di prova. Il salvataggio reale resta separato. Esci dalla simulazione ricarica il titolo.

F2 mostra FPS, chiamate di disegno e triangoli. `ascii` confronta il risultato con il rendering 3D di base. Grana e neve fanno parte del passaggio ASCII. In `set` ordina i caratteri dal meno al più denso, iniziando con uno spazio. `size` è l'altezza della cella in pixel. `tilt` si applica durante il gioco, il titolo usa un'inclinazione propria. Salva conserva i valori nel browser, JSON li scarica, Reset ripristina i valori di `src/render.ts`. La persistenza per file locali può variare secondo il browser.

`src/audio.ts` crea vento, radio, passi, tasti e porte via Web Audio. La gestione della musica è in `src/music.ts`. Il titolo usa Anton distribuito da Fontsource con licenza SIL OFL.


## Musica locale · aggiornamento dopo 5A.2

1. Inserisci i brani di sottofondo direttamente in [music](music/), con nomi liberi. Lo shuffle parte all'ingresso in gioco e rimane attivo in pausa per regolare il volume. Esc mostra nome del brano e comando per saltarlo. Il volume iniziale è 40% se non ci sono preferenze salvate.
2. Inserisci solo gli spezzoni scelti in [introspective-music](introspective-music/). Vedi [nomi delle scene](introspective-music/LEGGIMI.txt). Per disattivare uno spezzone spostalo fuori dalla cartella.
3. Per aggiunte, rimozioni o rinomine fai doppio clic su **Aggiorna musica.cmd** nella radice e riapri la pagina. Serve Node.js. In alternativa usa `npm run music`. Sostituire il contenuto di un file a parità di nome richiede solo di riaprire il gioco. Anche la build aggiorna l'indice e copia i brani sotto dist. In sviluppo basta ricaricare la pagina di Vite.

Il browser offline legge un elenco locale incorporato nell’HTML. I file audio restano separati. Ogni giro mescola tutti i brani, evitando due riproduzioni consecutive dello stesso brano anche a cavallo dei giri se ci sono almeno due file. Una nuova sessione rimescola la lista.

All’ingresso di una scena con musica dedicata lo shuffle sfuma in 1,4 secondi e si mette in pausa. Anche saltando la scena o aprendo il taccuino, il brano dedicato continua fino all’ultima nota. Solo alla fine naturale del file riprende lo shuffle dal punto sospeso, senza sovrapposizione. Se nel frattempo è iniziata un’altra scena con musica propria, il suo brano attende e parte solo se la scena è ancora aperta. Dalla lettera in poi lo shuffle resta in silenzio, ma le musiche dedicate possono concludersi.

Per il collaudo con almeno due MP3 esegui `node music-test.mjs` dopo la build. La prova usa un brano della libreria come sostituto temporaneo nel solo browser di test. Non modifica le assegnazioni.
