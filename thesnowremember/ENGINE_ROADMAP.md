# Jack Mercer · Proposta di motore e migrazione

**Stato del documento · proposta per decisione dell’autore.** Nessun motore, schema, pacchetto o editor è stato implementato. La base osservata è descritta in [ENGINE_ARCHITECTURE.md](ENGINE_ARCHITECTURE.md). I comportamenti da proteggere sono nell’[audit](AUDIT_INVESTIGATIVO.md).

## Decisione raccomandata

Mantenere The Snow Remembers giocabile durante l’intera estrazione. Usare il gioco corrente come prova di compatibilità e una microstoria radicalmente diversa come prova di indipendenza. Iniziare dalla rappresentazione delle conoscenze e dal confine fra eventi e azioni. La grafica è già relativamente indipendente. Riscriverla non rimuoverebbe le condizioni su Hale, sul custode o sull’automobile.

L’obiettivo pratico è consentire a un autore di cambiare domanda, ordine, numero di prove, luoghi e finale attraverso dati e risorse. Una nuova geometria, un movimento di camera inedito o una nuova interazione fisica possono richiedere codice condiviso. Ogni nuova condizione sul nome di una persona nel nucleo sarebbe invece un segnale di separazione incompleta.

## Quattro responsabilità

| Livello proposto | Possiede | Confine da rispettare |
|---|---|---|
| Motore di gioco | Ciclo, Three.js, ASCII, camera, movimento, collisioni, scene, azioni desktop e touch, audio, salvataggio fisico, debug | Riceve scene, posizioni, profili e comandi. Restituisce azioni come entra, esamina, scegli, chiudi, termina sequenza. Non conosce la verità narrativa |
| Motore investigativo | Riduzione deterministica delle azioni, condizioni, fatti, ipotesi, priorità delle piste, confronti, revisioni, effetti da emettere | Funziona senza browser e senza orologio reale. Espone una vista pubblica separata dallo stato completo |
| Libreria condivisa | Jack, prefabbricati di edifici e arredi, superfici, componenti ASCII, caratteri, gesti di regia, tipi di documento, UI e suoni riusabili | Risorse identificate per nome stabile e versione, nessun accesso diretto allo stato del singolo caso |
| Pacchetto di caso | Cronologia, luoghi, fonti, condizioni, testi, tavole, piste, sequenze, musica, finale e test editoriali | Dipende da un contratto di versione. Niente funzioni arbitrarie nei dati. I riferimenti devono risolversi prima di avviare il caso |

Un caricatore controlla versione e riferimenti, prepara gli indici e passa al gioco il caso selezionato. Per la prima migrazione è sufficiente scegliere il pacchetto in build. Multicaso a runtime e download di contenuti possono attendere. Conservare una versione offline con catalogo locale verificabile.

## Pacchetto proposto

Sotto `cases/<caseId>/` ogni file ha un proprietario editoriale e una responsabilità. I nomi sono esempi. Le estensioni non impongono che l’autore lavori direttamente in JSON.

