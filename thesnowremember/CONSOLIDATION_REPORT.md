# The Snow Remembers · Consolidamento 1

## Perimetro e riferimenti

Fase esclusivamente tecnica. La base approvata include l’audit e la Narrative Design Bible 0.1. Nessuna revisione di piste, difficoltà o regia. Nessun push, merge, intervento sul sito o pubblicazione.

| Momento | Identificazione |
|---|---|
| Prima dell’incarico | Branch locale indagine-semplificata, HEAD 2d0ecd8, tag director-cut-original. Modifiche autoriali successive fuori commit e file nuovi. Nessun remoto nel progetto di lavoro |
| Riscontro della distribuzione | Copia locale di ivan-calogero/ivan-calogero.github.io, cartella thesnowremember, ultima modifica della cartella 3aea2bd. Sorgenti senza differenze e impronte coincidenti per entrambi gli HTML. Nessuna verifica della pagina pubblica in rete |
| Situazione protetta | Commit 1e71980ee3f9e1a38bf8f88eb8c03f94e7c9ee3d, tag pre-consolidamento-1 sul nuovo branch consolidamento-fase-1. Include sorgenti, touch, documentazione approvata, prove, catture preesistenti, cartella Originale, tutte le musiche, HTML e anche dist precedentemente ignorata. Esclusi dipendenze installate, log e profili browser |
| Consegna | Branch consolidamento-fase-1, tag consolidamento-1. Per l’identificativo completo usare `git rev-parse "consolidamento-1^{commit}"`. I due checkpoint sono locali e distinti dal precedente director-cut-original |

## Che cosa è cambiato

### Distribuzione

**Scostamento fra disco e artefatti.** I due vecchi HTML omettevano universfield-last-letter-531688.mp3. Il catalogo generato dai sorgenti comprendeva nove brani. dist conteneva otto file ordinari e due coppie di bundle JS/CSS. Gli URL assoluti degli asset presupponevano la radice del dominio. Questo spiegava una differenza verificabile fra sorgente e pacchetto, senza dimostrare un guasto dello shuffle.

- `vite.config.mjs` usa base relativa. `offline.mjs` risolve JS e CSS rispetto al documento, i font rispetto al CSS. Integra anche le licenze già presenti e verifica il catalogo generato da music-index.mjs contro la build. Richiede un unico elenco incorporato, file presenti, non vuoti e identici byte per byte, font incorporati e HTML autonomo ricostruibile. La verifica separata confronta il file autonomo esistente normalizzando i fine riga.
- `package.json` collega compilazione, confezionamento e controllo. `npm run verify` fallisce con un indice o una copia audio disallineati. La verifica non sostituisce la ricompilazione dopo cambiamenti ai sorgenti. `README.md` indica confezionamento, test e percorsi.
- Rigenerati `The Snow Remembers.html` e `dist/`. La cartella web prodotta contiene 16 file, ossia indice, JS, CSS, due font, nove tracce ordinarie e due dedicate. Le risorse del gioco sono locali. Nessun file musicale sorgente è stato sostituito o eliminato. Il file deprecata.mp3 resta nella sua cartella originale senza associazione.
- Le assegnazioni di score.json restano invariate. quiet usa la-donna-che-non-parti-mai.mp3 e still usa il-perdono.mp3. Le altre chiavi non hanno un file dedicato valido. La musica prosegue fino all’evento di fine naturale, quindi riprende lo shuffle se consentito dalla scena.

### Contenuti e salvataggi

**Incoerenza documentale.** In `src/finale.json`, dispatch recava «Ritiro personale · M. Sullivan». Ora reca «Ritiro personale · firma autografa di M. Sullivan». Il registro del garage è così la fonte dell’autografo citato dalla sintesi e dalla risposta. Il dettaglio documenta il recupero del mezzo, la tavola art.dispatch mostra automobile e targa. Nessuna delle due fonti dimostrava prima la firma. La telefonata del garage, il verbale di Jack, le sequenze e il diario restano come approvati. Nessuna nuova attestazione sulla guida tra ritiro e curva. Il confronto strutturale con il checkpoint restituisce uguaglianza di tutto il JSON annullando esclusivamente quella sostituzione.

**Continuità.** `src/main.ts` conservava l’acquisizione ma non la schermata di esame o il tentativo nel confronto. Alla sospensione e all’uscita normale registra anche l’ID del reperto, la provenienza dal libro o l’ID del confronto, gli errori, la scelta errata e l’apertura degli originali. Li usa solo se il reperto è noto o la domanda è ancora attiva. Ricostruisce il feedback senza eseguire una risposta. I campi sono opzionali nel formato 5. Il percorso di migrazione precedente resta disponibile. La ripresa riapplica l’attenuazione del locale di servizio prima del commiato e il silenzio dopo la dissolvenza finale. Non è stato modificato il sistema di composizione musicale.

