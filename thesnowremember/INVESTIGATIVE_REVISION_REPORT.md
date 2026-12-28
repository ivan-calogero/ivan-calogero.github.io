# The Snow Remembers · Revisione investigativa mirata

**Fase 2 · Contiene il finale.** Base locale `consolidamento-fase-1`, tag `consolidamento-1` a `40bc898`. Revisione su `revisione-investigativa-fase-2`, checkpoint `revisione-investigativa-2`. Nessun merge, pubblicazione o intervento sul motore.

## Cosa cambia per chi gioca

Jack può imboccare la pista della 207 anche se ignora la colazione. Può leggere il retro del verbale senza uscire dal distretto e passare dalla stazione mentre indaga sul Comune. Al cimitero l’identificazione dipende dalle prove fisiche. La testimonianza di Ruth risponde a una domanda più personale. Che cosa poteva sapere Jim?

| Misura | Consolidamento | Revisione |
|---|---:|---:|
| Reperti conservati | 52 | 52 |
| Necessari nel percorso minimo | 38 | 33 |
| Facoltativi | 14 | 19 |
| Eventi JSON | 32 | 32 |
| Legami diretti requires dei reperti | 37 | 35 |
| Legami diretti requires degli eventi | 66 | 65 |
| Totale legami JSON | 103 | 100 |
| Confronti | 5 | 5 |
| Insiemi di conoscenze nel modello | 2.685 | 5.880 |
| Varianti di pista e richiami nel modello | 55 | 56 |

Ogni voce negli array requires vale un legame. Le porte fisiche, i passaggi di scena e la condizione di presentazione di C4 sono conteggiati separatamente dal JSON. Cambiano sei array dei reperti e tre degli eventi. Si conservano i testi documentali content di tutti i reperti, compresa la firma autografa già presente al consolidamento. L’approfondimento del retro è stato riscritto per essere leggibile prima dello scarico.

Fonti di confronto — AUDIT_INVESTIGATIVO, AUDIT_INDIZI, AUDIT_PISTE e AUDIT_CONFRONTI, Bible, ENGINE_ARCHITECTURE, ENGINE_ROADMAP, CONSOLIDATION_REPORT e KNOWN_ISSUES. Fanno fede gli oggetti effettivi nei sette JSON e il comportamento di story.ts, main.ts, guidance.ts e interludes.ts. I CSV iniziali restano immutati. Corretto qui il nome della camera 207 che nell’audit riportava una descrizione dell’interno. La versione precedente della Bible è in Git al tag originale.

## Decisioni narrative e rischi

| Problema e causa | Intervento e beneficio previsto | Costo, rischio e verifica |
|---|---|---|
| Le iniziali sul registro dipendevano dall’intera colazione attraverso coffee. | meeting incrocia calls e register. Il distintivo apre già il distretto. Il registro indica la portineria. Le visite non provano quattro incontri. | ticket, ledger, table e carbon sono facoltativi. Si può perdere Il posto vuoto. Percorso MINI completato senza i quattro. |
| Il retro dello stesso foglio dipendeva dal viaggio a Blackwell. | Prima il fronte, poi il retro sullo stesso punto. Dopo lo scarico Jack distingue il numero dalla firma. C1 richiede ora esplicitamente freight. | Si può sospettare prima il capo. Mancano ancora montaggio e inventario. Verificati entrambi gli ordini e il contrassegno dopo il caricamento. |
| La bozza richiedeva anche reports benché Hale indichi la redazione. | Con notes si identifica la bozza. Per C2 resta mismatch fra note e verbali. | L’articolo contiene accuse e la legenda esplicita i compensi. Anticipare la lettura facilita C2. Verificato che la bozza da sola non attiva mismatch. |
| La scheda riservata di Jim richiede truth anche con la matricola. | Vincolo C mantenuto. Una volta capite le fonti, Jack distingue le richieste ufficiali da quelle riservate. Viene esplicitata la ragione del ritorno. | È il ritorno più autoriale. Il numero da solo consentirebbe la ricerca materiale. Valutare se il dubbio espresso al distretto lo rende credibile. |
| Il registro indica il telegrafo ma la stazione attendeva C3. | audit apre tutti e quattro i documenti. crossing registra la disponibilità delle carte. C4 aspetta risk. Deduzioni conserva la domanda sulle copie e il confronto si attiva senza ripetere visite. | Se il telegramma viene letto subito, la riflessione sul destinatario può non scattare. Verificata la sequenza treno prima di C3 e subito C4. Eccezione legacyRail per vecchie partite. |
| Ruth era richiesta anche dopo riscontro medico e ricevuta. | burial e dental bastano per identity. La dichiarazione dà voce all’amica e motiva la ricerca delle consultazioni. Il quaderno di Jim conserva il suo riconoscimento se si omette la dichiarazione. | Rischio di ridurre il peso di Ruth. MINI e ordine calchi prima del registro superati. Resta necessario il referto per la causa della morte. |
| Si poteva confondere il ritiro con la presenza al colpo. | C5 chiede la ricostruzione meglio sostenuta. Si affiancano cinque originali con i dettagli rilevanti e una sintesi per fonte. | Restano 18 minuti fra telefonata e colpo senza osservazione continua. Non si introduce alcun testimone. Verificati sintesi e accesso agli originali. |

