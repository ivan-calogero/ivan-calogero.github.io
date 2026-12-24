# Neon Overdrive · UglyGames

Endless runner 3D per browser desktop WebGL 2. Il codice genera localmente mesh, materiali, insegne, particelle e suoni. Nessun servizio remoto durante il gioco.

![Guida](shots4/avviso.jpg)

## Avvio

Con Node.js recente (testato con 25.8.1) e npm, aprire un terminale nella cartella del progetto. Al primo avvio su un altro computer eseguire `npm ci`. Con le dipendenze presenti basta `npm run dev`. Aprire [il gioco](http://127.0.0.1:5174/) e premere Invio. Su PowerShell con limitazioni agli script usare npm.cmd.

Per produrre la build eseguire `npm run build`. La cartella dist è già inclusa nell'archivio. Si può servire offline con qualsiasi server HTTP statico alla radice del sito, ad esempio `python -m http.server 8080 --bind 127.0.0.1 --directory dist`. Aprire http://127.0.0.1:8080/ evitando file://. Il record è locale per origine del browser.

## In strada

- Invio o spazio avvia, riprende o riprova. R riparte anche durante l'incidente.
- A/D o frecce orizzontali per sterzare. W/S o frecce verticali per accelerare e frenare. A riposo l'auto viaggia in automatico. I bordi rallentano.
- P o Esc mette in pausa. H nasconde o mostra l'interfaccia di guida. F mostra FPS, chiamate di disegno, geometrie e texture.
- Un metro vale un punto. Un sorpasso ravvicinato senza contatto vale 250 punti. La soglia dipende dalla larghezza del veicolo. Un urto grave chiude la corsa. Velocità e densità crescono con la distanza.
- Grafica permette di selezionare tre profili e modificare sette parametri. Dopo le modifiche in corsa, premere Riprendi. Le impostazioni durano fino alla chiusura della pagina.
- Il seed base è 8817. Provare [un percorso diverso](http://127.0.0.1:5174/?seed=723). Usare lo stesso seed e lo stesso profilo per confrontare le scene.

## Come funziona

| File in src | Responsabilità |
| --- | --- |
| main.ts, style.css | Ciclo RAF, stati, HUD, pannello grafico, salvataggio. Gli strumenti probe, reset e jump sono disponibili solo in sviluppo. |
| game.ts | Generatore deterministico, assi di input, modello arcade con sottointervalli fino a 1/120 s, traffico, collisioni, punteggio. Driver accetta anche assi da futuri adattatori. |
| city.ts | Anello di chunk da 64 m attorno al giocatore, istanze su GPU, facciate GLSL e atlante di insegne. Central, Kai Market e Docks si alternano ogni 576 m. |
| art.ts, car.ts | Texture su canvas, mappa d'ambiente, carrozzeria interpolata lungo sezioni, vetri, tubi LED, cerchi e materiali PBR. |
| traffic.ts | Gruppi riutilizzabili di veicoli e barriere, associati ai 42 posti del pool logico. |
| render.ts, road.frag | Preset, camera, pioggia e spruzzi, riflesso planare, rumore multiscala, Fresnel, bloom, sfocatura radiale, ACES. La scena scorre in coordinate relative per mantenere la precisione. |
| audio.ts | Oscillatore, filtri e rumore Web Audio per motore, pioggia, aderenza, sorpasso e urto. |

Possibili estrazioni future per UglyGames Core includono il generatore con seed, il riciclo delle istanze, gli assi di controllo, la camera con inerzia, i profili di rendering, le texture canvas e la sintesi sonora.

## Iterazione 4 · Traffico autonomo

Premi F2 anche durante la corsa. Il pulsante DATI OFF attiva le etichette dei mezzi vicini. Mostrano profilo, velocità effettiva e desiderata in km/h, corsia, eventuale destinazione, stato e distanza di sicurezza in metri. Il bordo ambra segnala una manovra e quello rosso una frenata. DATI ON le nasconde. Le preferenze numeriche restano nel browser. DEFAULT ripristina i valori iniziali, FASE 2 riporta lo sterzo alla risposta classica e disattiva la generazione di camion. JSON ↓ esporta i valori.

| Parametro F2 | Valore iniziale | Uso |
| --- | --- | --- |
| Min e Max km/h | 49 e 125 | Limiti delle velocità desiderate. I veicoli possono scendere sotto il minimo quando seguono un mezzo lento. |
| Intervallo m | 19 | Separazione alla generazione. I veicoli possono affiancarsi durante la guida. |
| Var. intervallo | 0,46 | Variazione dei singoli intervalli |
| Sicurezza m | 7 | Margine di base a cui si aggiunge una componente dipendente da velocità e profilo |
| Cambi corsia | 1 | Moltiplicatore della propensione a iniziare un sorpasso. A zero impedisce nuove manovre. |
| Preavviso s | 1,15 | Attesa prima della seconda verifica del varco |
| Aggressività | 0,5 | Modifica velocità desiderata, prudenza e frequenza dei sorpassi |
| Densità traffico | 1 | Frequenza dei nuovi ingressi. A zero i veicoli presenti continuano il loro percorso. |
| Var. densità | 0,64 | Alternanza tra gruppi e tratti liberi |
| Probabilità camion | 0,24 | Fra i nuovi veicoli, escluse le barriere |

L'assistenza parte da 1. A 0 la direzione orizzontale è indipendente dalla strada. A 0,5 occorre compensare parte della curva. Smoothing 1,12 mantiene la risposta progressiva. Ingresso e ritorno partono da 11. Il pannello conserva sensibilità, influenza della velocità, intensità degli incidenti e rallentamento.

### Correzione del blocco

Nella versione precedente, tenendo premuto il freno con seed 8817, dopo 23,53 s un'auto nella quarta corsia a 195,17 m è passata da 15 a 0 m/s per una barriera sulla prima corsia a 283,04 m. La ricerca di ostacoli fermi considerava tutte le corsie entro 88 m e copiava la velocità senza ripristinarla. Il controllo dei chunk non interveniva.

- **src/flow.ts** gestisce 42 posti riutilizzabili e indici ordinati per corsia. Per ogni passo sottrae l'avanzamento reale dell'origine e aggiunge il moto del veicolo. Le entrate avvengono davanti e dietro la camera, con riciclo oltre 470 m o dietro i 120 m. Il rendering è limitato a una finestra interna. Il traffico non dipende dal numero di chunk visibili.
- I parametri dei sei profili sono definiti in `profiles`. Un mezzo segnala una manovra motivata da un veicolo lento, prenota lo spazio e verifica di nuovo i margini prima di muoversi. La transizione usa una curva cubica, più lenta sui camion. Un controllo predittivo rallenta il mezzo che rischia di chiudere l'ultimo varco.
- **src/traffic.ts, src/signals.ts e src/trucks.ts** posizionano i mezzi sulla spline e orientano i rimorchi. Lampeggiatori e stop condividono una mesh istanziata. Gli spruzzi usano un buffer di punti. **src/audio.ts** aggiunge il rumore dei passaggi e un clacson con intervallo minimo per i sorpassi molto stretti.
- **src/game.ts** mantiene controllo, punteggio e impatti. **src/chase.ts** e **src/path.ts** mantengono camera e traiettoria. La camera non segue la rotazione dei veicoli autonomi.

### Verifiche

`node flow-test.mjs` controlla la frenata, il preavviso, il sorpasso e la cancellazione se il giocatore occupa il varco. Cinque scenari di dieci minuti logici ciascuno, passo di 1/60 s, campionamento ogni 0,2 s.

| Scenario | Generati | Riciclati | Cambi completati | Annullati |
| --- | ---: | ---: | ---: | ---: |
| Fermo | 253 | 241 | 79 | 3 |
| 1,5 m/s | 251 | 239 | 79 | 5 |
| Frenate cicliche | 192 | 182 | 87 | 15 |
| Densità 1,6 | 614 | 597 | 183 | 16 |
| Camion al 100% | 582 | 570 | 13 | 1 |

Nessuna sovrapposizione longitudinale rilevata nei campioni dei mezzi in corsia. Nessun campione con le cinque corsie occupate entro ±11 m da un veicolo nei primi 180 m. Nello scenario ad alta densità tre osservazioni sotto 0,1 m/s. Negli altri quattro nessuna. Questi controlli sul seed predefinito non garantiscono un varco raggiungibile per ogni possibile combinazione.

- `node steering.mjs`, `node dynamics.mjs` e `node soak.mjs` controllano sterzo, assistenza, camera, continuità del percorso, collisioni e due ore logiche con game over escluso per continuare. Percorsi 135,45 km e 301,31 km. Le precedenti verifiche sulla distanza fra file sono sostituite da verifiche sugli ingombri nella stessa corsia.
- Con Vite attivo e Google Chrome installato, `npm test` controlla sterzo, pausa, accelerazione, frenata, bonus da 250 punti, urti, record, restart e benchmark. `node phase4.mjs` esercita una situazione controllata di sorpasso e congela l'origine per verificare il traffico a giocatore fermo. In gioco resta l'avanzamento automatico.
- `npx playwright install ffmpeg` e `node phase4.mjs --video` per registrare il convoglio di prova. Il filmato è una cattura reale senza audio. Le posizioni e le velocità iniziali sono predisposte per rendere osservabile la manovra. La simulazione decide se e quando effettuare il cambio.

### Prestazioni

Chrome headless, ANGLE D3D11 su GeForce RTX 2060, finestra 1920×1080, 1,6 s di riscaldamento e 5 s di campionamento per profilo.

| Profilo | Risoluzione interna | FPS medi | 95° percentile intervalli |
| --- | --- | --- | --- |
| Cinematic | 1920×1080 | 60,09 | 20,6 ms |
| Balanced | 1728×972 | 59,90 | 21,0 ms |
| Performance | 1248×702 | 60,10 | 19,5 ms |

Nei cinque campioni dei 260 salti di percorso in Performance risultano 173 geometrie e 13 texture. Si tratta di verifiche brevi su GPU. Le prove prolungate riguardano il simulatore logico. Build Vite e TypeScript riuscita con avviso di dimensione del bundle JS (591 kB, 158,5 kB gzip).


Nel test di regressione con auto e barriera nelle posizioni originali, dopo 20 secondi l'auto procede a 86 km/h nella quarta corsia. `node phase2.mjs` controlla anche i riavvii rapidi. `node phase3.mjs` verifica esportazione, camion, urti e guardrail. Con 12 camion simultanei a 1440×810, in sei campioni su 600 frame risultano stabili 276 geometrie e 32 texture.

[Video](shots4/Neon-Overdrive-IV.webm) · [Preavviso](shots4/avviso.jpg) · [Manovra](shots4/manovra.jpg) · [Sorpasso](shots4/sorpasso.jpg) · [Telemetria](shots4/telemetria.jpg) · [Giocatore fermo](shots4/fermo.jpg)

## Dipendenze e licenze

Three.js 0.180.0 e relativi addon MIT, con [licenza](public/THREE-LICENSE.txt) inclusa nella build. Strumenti di sviluppo Vite 7.3.8, @types/three 0.180.0 e Prettier 3.10.3 MIT, TypeScript 5.9.3 e Playwright 1.66.1 Apache-2.0. Versioni e licenze transitive nel package-lock.json. Chrome e FFmpeg di Playwright servono alle prove e non sono distribuiti. Nessun modello, marchio automobilistico, font scaricato, campione audio o texture esterna.

## Limiti e prossimi interventi

La guida conserva la logica arcade. I veicoli autonomi seguono cinque corsie e possono passare a una corsia adiacente. Gli incidenti sono animazioni procedurali con fisica semplificata. I frammenti possono attraversare altri oggetti e la carrozzeria non si deforma. Le ombre sono di contatto, la vernice usa una mappa procedurale ruotata e i riflessi planari possono risultare approssimativi sulle pendenze distanti. La guida richiede tastiera. Il bilanciamento sonoro non è stato verificato all'ascolto.