| Risorsa | Campi e regole |
|---|---|
| manifest.json | caseId immutabile, titolo, caseVersion, schemaVersion, compatibilità engine, lingua predefinita, punto iniziale, finali accettati, dipendenze condivise, riferimenti ai file e impronte degli asset |
| people.json, places.json | Identità, alias, ruoli e conoscenze per periodo. Luogo, nome visibile, proprietario, profilo di luce, suono e camera. Tenere separata la verità privata destinata agli autori |
| map.json | Aree, limiti, superfici, prefabbricati e trasformazioni, solidi, porte con sorgente e destinazione, posizione valida di arrivo, condizione, risposta prematura, percorso di ritorno, coordinate della mappa e punti interattivi |
| clues.json, facts.json | ID di reperto distinto dal fatto. Proprietario, fonte, frammenti visibili, dettaglio, illustrazione, ubicazione, esaminabilità, osservazioni, fatti prodotti e relative fonti. Una dichiarazione può essere falsa pur essendo osservabile |
| hypotheses.json | Proposizione, soggetto che la crede, sostegni, obiezioni, versioni, stato aperto, smentito o corroborato. Distinguere il sapere di Jack da quello mostrato al giocatore |
| events.json | Condizione, azione scatenante se richiesta, fatti derivati, effetti, frequenza, precedenza, regola di ripetizione. Una rivelazione espone un fatto pubblico e rettifica le ipotesi coinvolte |
| deductions.json | Condizione di apertura, gruppi sufficienti di prove, estratti per percorso, domanda, opzioni con ID stabile, esito motivato, feedback per errore, fatto prodotto solo alla conferma |
| guidance.json | Domanda aperta, fatti citati, intenzione in prima persona, condizioni di ingresso e scadenza, priorità, ambito, visita già avvenuta, richiami, silenzi e varianti di dispositivo |
| cinematics.json | ID di sequenza e di passo, condizione, attore, camera, tavola, testo, durata o conferma, saltabile, informazioni garantite, punto di ripresa ed effetto terminale |
| audio.json | Elenco shuffle, collegamenti da scena a risorsa, guadagni, entrata, politica di coda, silenzio, regola in caso di file assente o errore. I tempi audio non comandano la logica investigativa |
| locales/it.json, art/, music/, tests/ | Testi per chiave, tavole e tracce locali, percorsi campione, prove di regressione e checkpoint con nomi stabili. Un solo idioma basta per iniziare |

### Rappresentare una prova

Distinguere cinque passaggi. Jack può avvicinarsi a un documento, esaminarlo, leggerne il retro, ricavarne un’osservazione e trarre una conclusione. La prima lettura del verbale prova che **il verbale dichiara** un ricovero. Soltanto confrontando la data si può contestarne la pertinenza. Conservare per ogni osservazione fonte, frammento, tipo di accesso, soggetto e momento. Due copie dello stesso originale non sono testimonianze indipendenti.

Esempio puramente progettuale per un porto. Il passaggio registrato può essere dimostrato da una lista nominativa autenticata o dalla combinazione di un tagliando personale e un controllo all’unico varco. In entrambi i percorsi occorre prima stabilire l’identità dell’uomo cercato.

```json
{
  "id": "passaggio",
  "when": {
    "all": [
      { "fact": "identita_stabilita" },
      { "any": [
        { "fact": "lista_nominativa_verificata" },
        { "all": [
          { "fact": "tagliando_personale_convalidato" },
          { "fact": "varco_unico_controllato" }
        ] }
      ] }
    ]
  },
  "onCorrect": { "record": "passaggio_riconosciuto" }
}
```

L’esempio mostra solo la condizione di disponibilità e l’esito. Ogni gruppo deve indicare quali estratti mostrare. Nel primo percorso il giocatore vede la lista, nel secondo vede i due riscontri. Se li possiede entrambi può consultarli tutti. Nessuna risposta può citare un dato esclusivo dell’altro percorso. Attraversare il varco prova l’accesso al molo, non l’imbarco.

### Semantica delle transizioni