**Touch.** `src/touch.ts` e la presentazione in main adattano le diciture dei pulsanti e delle notifiche, compresi il confronto finale, il taccuino, lo scorrimento e i richiami temporizzati. La leva si rilascia anche dopo perdita di focus, rotazione e cambio di visibilità. La modalità scelta aggiorna subito titolo e pausa. Restano invariati tastiera, mappatura dei gesti, impaginazione, geometrie e shader.

## Affidabilità delle prove

| Tipo | Diagnosi e correzione |
|---|---|
| Problema funzionale | Una ricarica durante un errore non conservava il pannello e il feedback. La ripresa ora li verifica. La perdita del focus poteva lasciare la leva ingaggiata. Rilascio esplicito |
| Aspettativa superata | La versione autoriale corrente usa VERBALE DEL MULINO. director-test.mjs richiede il vecchio VERBALE 86 nel tag fase-4 e normalizza solo quell’intestazione prima del confronto profondo su signed, letter, bundle, sequenze e soluzione. Ogni altra differenza resta rilevata |
| Aspettativa storica | tests.mjs verifica DA APPROFONDIRE soltanto nella pagina fase-2. La pagina corrente deve riportare NON LETTO. Verifica inoltre LETTO specificamente sulla fotografia, evitando la sottostringa contenuta in NON LETTO |
| Continuità del testo | continuity.mjs cercava «Dovevo tornare». Verifica ora il pensiero corrente sul custode e l’evento loss. Conservati controlli su attenuazione, ritorni e deposito chiuso |
| Incompatibilità | RESUME carica una pagina storica, FINAL inietta direttamente uno stato moderno. L’accoppiata dava un falso errore al deposito. I cinque selettori di itinerario sono ora esplicitamente esclusivi. Provata la combinazione FINAL e RESUME, respinta prima di aprire il browser. MINI include già l’ordine alternativo |
| Distribuzione obsoleta | music-test.mjs resta vincolato all’elenco reale. Estese le prove ai due file di scena reali, ai volumi e alla gestione di errori multimediali. L’assenza di un brano nel vecchio indice non viene mascherata |
| Copertura storica parziale | La fase 2 viene eseguita fino al trasferimento. Per v3 e v4 si usano stati preparati. Non è garantita la migrazione di qualsiasi combinazione di dati antichi o alterati |

### Esiti e criteri

Ambiente Windows, Node 25.8.1, npm 11.11.0, Chrome headless via Playwright Core e WebGL software. Profili browser isolati. Nessun accesso ai salvataggi personali dell’autore. Alcuni test controllano artificialmente i fotogrammi o avanzano verso la fine del brano. Nessuna durata è una misura del tempo umano.

| Verifica | Risultato |
|---|---|
| TypeScript, Vite, offline e confronto artefatti | Superati. Avvisi previsti sul chunk JS oltre 500 kB e sul nome musicale deprecato |
| story-test.mjs | 52 reperti, 32 eventi, 38 reperti necessari, 14 facoltativi. 2.685 insiemi, nessun vicolo cieco nel modello. Aggiunte asserzioni sui conteggi e sulla provenienza della firma. Restano i controlli di prerequisiti, parole anticipate, obiettivi e cinque matrici |
| tests.mjs standard | Percorso completo, visite premature, cinque riflessioni, risposte errate e nuovi tentativi, titoli, riepilogo, ripartenza e verifica offline |
| ALT e MINI | Percorsi alternativi completati rispettivamente con 39 e 38 reperti. Nessun approfondimento volontario, solo letter nello stato di lettura finale |
| FINAL | Ripresa al deposito, filmati, lettera, cammino con la cartella, partenza, fine e ricarica del riepilogo. Verificate unicità e conservazione della cronologia finale |
| RESUME e NORTH | Passaggio dalla pagina storica fase-2 alla corrente e percorso settentrionale separato completati |
| director-test.mjs | Collisioni, ritorno da stato v4, copertura visiva, aiuti, hotel, partenza e confronto con il canone superati |
| continuity.mjs e final-check.mjs | Rientro dal cimitero, segnali sonori, deposito anticipato, soglia v3 → deposito v5, 12 checkpoint F2 e isolamento slot superati |
| music-test.mjs | Nove brani in shuffle, nessuna ripetizione al cambio giro, cambio manuale, mute degli effetti indipendente dal volume musicale, passaggi di scena, entrambe le tracce reali, fine anticipata rispetto alla scena e fine successiva, ritorno allo stesso brano, silenzio della lettera. File mancante e contenuto illeggibile simulati in un profilo isolato con ritorno alla musica valida |
| mobile-test.mjs | Touch emulato, apertura da /giochi/bitter-creek/, caricamento degli undici file audio, movimento e limiti della casa, mappa, pausa, rotazione, congelamento e riattivazione della pagina, lettura, taccuino, scorrimento, fonti, ripresa dopo errore e ingresso nella cinematica finale. Prove a 844 × 390, 390 × 844 e 667 × 375 |