### Criterio di accesso per tutti i nodi

A indica un accesso fisico. B indica una relazione conoscitiva, come individuare una pratica in archivio. C indica una precedenza drammatica. La matrice in fondo riporta il vincolo prevalente per reperto. Il trattino indica assenza di prerequisito specifico oltre al poter raggiungere il luogo. Gli oggetti personali associati a una pratica emergono per memoria, anche quando sono già in tasca. La chiave della 207 è individuata grazie a B e apre fisicamente la stanza con A. La sala del custode è visitabile prima del rinvio, ma la selezione delle schede unisce B e C. Il tubo è fisicamente presente. La ricevuta serve a seguire la pista della valigia fino alla sepoltura, il calco identifica già la donna. Richiedere anche il registro è una scelta di continuità, non una seconda prova medica.

Per gli eventi, i collegamenti B sono debt, coffee, meeting, blackmail, mismatch, duplicates, method, cut, shipment, signature, books, federal, crossing, identity, trail, rumour, east e difference. Descrivono osservazioni, domande o ipotesi e non equivalgono a soluzioni. compare include anche C, poiché l’interpretazione dei vaglia segue la frode. fraud, truth, correction, risk, noTrain, loss, match, reckoning, prepared, farewell e complete sono passaggi C legati alle risposte o alle scene. threshold e carry registrano passaggi materiali A con conseguenze di regia. I marcatori di risposta traced, solved, verified, checked e recognized → linked preservano l’ordine. Le soglie outside → inside, il tubo grave, la memoria recalled → memory, la lettera folded → still e la partenza ignition → departed mantengono le azioni e le pause originali.

### Taccuino, piste e pensieri

Il CSV confronta P01–P55 sugli stessi esempi dell’audit. Ogni riga riporta obiettivo, testo ed eventuali richiami distinti. I codici V identificano ulteriori esiti osservati fuori da quei campioni. Più varianti precedenti possono confluire nello stesso testo. Le righe nota riportano differenze effettive fra funzioni con gli stessi input. Dove il percorso prima era impossibile, il risultato precedente è un confronto controfattuale. Le dipendenze in queste righe sono un esempio di azioni sufficiente, non una lista di obblighi. Le righe di contesto sintetizzano i cambi di comportamento. Il CSV non include i file compilati né il solo riordino del codice.