- Registrare un’azione verificando luogo, modalità e requisiti al momento dell’azione. Conservare la provenienza delle prove usate. Calcolare fino a stabilizzazione i fatti permanenti che ne derivano. Ordinare deterministicamente gli effetti concorrenti e impedire doppie emissioni.
- Limitare la prima versione della chiusura logica a condizioni positive all e any. Usare le assenze per la presentazione o per stati temporanei espliciti. La mancata scoperta di una denuncia non prova che nessuno l’abbia sporta. Gestire l’esclusività attraverso stati finiti, senza regole che si cancellano a vicenda.
- Separare disponibilità, tentativo e soluzione. Una risposta errata aggiorna feedback e tentativi. Una corretta genera un fatto una sola volta. Una rivelazione che deve maturare dopo una scena richiede il suo completamento, naturale o tramite salto autorizzato. La rilettura non riesegue conseguenze o premi.
- Per le piste filtrare prima i riferimenti non conoscibili, poi le domande già risolte e i luoghi irraggiungibili. Fra le rimanenti privilegiare il dubbio appena aperto e conservare alternative nel taccuino. Derivare fatto, ipotesi e intenzione dallo stesso tema quando possibile. Un silenzio deliberato deve avere motivo e condizione di uscita.
- Consegnare al gioco una vista pronta per la presentazione. Separare tipi grafici dai testi e dai dati privati. Il comando astratto «confronta» può essere reso come tasto, pulsante o gesto. L’azione è identica.
- Per la musica preservare il punto di pausa dello shuffle e la fine naturale della traccia dedicata quando termina la scena. Stabilire con l’autore la precedenza fra una nuova traccia e il silenzio di una lettera. Testare file corto, molto lungo, assente, errore, pausa, rientro e cambio di scena prima della fine.

### Salvataggio per caso

Chiave proposta per profilo, caso e slot. Conservare versione del formato, versione del pacchetto, registro ordinato delle azioni di base, acquisizioni e approfondimenti, scelte, ricordi già mostrati, luogo e posa, modalità, sequenza e passo, effetti già consumati. Le preferenze di dispositivo restano separate. Non registrare la verità privata come conoscenza pubblica.

Per importare snow-case-v2 leggere una copia, usare un adattatore dedicato alle vecchie versioni, ricostruire lo stato e confrontarlo con gli esiti attesi. Scrivere in un nuovo slot solo dopo verifica, lasciando intatto il vecchio. Se manca un ID dopo una revisione, usare una migrazione dichiarata o riaprire il pacchetto compatibile. Evitare il riavvio silenzioso. Una modifica alle regole può invalidare la semplice riesecuzione dello storico. Perciò fissare la versione interpretata e verificare gli stati intermedi, inclusi ricordo, lettera e partenza.

## Editor e validazione

Un editor locale è fattibile dopo la stabilizzazione del formato. Prima realizzare, previa approvazione, un lettore diagnostico che usi lo stesso valutatore del gioco. Poi affiancare grafo, cronologia reale, mappa e anteprima del taccuino in uno stato scelto. Mostrare una vista «cosa può sapere il giocatore», un percorso minimo alla selezione e un controesempio riproducibile per ogni errore. Solo dopo introdurre modifica, annullamento, confronto fra revisioni ed esportazione deterministica. Evitare un secondo interprete delle regole nell’editor.

| Controllo futuro | Metodo automatico e prova restituita | Cosa deve decidere una persona |
|---|---|---|
| Dipendenze circolari | Componenti fortemente connesse e chiusura dai fatti iniziali. Verificare ingressi alternativi prima di segnalare un ciclo bloccante | Se una visita ricorrente ha senso |
| Eventi e reperti irraggiungibili | Esplorare stato investigativo insieme a area, accessi, modalità e consumo delle azioni. Produrre prerequisito mai raggiunto o porta senza ingresso | Se il contenuto è intenzionalmente escluso |
| Softlock | Dal grafo raggiungibile risalire dagli stati terminali ammessi. Ogni stato raggiunto senza via al finale è un candidato. Includere salvataggi, uscite e salti | Se la via esistente è comprensibile, visibile e praticabile con dita o tastiera |
| Pista incoerente | Verificare riferimenti dichiarati, pista già soddisfatta, destinazione irraggiungibile, stati senza guida né silenzio e conflitti di priorità | Se la formulazione sembra un pensiero autentico |
| Anticipazione | Per ogni testo attivo confrontare fatti citati e conoscenze pubbliche su tutti i percorsi d’ingresso. Restituire il percorso che manca della premessa | Riconoscere allusioni, impliciti, immagini e tono non annotati |
| Informazione indispensabile nascosta | Ripetere l’analisi senza dettagli, opzionali e scene saltate. Richiedere una fonte equivalente visibile o una lettura esplicitamente obbligatoria | Se l’estratto contiene davvero la premessa, come la legenda dei compensi |
| Confronto insolubile | Per ciascun gruppo sufficiente controllare domanda, prove mostrate, provenienza, soluzione unica dichiarata, effetti e possibilità di riprovare | Se una risposta è davvero più solida, se il testo la suggerisce troppo o lascia una seconda soluzione |
| Prerequisito ridondante | Verificare se gli altri lo implicano, poi simulare la sua rimozione e confrontare nuovi stati, ordine delle rivelazioni e prove disponibili | Se protegge il ritmo, una relazione umana o solo una vecchia convenzione |

