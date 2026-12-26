# Director’s Cut · note di verifica 5A

La base approvata è il commit locale 335ba01, tag `fase-4`. La build è [The Snow Remembers.html](The%20Snow%20Remembers.html). Per la prova di lettura conviene partire dal prologo. Il seguito di questa pagina contiene anticipazioni.

## Indagine

Il [grafo](Indagine.svg) usa i richiami A e B alle due sezioni aggiunte in fondo. Il [canone](CANONE.md) separa il mandato 38 del 1932 dal mandato 91 del 1937.

| Pista | Reperti necessari | Riscontro richiesto |
| --- | --- | --- |
| A · Blackwell | Scarico, sigilli, fattura, conto riservato, seconda impronta e carta assorbente | Il verbale del distretto e i vaglia rendono significativi i due ritorni. Stabilire quale spesa sia falsa prima di attribuire i pagamenti di Jim. |
| B · Ragioneria | Obiezione, richiamo e quaderno a quadretti | Dopo il registro delle copie, distinguere presa in consegna e autorizzazione di spesa prima delle verifiche ferroviarie. |

I cinque nuovi reperti facoltativi sono la scheda del ponte, la minuta, le tazze, la paga e lo spago. La pista dello 047 resta ambigua fino alla verifica dei tre venerdì. Aggiunti 14 reperti, per 52 complessivi. I due nuovi confronti usano il taccuino esistente. Una risposta errata lascia la scelta aperta e conserva i documenti. Le deduzioni corrette riaprono la cronologia.

I suggerimenti si regolano da Esc a 60, 105 o 180 secondi, oppure si possono spegnere. Si fermano nei pannelli e nelle sequenze. Il contatore riparte a ogni nuova scoperta. Le intuizioni per i confronti sono distinte dai richiami per inattività e registrate fra le battute già mostrate. Lo slot versione 5 conserva la stessa chiave locale. Una rivelazione già raggiunta nelle versioni precedenti rimane acquisita. Se la verifica ferroviaria era già in corso, è possibile completarla senza ripartire dagli archivi.

## Verifiche tecniche

- `npm run build` esegue TypeScript, Vite e la generazione autonoma. `npm test` controlla il grafo e percorre il gioco in Chrome. Vite segnala ancora la dimensione del blocco JavaScript oltre 500 kB.
- Il modello visita 6.399 stati della progressione obbligatoria senza trovare vicoli ciechi. Esclude le combinazioni dei dodici reperti facoltativi. Il conteggio della Fase 4 includeva le varianti facoltative ed è quindi calcolato diversamente.
- [Percorso principale](tests.mjs) con prologo e controlli ordinari, senza F2 o caricamenti fino ai titoli. La variante ALT cambia l’ordine di scarico, fattura e buste, anticipa la guardiola e inverte i registri ferroviari. Dopo i crediti vengono provati taccuino, riavvio, impostazioni e avvio offline.
- `node director-test.mjs` controlla i centri di 1.387 istanze che partono dal suolo e raggiungono almeno 51 cm, nove punti per ciascuno dei 220 ostacoli e 9.625 punti sulle sette automobili. Verifica anche aiuti, Roosevelt, recupero di posizioni occupate, slot di prova v4 durante il ritorno e uniform della maschera disattivata in cinque punti della partenza. Confronta il JSON finale con quello del tag approvato.
- `node final-check.mjs` verifica il passaggio dalla soglia nella build v3 e i dodici checkpoint del finale. RESUME prova il caricamento dalla build v2 al trasferimento. Per le varianti imposta una sola variabile d’ambiente in una nuova sessione PowerShell, ad esempio `$env:ALT="1"`, poi `node tests.mjs`.
- Nel parcheggio le auto avevano già ostacoli fisici. Il taglio rettangolare poteva far sembrare Jack sopra la carrozzeria. Gli ingombri ora includono le estremità delle ruote e i paraurti. Gli spostamenti sono suddivisi in passi di massimo 12 cm. La maschera ellittica calcola la profondità di ogni frammento davanti a Jack e sfuma per distanza e altezza con retinatura prima della conversione ASCII. Le facciate restano presenti. Nei vecchi slot un controllo cerca il punto libero più vicino entro 2,28 metri se la posizione salvata è diventata solida.
- Corrette le collisioni di colonne, lampada, parete del corridoio, porte, sostegni e segnaletica. I binari passano davanti al deposito anche nel monologo. Restano collisioni rettangolari sul piano. Il campionamento non verifica ogni bordo di ogni mesh e l’occlusione può mostrare retinatura con glifi molto grandi.

## Musica locale facoltativa

La configurazione originale a due capitoli è stata sostituita dallo shuffle con tracce per scena. Vedi [Musica locale](README.md) e [nomi degli spezzoni](introspective-music/LEGGIMI.txt).



## Durata osservata

L’ultima traversata automatica ha richiesto 20,72 secondi reali dal comando di inizio alla verifica dei crediti. Il contatore dei fotogrammi pilotati a 80 ms registra 489,6 secondi, circa 8 minuti e 10 secondi. Il test esegue molti fotogrammi in blocco, conosce le coordinate e chiude le schede appena verificate. Questi tempi misurano il test. La durata della prima partita e il raggiungimento dell’obiettivo di 35–50 minuti restano da misurare sul campo.

## Prossimo playtest umano

- [ ] Cronometrare dall’inizio ai crediti, separando le pause. Segnare il tempo al primo confronto, alla stazione e al deposito.
- [ ] Lasciare aperta una pista del diner e verificare se i due richiami fanno scoprire il taccuino senza interrompere la lettura.
- [ ] Percorrere entrambi i lati dell’auto al parcheggio e il passaggio lungo il Roosevelt. Ripetere a due livelli di zoom.
- [ ] Visitare Blackwell prima del distretto. Annotare quando cambia la propria interpretazione dello 047 e quali ritorni risultano naturali.
- [ ] Spiegare con parole proprie la firma di Margaret prima di entrare alla stazione. Controllare che la sua sorte resti incerta.
- [ ] Verificare che i silenzi e il ritorno finale conservino il ritmo del primo playtest.