- Prima «Al 114, sulla scrivania in fondo a sinistra». Ora «Nella lettera mi aveva dato un solo indirizzo. 114 Main Street.» Il secondo richiamo dà la fonte del luogo. Chi ha già il registro può invece cercare il centralino. Chi conosce già il centralino può ignorare la colazione.
- La nota usa il confronto o la destinazione della pista come tema. Fatto, ipotesi e intenzione sono separati. Le ipotesi decadute restano in Cronologia. Deduzioni raccoglie questioni laterali ancora aperte e riscontri recenti. Si mantengono tre schede per conservare i gesti e il recupero dei pensieri saltati. Alcuni fatti sono ancora visibili in entrambe, con scopi diversi.
- ACQUISITO distingue il reperto dal dettaglio facoltativo. Una rettifica dichiarata segnala ◆ NUOVA LETTURA finché si riapre il documento. Si salva la coppia reperto/condizione in seenNotes, opzionale nella v5. Non si revoca la consultazione del dettaglio. Le variazioni del solo commento contestuale non generano tutte un avviso.
- Timer invariati. Nove ricordi non azzerano l’attesa. Il primo pensiero riprende la domanda, il secondo una traccia. Durante lettura, scena o avvicinamento non avanza il richiamo. Un confronto pronto ha un segnale nel taccuino e un richiamo breve dopo 1,3 secondi utili quando consentito. Dopo signed prevale il silenzio con segnalazione visiva. I comandi sono adattati al touch. Verificati foto a timer avviato, blocco e disattivazione.
- La libertà riguarda l’ordine e le corroborazioni. Il giocatore formula ipotesi diverse sugli stessi nuclei probatori. Non sono stati aggiunti percorsi OR, filoni o esiti alternativi.

### Cinque confronti e peso delle prove

| Confronto | Che cosa si vede insieme | Interpretazioni errate e recupero |
|---|---|---|
| C1 Blackwell | Quattro fonti. Timbro già al capo, scarico senza firma, montaggio dichiarato il 4 e sigilli intatti il 6 sullo stesso lotto. | Un lavoro vero urta contro le date. L’incasso attribuito a Jim confonde timbro, firma e beneficiario. |
| C2 Vaglia | Tre fonti. Date, importi uguali, tre segni e tre mestieri. La sintesi omette la conclusione letterale della legenda. | Per le camere manca il conto. Per il silenzio di Hale non si spiegano tre ruoli. L’originale resta esplicito, per scelta di fedeltà. |
| C3 Margaret | Obiezione, richiamo condizionale e righe sopra le firme accanto alla seconda uscita. | Chi autorizzò si distingue da chi ricevette. La sospensione riguarda il salario, la cassa ha pagato. |
| C4 Helena | Telegramma, titolo 804, sedici persone al varco e sedici titoli controllati. | Un titolo diverso non spiega il mancato passaggio davanti a Doyle. Nessuna vendita a bordo sostiene la seconda alternativa. Il controllo umano resta fallibile. |
| C5 Curva | Ritiro alle 17:18, telefonate alle 17:24 e 17:28, ordine alle 17:31, MT 416 e vetro alle 17:42, ricovero incongruo. | Il ricovero precede il fatto di sei giorni. La targa e il recupero della berlina alla curva contrastano con un’altra auto. Il rapporto nega di aver visto il volto. La responsabilità di Jack resta intatta. |

La prima risposta errata richiama la prova pertinente. Le successive aggiungono una domanda di metodo. Nessuna penalità. La posizione delle soluzioni resta 3, 2, 1, 3, 1 per preservare anche la ripresa degli errori. Su schermo stretto le fonti sono impilate nella stessa pagina scorrevole. Non tutte le righe entrano contemporaneamente nel campo visivo di un telefono.

### Introspezioni

Il posto vuoto corregge l’ipotesi del secondo cliente. Una chiave sola distingue visita e incontro. Il pollice separa l’uso dello 047 da Jim e prepara il passaggio alle fonti. La nona sedia restituisce il progetto di Margaret e la posta personale delle copie. La metà che viaggia spiega il passaggio dalla stazione al custode. Rimangono condizionali. Nessuna nuova scena obbligatoria. Senza queste pause restano conto, autorizzazione, controprova del timbro, documenti della scuola, telegramma e rinvio sugli effetti personali. La riabilitazione di Jim, la scoperta al cimitero e la responsabilità di Jack restano in questo ordine. Nessun cambiamento a lettera, regia, audio o movimento.

## Verifiche e limiti

`npm run test:all` completato con codice 0 sulla build finale, inclusi ricompilazione, controllo distribuzione e nuova prova revision-test. Il test di storia confronta gli insiemi raggiungibili, richiede che ogni prossima destinazione modellata sia disponibile e ancora inedita, controlla riferimenti prematuri selezionati, contenuti delle matrici, dipendenze e rivelazioni. In ciascun insieme non terminale esiste un passo ulteriore. Le azioni aggiungono conoscenze senza cancellarle, il grafo è finito e ogni foglia raggiunta ha complete. La lunghezza minima è 33 reperti e l’intersezione dei reperti agli esiti coincide con quei 33. MINI conferma un arrivo effettivo in browser senza i cinque nuovi facoltativi.