La copertura esatta richiede uno spazio finito. Per ridurlo accorpare solo stati indistinguibili per le regole future. Ordine, luogo, letture e scene non si possono scartare se cambiano un esito. Usare prima analisi delle dipendenze, poi esplorazione per segmento, infine percorsi browser mirati su mappa e riprese. Indicare limiti, stati esclusi e casi incompleti quando si applica un budget. Il semplice raggiungimento del finale una volta non prova l’assenza di softlock.

## Piano incrementale con possibilità di ritorno

Ogni fase futura deve poter lasciare attivo l’interprete precedente sul medesimo caso. Nessuna conversione distruttiva dei dati. Complessità relativa alla base osservata, senza stime di calendario.

| Fase | Intervento e complessità | Rischio | Prova di uscita prima di avanzare |
|---|---|---|---|
| 0 · Riferimento | Semplice per inventario, media per ripristino delle prove storiche. Fissare sorgente, build, indice audio e aspettative correnti approvate | Confondere una differenza di pacchetto con una regressione | Allineare il test sul titolo del verbale con decisione dell’autore, distinguere RESUME e FINAL, verificare offline, tre percorsi desktop e tracce. Conservare un riferimento mobile |
| 1 · Lettura dati | Media. Adattatore in sola lettura per i cinque insiemi di reperti e le quattro raccolte di eventi. ID stabili, schema e diagnostica | Cambiare ordinamento del taccuino o perdere rettifiche | Stessi 52 ID e ordine, 32 eventi, cinque domande, testi di fonte e collegamenti. Segnalare riferimenti mancanti senza cambiare la partita |
| 2 · Stato | Strutturale. Separare azioni, osservazioni e chiusura. Far girare in parallelo i due valutatori senza duplicare effetti | Scambiare conoscenza per animazione già conclusa | Confrontare history normalizzata, stati intermedi, errori, lettura, replay ed esiti nei 2.685 insiemi di base e in percorsi facoltativi. Verificare import su copie dei salvataggi |
| 3 · Confronti e orientamento | Strutturale. Registri di domande e fonti, priorità di piste, aggiornamenti e silenzi. Prima riprodurre le regole correnti, solo dopo provare OR | Anticipazioni, domande vuote, testi legati alla risposta di un altro percorso | Confronto delle 55 varianti campionate, sintesi e originali, feedback per ogni errore, ordine inverso e salti. Verificare testi con autore |
| 4 · Mondo e input | Media per azioni astratte, strutturale per accessi e mappa. Adattare doors, portals e finalDoors. Conservare world e costruttori esistenti dietro registro | Porte a senso unico involontarie, collisioni, maschera e touch non coerenti | Prove di arrivo e ritorno per ogni arco, visita anticipata, camera e occlusione. Itinerario senza tastiera su dispositivi reali |
| 5 · Regia e persistenza | Strutturale. Parametrizzare interludi, scene, lettera, uscita e ripresa. Media per associazioni audio nominali e checkpoint F2 | Doppia rivelazione, perdita del passo, interruzione musicale o migrazione errata | Interrompere e riprendere ogni modalità. Verificare salto, rilettura, fine naturale, silenzio, crediti e separazione degli slot. Confronto audiovisivo dell’autore |
| 6 · Secondo pacchetto | Media se i confini tengono. Selezione a build, risorse separate, storia minima descritta sotto | Rami invisibili ancora dipendenti dal Montana | Giocare entrambi i percorsi del porto con medesimo nucleo e senza import del primo caso. Rieseguire Bitter Creek dopo ogni correzione condivisa |
| 7 · Strumenti | Media per lettore diagnostico, strutturale per editor completo | Il formato diventa più difficile da usare della scrittura diretta | Seminare errori noti e controllare i controesempi. Fare progettare una piccola revisione all’autore senza toccare codice |

