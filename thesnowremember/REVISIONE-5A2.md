# The Snow Remembers · Revisione 5A.2
**Materiale per l’autore. Contiene le tre rivelazioni.**

Aprire [The Snow Remembers.html](The%20Snow%20Remembers.html) in Chrome desktop con WebGL 2. La build è autonoma. Il tag Git `fase-5a` indica il checkpoint precedente, commit `ef1b488`. I CSV con suffisso _REVISIONE e la Guida restano nella cartella Revisione-autore.

[Registro dei 52 reperti e delle 43 transizioni](SCHEDE-5A2.md) · [Grafo SVG](Indagine.svg) · [Grafo PNG](screenshots/indagine.png) · [Canone](CANONE.md) · [Comandi e sviluppo](README.md)

## Continuità del ragionamento

Il fatto è nella scheda. Il commento di Jack cambia se l'ordine delle acquisizioni cambia il significato della prova. La pista è una domanda ancora aperta, in prima persona. Gli interrogativi paralleli restano consultabili. I promemoria usano tempo di esplorazione libera e ripartono dopo una scoperta. La prima soglia ordinaria è 105 secondi, la seconda richiede un altro intervallo. Restano le alternative 60, 180 e disattivato. La taratura richiede una prova umana.

| Passaggio | Lettura ancora possibile | Verifica che la restringe |
|---|---|---|
| Due caffè | Due avventori oppure una consegna | La cassa attesta l’asporto. Il carbone collega l’ordine all’hotel. Le chiamate portano alla 207 senza identificare la voce. |
| Quattro visite | Incontri o deposito di materiale | La busta autorizza l’accesso anche senza Hale. I suoi appunti rinviano agli originali. |
| 047 | Ritiro di Jim oppure uso del suo numero | Timbro al capo, cifre a macchina e firma assente mantengono il dubbio. Il calco documenta come Jim cercava i duplicati. |
| C1 · [Quattro casse](screenshots/sigilli.png) | Rivendita, pagamento a un agente o montaggio inesistente | I sigilli S 403–406 risultano integri il 6, dopo il pagamento del 4. La frode da 72 dollari è documentabile indipendentemente da chi guidava. |
| C2 · [Tre venerdì](screenshots/confronto.png) | Ricatto, albergo o compensi | I numeri dei vaglia per 75 dollari portano ai segni degli anticipi e alla legenda di Hale. Jack riconsidera il motivo delle richieste al distretto. |
| C3 · [In doppia copia](screenshots/firme.png) | Complicità o denuncia | Il corso insegna a distinguere le firme. Solo allegati e cassa provano il pagamento. La minaccia alla paga rende urgente capire a chi Margaret volesse parlare. |
| C4 · [Treno 6](screenshots/riscontri.png) | Preparativi o partenza | Il titolo integro non basta. Varco unico e controllo a bordo escludono quel treno. Restano aperti altri mezzi. Il rinvio amministrativo riguarda gli effetti personali. |
| C–14 | La ricevuta può aver cambiato mano | Ruth e i calchi identificano la donna. La tomba chiarisce causa di morte e falsificazione. Il custode permette di seguire il lavoro successivo di Jim. |
| C5 · [La curva](screenshots/confronto-finale.png) | Persona indicata nell’ordine o conducente effettiva | La targa del rapporto firmato collega il colpo al ritiro in garage. La linea privata spiega la menzogna. Il quaderno data ciò che sapeva Jim. |

## Scelte di adattamento

- I riferimenti T01–T43 descrivono passaggi e condizioni. Le 95 righe non generano 95 eventi. `src/story.ts` usa i fatti acquisiti e le intenzioni di `src/intentions.json`. Le schede e i riscontri rimangono nei JSON dei capitoli.
- Quando più strade sono aperte, un confronto risolvibile ha priorità. La distinta può aprire Blackwell fra gli interrogativi mentre Jack segue la 207. Per T15, se Jack si trova già davanti ai vaglia, il pensiero riguarda il foglio sottostante. Lo stesso criterio vale per T14 sul retro del verbale.
- Il conto riservato e il calco costituiscono un ramo corroborante. Senza di essi bastano 38 reperti. Nel caso inverso del diner il 318 resta da attribuire al cliente prima di cercare il tavolo.
- Per T37 sono disponibili anche la copia agli atti e la data del ricovero, così il riscontro richiamato dalla risposta errata è verificabile. Restano invariati domanda e opzioni. Su schermi bassi si scorre la matrice con ↑ e ↓.
- Le cinque riflessioni usano primi piani di documenti e oggetti ASCII sulla scena. Il numero coperto, il posto liberato e la perforazione sostituiscono gesti di mano. Spazio o Esc salta, E o → avanza, ← rilegge. La cronologia conserva anche il testo delle scene saltate. Le nuove scene non aggiungono doppiaggio né musica.

## Fotogrammi

| Scena | Condizione e funzione |
|---|---|
| [Il posto vuoto](screenshots/scena1.png) | Orario e asporto prima del carbone. Jack si accorge di avere immaginato un secondo avventore. |
| [Una chiave sola](screenshots/scena2.png) | Busta prima degli appunti. La possibilità di uno scambio cambia la lettura delle visite. |
| [Il pollice](screenshots/scena3.png) | Frode accertata, distintivo, vaglia e scarico prima della rettifica. Coprire il numero separa responsabilità e attribuzione. |
| [La nona sedia](screenshots/scena4.png) | Rischio accertato, domanda del corso e retro della fotografia prima del telegramma. Il progetto di Margaret dà un significato diverso alla stanza. |
| [La metà che viaggia](screenshots/scena5.png) | Esito ferroviario prima delle carte del custode. Matrice in stazione, ricevuta mobile e ufficio competente. |