### Dove nascono i 3.195 insiemi ulteriori

Ho rieseguito i due enumeratori sulle rispettive versioni di story.ts e JSON. A parità di chiave completa, inclusi eventi derivati, 2.264 insiemi sono identici. Proiettando invece su reperti e azioni esplicite, tutte le 2.685 combinazioni precedenti sono presenti. In 421 casi cambiano quindi i collegamenti automatici. La tabella usa categorie disgiunte. Per riprodurla, dalla storia ordinata per ID conservare i 38 reperti modellati e i marcatori di finalSteps, solved, checked, grave e outside. Sottrarre le chiavi del consolidamento e applicare i predicati della tabella.

| Nuova condizione | Da sola | Anche con key senza carbon |
|---|---:|---:|
| key senza carbon | 1.425 | — |
| seal senza freight | 432 | 240 |
| draft senza reports | 32 | 160 |
| Almeno una carta ferroviaria senza verified | 120 | 600 |
| grave senza witness | 31 | 155 |

Il modello conserva i cinque nuovi facoltativi e astrae i quattordici precedenti. Si ferma la raccolta a carry. Il controllo non esplora tutte le permutazioni con identico insieme, la geometria di ogni percorso, le finestre temporali delle scene, ogni possibile combinazione dei ricordi o tutte le versioni di salvataggio. Alcuni stati astratti permettono ricerche tardive senza modellare la posizione fisica. Le verifiche su payroll e blotter, fotografie e ricordi sono mirate. L’assenza di vicoli ciechi vale per il modello. Il conteggio non misura quante partite siano narrativamente differenti.

| Prova completata | Riscontro |
|---|---|
| story-test, revision-test | Cinque matrici, dipendenze valide, segnalazioni e controprove. Retro prima dello scarico, bozza prima del verbale, sequenza manifest → gate → rail → wire prima della firma, calchi prima del registro. |
| tests e varianti ALT, MINI, FINAL, RESUME, NORTH | Navigazione desktop, errori e recupero, prosecuzione, scene e salti, arrivo al finale, HTML e dati offline. Percorsi senza approfondimenti salvo lettera. |
| Compatibilità | revision-test carica nel browser l’HTML del tag con una partita v5 costruita al distretto, poi la nuova build sulla stessa origine. La lettura resta, il retro è subito esaminabile e la rettifica viene riconosciuta anche al successivo riavvio. Non è un campione di salvataggi di giocatori. |
| director-test, continuity, final-check | Richiami, accesso hotel, continuità, soglia e ritorni, prove legacy v3 e v4, isolamento dei dodici checkpoint. |
| music-test e distribuzione | Nove brani e due scene. Verificati fine naturale, ripresa, silenzio della lettera e gestione risorsa assente o corrotta. |
| mobile-test | Chrome con touch emulato, paesaggio e rotazione, collisioni, sospensione, taccuino, C2 e C5, fonti, ripresa dell’errore. Nessun dispositivo fisico certificato. |

Avvisi di build presenti per il pacchetto JavaScript oltre 500 kB e il file deprecata.mp3 con nome scena non riconosciuto, escluso dall’indice. Nessuna modifica alle tracce. Per il confronto usare cartelle e origini distinte, poiché le versioni condividono la chiave locale snow-case-v2. Non trasferire al consolidamento una partita avanzata secondo le nuove regole. La compatibilità verificata va dal consolidamento alla revisione.

### Come confrontare e ripristinare

```powershell
git diff --stat consolidamento-1 revisione-investigativa-2
git show consolidamento-1:NARRATIVE_DESIGN_BIBLE.md
git archive --format=zip -o originale.zip consolidamento-1 dist
git archive --format=zip -o revisione.zip revisione-investigativa-2 dist
```