**Cosa lasciare dov’è all’inizio.** Rendering, animazione di Jack, geometrie elementari, generatore dei glifi, effetti e riproduttore possono restare operativi. I punti di debito più onerosi sono i rami duplicati in story e main, i controlli spaziali separati dai requisiti, la dipendenza dagli indici di scena, i testi delle sintesi copiati a mano, gli slot globali e la replica di regole nei test. Spostare file in cartelle diverse non risolve queste dipendenze.

## Caso minimo sperimentale · L’ultimo turno

Prova tecnica, senza impegno sul canone. In una cittadina portuale un telegrafista scompare durante il turno. Si crede che sia fuggito in nave. È entrato al molo per trasmettere una rettifica dalla cabina a terra. La domanda è se una traccia di passaggio dimostri la partenza.

- **Pensione.** Un tesserino identifica l’uomo e una cartolina facoltativa racconta cosa avrebbe fatto al ritorno. Il numero sul tesserino è sempre consultabile.
- **Molo.** Lista nominativa autenticata del varco oppure tagliando personale convalidato insieme al registro del solo accesso. I due percorsi provano il passaggio. Una nota di servizio distingue il varco d’ingresso dal controllo sulla passerella. Il confronto chiede fin dove si possa seguire l’uomo. Il giocatore deve poter scegliere l’accesso al molo senza affermare l’imbarco.
- **Cabina.** La conferma rende sensato cercare il registro delle trasmissioni. La cabina è visitabile prima, il registro è consultabile quando si conosce il turno indicato su entrambe le alternative. Un messaggio firmato, datato dopo la partenza e attestato dal secondo operatore colloca l’uomo a terra. Jack trasmette la rettifica. Regia breve, rumore del porto, brano locale, finale in cabina senza automobile.

Prove negative indispensabili per il prototipo futuro includono tagliando da solo insufficiente, nessuna citazione della lista in sua assenza, nessun blocco se si ottengono entrambe le prove, finale identico senza cartolina, ripresa in cabina senza seconda trasmissione, nessun ID del Montana nel nucleo e nessuna sovrascrittura dello slot precedente. Se serve un nuovo prefabbricato per il molo è un costo artistico atteso. Se serve un ramo «se il caso è il porto» per aprire il confronto, il confine investigativo è fallito.

## Decisioni prima di investire

1. **Priorità immediata** · identificare l’artefatto da distribuire e distinguere regressione reale, modifica autoriale e prova storica incompatibile. Ottenere una base di test affidabile prima di estrarre logica.
2. **Autore** · decidere se conservare tutti i vincoli di regia durante la prima migrazione, il grado di certezza accettato al confronto finale, i limiti del secondo richiamo e il trattamento dei brani sovrapposti. Raccomandazione iniziale di piena parità per Bitter Creek, alternative solo nel porto.
3. **Playtest** · far spiegare spontaneamente il passaggio fra diner e centralino, il ritorno al distretto, la necessità di Ruth dopo i calchi e il valore della targa. Verificare sul telefono la reperibilità del confronto senza tastiera e la ripresa dopo una pausa lunga. Annotare quando la musica accompagna o copre la lettura.
4. **Criterio per l’editor** · approvare l’investimento solo quando entrambi i casi si esprimono con gli stessi contratti e l’autore ha provato a modificare una sequenza completa con i dati. Fino ad allora il lettore diagnostico fornisce il riscontro più utile.