`regression.mjs` esegue le verifiche in processi separati e interrompe la suite sul primo errore. `.gitignore` esclude test-results, destinazione delle nuove catture di tests e director-test. Gli screenshot approvati non vengono riscritti. film.mjs e final-film.mjs sono generatori video, non verifiche automatiche. Non sono stati eseguiti. Le fonti storiche e le precedenti note di audit restano intatte.

## Ricompilare, verificare e consegnare

Dalla radice del progetto, con le dipendenze del lockfile disponibili, eseguire in PowerShell quanto segue. Su un checkout nuovo installarle prima con `npm.cmd ci`. Per le prove storiche servono Chrome e i tag Git locali.

```powershell
npm.cmd run build
npm.cmd run verify
npm.cmd run test:all
```

L’ultimo comando include una nuova build. Per il solo itinerario ordinario dopo una build usare `npm.cmd test`. Per ripetere una prova specifica, in una sessione pulita, impostare per esempio `$env:FINAL='1'`, eseguire `node tests.mjs` e poi `Remove-Item Env:FINAL`. Per il touch eseguire `npm.cmd run test:mobile`. Le modalità di percorso usano la presenza di una stringa non vuota, quindi anche "0" attiverebbe il selettore.

**Web** · pubblicare il contenuto completo di `dist/` sotto la cartella desiderata con index.html all’ingresso. Includere assets, music e introspective-music. Non copiare il solo indice. Una ricompilazione cambia i nomi dei file JS e CSS. Per registrare il pacchetto in Git includere anche i nuovi file generati tramite `git add -f -- dist`, poiché la regola di esclusione originale rimane attiva. Nessuna pubblicazione è stata eseguita.

**Offline** · copiare `The Snow Remembers.html`, `music/` e `introspective-music/` nello stesso contenitore. Aprire l’HTML autonomo in Chrome con WebGL 2. L’indice web è destinato a un server statico. Per cambi alla libreria locale si può aggiornare il catalogo con Aggiorna musica.cmd. Prima di ogni consegna ricompilare e verificare integralmente.

## Ripristino senza sovrascrittura

Da questa repository usare una nuova cartella libera. Il worktree separato lascia il branch attuale e il sito invariati. Il tag pre-consolidamento-1 conserva anche la vecchia dist e l’indice musicale da otto tracce. Non ricompilare nella copia di riferimento se si vuole confrontare quel pacchetto originale.

```powershell
git -c core.autocrlf=true worktree add --detach "../Noir ASCII pre-consolidamento" pre-consolidamento-1
git -C "../Noir ASCII pre-consolidamento" status --short --branch
Get-FileHash "../Noir ASCII pre-consolidamento/The Snow Remembers.html"
Get-FileHash "../Noir ASCII pre-consolidamento/dist/index.html"
```

Impronte SHA-256 dei file precedenti rilevate inizialmente e ricontrollate ricostruendo i fine riga Windows dai blob del tag.

- HTML autonomo · `6DCF09190044F9FF3DD813DFE83CD1E5263C781FC59B9A67CD7EB20EADD1C35F`
- Indice web · `7E45492604B900952A4C94C7005FC9EAF22A4C54C610F04AE5870F263361E9AC`

Il checkpoint protegge file e build del progetto. Le preferenze e i salvataggi del browser rimangono nel rispettivo profilo. Le differenze di terminatori fra sistemi possono cambiare le impronte dei file di testo. Per confrontare i due stati usare anche `git diff --stat pre-consolidamento-1 consolidamento-1`.

## Limiti

Nessuna regressione bloccante nota nei percorsi verificati. Il modello non copre ogni permutazione facoltativa e non misura la comprensibilità. Nessuna prova fisica su telefono, nessuna misura prestazionale su hardware dell’autore e nessuna verifica live di GitHub Pages. Restano i controlli in [PLAYTEST_CHECKLIST.md](PLAYTEST_CHECKLIST.md) e le decisioni in [KNOWN_ISSUES.md](KNOWN_ISSUES.md). La fase 2 richiede approvazione separata.