Per ripristinare il codice con area di lavoro pulita, usare `git switch consolidamento-fase-1` oppure `git switch --detach consolidamento-1` per fissare esattamente il tag. Per tornare alla fase 2 usare `git switch revisione-investigativa-fase-2`. La distribuzione web è l’intero contenuto di dist servito come sito statico. Per la copia locale mantenere The Snow Remembers.html vicino alle cartelle audio. Per ripetere tutte le prove usare il repository con i tag, le dipendenze installate e Chrome.

### Questioni aperte per valutazione umana

1. Il percorso senza colazione lascia abbastanza tempo per sospettare di Jim? La mancanza di Ruth impoverisce la scoperta?
2. La motivazione del ritorno per la scheda riservata e quella dell’attesa di C4 sono credibili anche per chi ha letto tutto in anticipo?
3. La legenda esplicita di C2, la visibilità delle smentite, l’equilibrio delle alternative e il secondo richiamo aiutano senza suggerire la risposta?
4. Sul telefono lo scorrimento preserva il confronto mentale? La distinzione fra dettaglio e rettifica si comprende subito?
5. C5 comunica bene il salto fra evidenza indiretta e certezza emotiva? Solo se il pubblico richiedesse una prova continua si dovrebbe discutere con l’autore una nuova informazione. Nessuna è stata aggiunta.

Non sono stati svolti playtest umani. Il protocollo è una proposta separata. Nessuna estrazione del motore, nuovo caso o editor.

## Matrice editoriale dei 52 reperti

● necessario, ○ facoltativo. La colonna centrale separa il dato dalla lettura ragionevole nel contesto. L’ultima colonna è una possibile inferenza indebita del giocatore, non un fatto narrativo. Le letture sono valutazioni editoriali, non citazioni dell’interfaccia.