## Movimento, scena e audio

[Insegna dalla strada](screenshots/insegna.png) · [Partenza](screenshots/partenza.png)

La velocità impostata rimane invariata. Il passo passa da circa 0,81 a 0,96 unità di mondo. La fase avanza con lo spostamento effettivo. Il piede in appoggio arretra rispetto al corpo e l’altro si solleva. Il cambio di appoggio governa suono e impronta sulla neve. Restano gli effetti esistenti, i volumi distinti e la configurazione musicale precedente. Nessun file musicale è stato modificato o attivato.

## Collaudo eseguito

| Prova | Risultato |
|---|---|
| Prima delle modifiche | `node story-test.mjs` ha visitato 6.399 stati della progressione allora necessaria. |
| Build finale | `npm.cmd run build` superato, inclusi TypeScript e confezionamento offline. Vite segnala un blocco JavaScript oltre 500 kB. |
| Grafo attuale | `node story-test.mjs` ha visitato 2.685 stati distinti del percorso necessario senza vicoli ciechi. Il perimetro è cambiato perché payroll e blotter sono esclusi dal minimo. Controlli separati sui due ordini di T15 e sui confronti con o senza calco. |
| Chrome, percorso canonico | `node tests.mjs` fino a titoli e menu. Tutte le cinque riflessioni, ricaricamento sulla stessa battuta, avanzamento automatico della prima e salto delle altre. Ripresa anche in camera, durante la rivelazione finale, lettera e partenza. HTML offline e JSON di debug verificati. |
| Chrome, percorso anticipato | In una sessione PowerShell separata impostare `$env:ALT=1` ed eseguire `node tests.mjs`. Superato fino ai titoli con 39 reperti. Hotel anticipato, busta ancora chiusa, Blackwell prima di casa e distretto, Herald prima della 207 e ritorno dopo gli appunti. Conto prima dei vaglia e scarico prima dei verbali. Retro accessibile subito. |
| Chrome, percorso minimo | In una nuova sessione impostare `$env:MINI=1` ed eseguire `node tests.mjs`. Superato con 38 reperti, senza ricordi e senza conto riservato né calco. Blocchetto prima dello scontrino. In entrambe le varianti, personale prima dell’obiezione, varco prima dei registri, telegramma per ultimo e odontoiatra prima di Ruth. Nessun uso di Approfondisci. Solo la lettera risulta letta automaticamente. |
| Cinque confronti | Due opzioni errate seguite da quella corretta. Controllati il mantenimento dei fatti, la possibilità di correggersi e il contenuto delle matrici. |
| Assistenza e spazio | `node director-test.mjs` superato. Due soglie a 60 s simulati, blocco e disattivazione, 7 veicoli, 220 ostacoli, 9.625 campioni e 1.387 elementi alti. Verifiche dell’hotel, maschera inattiva in partenza, compatibilità del ritorno e confronto con regia, domanda conclusiva, rapporto firmato, lettera e cartella della fase 4. |

Le partite usano eventi da tastiera e tempo simulato. Il test di sviluppo usa anche stati predisposti. I controlli sulle anticipazioni confrontano parole, condizioni e obiettivi con i fatti disponibili. Non certificano il significato di ogni possibile combinazione o la percezione del giocatore. La ricarica normale salva la battuta, una chiusura forzata può perdere il tempo trascorso dall’ultimo salvataggio. La qualità percepita del passo, la sincronizzazione all’ascolto, il ritmo degli aiuti e la durata restano da valutare dal vivo. Nessuna certificazione di pubblicabilità.

## Checklist per la prossima prova umana

- [ ] Senza suggerire la risposta, chiedere chi potrebbe aver occupato la seconda sedia e chi portò il caffè.
- [ ] Visitare prima il Roosevelt. Verificare che il giocatore sappia perché lascia la busta e quale dato gli manca.
- [ ] Annotare da dove legge Blackwell per la prima volta e se trova il vicolo senza aprire la mappa.
- [ ] Chiedere di distinguere i 72 dai 75 dollari e di dire che cosa prova lo 047 prima e dopo il calco.
- [ ] Saltare una riflessione e verificare se la cronologia ne conserva il ragionamento. Annotare la prima occasione in cui un aiuto arriva troppo presto o tardi.
- [ ] Chiedere quale documento autorizza il secondo pagamento e cosa rischia Margaret. Far distinguere la minaccia dall’esito.
- [ ] Prima del custode far descrivere dove si trovano valigia e matrice e che cosa si ignora della ricevuta. Alla tomba chiedere che cosa si è appena appreso.
- [ ] Controllare scorrimento, ultima riga e feedback dei confronti a 1366×768 e 1920×1080. Nel quinto confronto la data del ricovero può richiedere ↑ e ↓ anche a 1440×900.
- [ ] Ascoltare su neve e legno durante svolte, ripartenze e urti. Controllare visivamente il piede in appoggio. Verificare il silenzio durante il ritorno.
- [ ] Cronometrare una prima partita senza guida, separando lettura, spostamenti, ragionamento e blocchi. Registrare le parole del giocatore prima di ogni rivelazione.