| ID | Vincolo | Dato disponibile | Contesto di Jack, ipotesi e funzione | Abbaglio possibile |
|---|---|---|---|---|
| whisky ○ | — | Un bicchiere e un’abitudine | Il declino è noto. Il bicchiere restituisce la solitudine di Jim senza invalidare le sue carte. | Ha perso ogni lucidità |
| photo ○ | — | Una coppia prima della crisi | Jack conosce la coppia. La stanza prende un altro senso con la scuola serale. Conserva ciò che manca alla casa. | La stanza implicava figli |
| badge ● | — | 047 e chiave di servizio | La chiave è materiale. La distinzione fra numero e firma acquista peso col timbro. Apre il distretto. | Numero uguale a firma |
| money ● | — | Tre vaglia uguali senza destinatario | Nel cassetto manca il beneficiario. Il dubbio di un debito resiste fino a C2. Non serve ricordare le somme. | Debito o ricatto |
| ticket ○ | — | Due caffè a un tavolo | Dalla casa al diner si può seguire un appuntamento solo presunto. Dà a Jim una mattina ordinaria. | Due clienti seduti |
| ledger ○ | — | Una tazza da asporto | Anche prima della copia domestica si vede l’asporto. Il conto diventa di Jim solo incrociando le due copie. | Jim beve entrambi |
| table ○ | B ledger+ticket | Corsa cerchiata e angolo mancante | Con le due metà del conto si riconosce il tavolo. Lo strappo suggerisce la matrice, il cerchio resta ambiguo. | Il cerchio prova la fuga |
| carbon ○ | B table | Consegna abituale al Roosevelt | La consegna conduce all’hotel. Se il centralino è già letto, corrobora il luogo e lascia incerta la voce. | Jim portò il caffè |
| calls ● | A badge | 047 chiama la 207, voce ignota | Con lo 047 in mano si identifica il posto. La voce resta anonima. Date e registro suggeriscono la busta. | La voce era Jim |
| reports ● | A badge | Sei casse diventano due | La distinta nomina Blackwell anche senza Hale. Si può voltare il foglio e tenere aperto il dubbio sul capo. | Errore di conteggio |
| recruits ○ | A badge | Jack e Jim reclute insieme | La prima divisa ricorda la lealtà tra colleghi. Nessun alibi automatico. | Amicizia come alibi |
| register ● | — | J.S. visitò la 207 di Hale | Senza telefonate J.S. resta ambiguo. Il centralino rende sensata la ricerca del permesso in portineria. | Quattro incontri certi |
| key ● | B meeting | Permesso anche in assenza | Il permesso corregge l’equazione fra visite e incontri. L’assenza di Hale dà senso a cercare le carte nella 207. | Prova di un patto criminale |
| notes ● | A key | Tre simboli e originali all’Herald | Dalla camera all’Herald si segue la nota di Hale. Prima del verbale il sei resta una domanda. | Simboli già decifrati |
| threat ○ | A key | Una minaccia contro chi sale le scale | La minaccia dà un costo alle visite. Dopo C2 si rilegge come rischio corso per le fonti. | Hale è l’autore |
| accounts ● | — | Anticipi segnati, rimborso rifiutato | Anche prima dei vaglia si vede il rifiuto. Sono i simboli con la legenda a chiarire C2. | Hale incassò |
| draft ● | B notes | Inchiesta sospesa e legenda di tre fonti | Le note identificano il pezzo. Le accuse attendono conferma. La legenda collega i compensi ai ruoli senza svelare i nomi. | Bozza pubblicata o già provata |
| transfer ● | A badge, C truth | Jim cercò il 1932 agli archivi | Dopo C2 Jack cerca cosa Jim chiedeva apertamente. Il trasferimento fornisce anno e archivio. | Trasferimento uguale a sparizione |
| audit ● | B trail | Registro, rinvio al telegrafo e pagine mancanti | Col fascicolo del 1932 si aprono due piste. L’obiezione riguarda le firme, il telegrafo le copie. | Ha sottratto lei i fogli |
| evening ○ | B trail | Margaret voleva insegnare a casa | Con l’anno si ritrova il progetto di Margaret. Una camera che sembrava vuota poteva ospitare una classe. | Stanza per un figlio |
| wishes ○ | B audit | Meg invitava Jack a cena | Dopo il registro la voce di Meg riporta i tre alla stessa tavola. L’invito è un ricordo. | Invito recente |
| pencil ○ | B trail | Iniziali e invito a correggersi | La pratica fa riaffiorare una battuta sulle correzioni. Acquista peso dopo la firma di Jack. | Confessione anticipata |
| rail ● | B audit | Biglietto intatto, ricevuta gemella della valigia | Dal registro alla stazione. Il titolo intero suscita il dubbio, la ricevuta avrà valore al cimitero. | Era già morta |
| manifest ● | B audit | Tutti controllati, manca quel titolo | Prima del titolo vale il conteggio. Dopo si verifica l’assenza dell’804, senza escludere da sola altri titoli. | Nessun viaggio possibile |
| gate ● | B audit | Doyle non la vede al varco unico | Doyle conosce Margaret. Confrontare persone e titoli distingue il transito dal possesso di un biglietto. | Testimone infallibile |
| wire ● | B audit | Copie promesse al procuratore | Il registro permette di trovare il destinatario prima di C3. Rende personale il rischio di portare le copie. | La promessa prova l’arrivo |
| burial ● | C noTrain | Ricevuta nella tasca di una sconosciuta | Dopo C4 la ricevuta porta alla sepoltura. Se i calchi sono già noti completa il ponte fra persona e valigia. | Oggetto uguale a identità |
| witness ○ | C noTrain | Ruth riconobbe l’ex coinquilina | La richiesta di avvertire Jim riapre una domanda umana. Regge anche come lettura successiva ai calchi. | La richiesta prova che fu avvertito |
| dental ● | C noTrain | Calchi coincidenti e rinvio al tubo | Il medico identifica la donna. Il registro collega la ricevuta. Solo il referto originale corregge la causa della morte. | Identità implica omicidio |
| permit ● | C loss | Jim indica ingresso est e originali | Dopo la perdita Jack vuole sapere cosa consultò Jim. L’ingresso est è nelle parole di Jim, l’attesa resta incerta. | È ancora vivo |
| filed ● | A inside | Versione d’archivio con uomo dimesso | Dentro il deposito il ricovero di sei giorni prima incrina la versione ufficiale. Confrontare la prima stesura. | Ferito sopravvissuto |
| order ● | A inside | Ordine di fermare un rapinatore solo | L’ordine basta a capire cosa credeva la pattuglia. Le telefonate distinguono l’ordine dalla verità. | Rapinatore reale |
| dispatch ● | A inside | Firma di Margaret, MT 416, fanale rotto e recupero alla curva | La firma prova il ritiro. Targa e danni identificano la vettura a C5. La continuità alla guida è inferita. | Ritiro garantisce guida continua |
| switch ● | A inside | Il garage segnala la conducente, il capitano ordina un depistaggio | Il garage segnala Margaret alla guida e il capitano ordina l’inganno. Confrontare orari, fanale e targa. | Agente complice |
| signed ● | C filed+order+dispatch+switch | Jack sparò alla MT 416 senza vedere il volto | Dopo le quattro carte emerge Jack. La mancanza di un volto lascia al giocatore il peso della ricostruzione. | Conosceva il bersaglio |
| winter ● | C reckoning | Jim seppe dello sparo prima di provare l’inganno | Dopo C5 cambia il senso dei cinque anni. Il quaderno distingue il colpo dalla conoscenza dell’inganno. | Cinque anni di vendetta |
| letter ● | C winter | Jim perdona e affida la verità | Dopo il quaderno il perdono è una scelta di Jim. Conservare la lettera e la pausa prima di affidare le prove. | Perdono equivale a innocenza |
| bundle ● | C farewell | Prove salvate, scala ceduta, invito spedito | Dopo il silenzio la scala spiega l’attesa. La cartella porta la responsabilità fuori dalla stanza. | Jim si sottrasse apposta |
| freight ● | — | Quattro colli, 047 a macchina senza firma | Prima del retro resta un numero senza firma. Dopo si può distinguere l’impronta dalla presenza fisica di Jim. | Jim ritirò di persona |
| motor ○ | — | Spazzaneve fermo, servono cuscinetti | Un guasto rende plausibile la richiesta di pezzi. Il lavoro effettivo si giudica con C1. | Guasto successivo lo dimostra |
| tin ○ | — | Due turni, stesso logorio | Le tazze parlano dei turni e della fatica. Non aggiungono cifre alla frode. | Codice di turni illeciti |
| invoice ● | — | Comune ha pagato pezzi dichiarati montati | Il pagamento può essere letto per primo. La data diventa sospetta con l’inventario successivo. | Pagamento prova esecuzione |
| payroll ○ | — | Conto 047, tre somme uguali | Anche prima dei vaglia emerge lo 047. La coincidenza permette di cercare il foglio sotto le copie. | Jim era a libro paga |
| ashes ○ | — | Si parla di protezione e doppio registro | La protezione pagata rende plausibile il sospetto. Dopo C2 separare chi compra il passaggio da chi compra informazioni. | Jim riscuoteva |
| stock ● | — | Al controllo del 6 i sigilli sono intatti | Il marchio identifica il lotto. Con fattura e date smentisce il montaggio. La vendita rimane sospesa. | Vendita già avvenuta |
| wage ○ | — | Responsabilità condivisa per incidente | Il costo del vetro diviso in due dà dignità ai lavoratori e distingue l’incidente dal denaro di Jim. | Trattenuta collegata alla frode |
| blotter ○ | B payroll+money | Jim cercava il duplicato evitando il capo | La coincidenza dei conti dà una ragione per tornare al 114. La copia cercata di nascosto integra la rettifica. | Complicità dimostrata |
| seal ● | A badge, B reports | Solo due in custodia, timbro al capo | Il fronte basta a leggere il retro. Solo lo scarico dà senso alla disponibilità del timbro. Il capo non è visto usarlo. | Capo certamente autore materiale |
| objection ● | B audit | Stesso asse fatturato due volte | Dal rinvio del registro si arriva alla contestazione del pezzo. Accostarla alla minaccia e alle due firme. | Stessa frode e stessi autori del 1937 |
| warning ● | B audit | Minaccia condizionale di sospensione | La minaccia rende concreta la posta in gioco anche se letta prima dell’obiezione. Sospensione condizionale. | Già licenziata |
| lesson ● | B audit | Ricevuta e autorizzazione hanno firme diverse | Margaret insegna a distinguere due atti. Il giocatore applica la lezione a C3. L’agente autorizza la spesa. | Ogni firma è consenso |
| parcel ○ | — | A vicolo chiuso paghe in cucina | L’avviso sulle paghe restituisce il quartiere durante la bufera. Nessuna nuova destinazione. | Nuovo luogo obbligatorio |
