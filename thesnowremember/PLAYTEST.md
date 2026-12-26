> Documento della Fase 4. Per la versione attuale usa le [verifiche della Director’s Cut](DIRECTORS-CUT.md).

# Il perdono · verifica e prova d’autore

## Prima di iniziare

Apri The Snow Remembers.html con Chrome desktop e WebGL 2. Usa un profilo separato per una partita pulita se vuoi conservare lo slot attuale. Cronometra dal comando di inizio alla comparsa dei crediti. Annota a parte pause, riletture e tempo perso per orientarti. Per una prima lettura senza anticipazioni evita il filmato, il canone, le catture e la seconda parte di questa pagina.

- [ ] Lascia scorrere il prologo. Sono chiari il rapporto fra i due uomini e la prima destinazione?
- [ ] Usa prima gli indizi dell’ambiente. Segna il punto in cui il taccuino diventa indispensabile.
- [ ] Prima di ogni confronto scrivi la tua ipotesi e quale reperto potrebbe smentirla.
- [ ] Segna eventuali porte difficili da raggiungere, ostacoli invisibili, testo tagliato e rumori invadenti.
- [ ] Annota risoluzione, zoom del browser, GPU, versione del browser e durata reale.
- [ ] Lascia passare un minuto dopo i crediti. Scrivi quale gesto di Jack ricordi meglio.

## Dopo la prima partita · contiene anticipazioni

- [ ] Distingui la destinazione dei vaglia, il mancato viaggio e l’identificazione della donna. In quale momento hai intuito chi aveva sparato?
- [ ] Rileggi verbale 86 e foglio del garage. Sono comprensibili gli orari, la targa e le responsabilità del comando?
- [ ] Si capisce perché Jack ricordava l’intervento, perché Jim ha atteso e perché l’invito arriva tardi?
- [ ] Verifica a cuffie il passaggio dalla bufera al deposito, i silenzi fra le battute, il ritorno e il motore.
- [ ] Chiudi e riapri la pagina con la lettera aperta, poi durante l’avvicinamento della camera. Rileggila dal taccuino.
- [ ] Il tempo accanto a Jim basta? La cartella comunica il costo della scelta di Jack? Il tragitto fino all’auto si trova senza aiuti esterni?
- [ ] Controlla titolo, crediti, riepilogo, annullamento della nuova partita e riavvio confermato.
- [ ] Per ogni problema annota luogo, ultimo reperto, tasti, risultato atteso, comportamento osservato e riproducibilità.

## Evidenze tecniche

- Build TypeScript, Vite e HTML autonomo riuscita. Vite segnala un blocco JavaScript di circa 672 kB prima della compressione. Nessun caricamento da rete nel test offline di avvio e di esportazione JSON.
- `node story-test.mjs` ha attraversato 9.168 insiemi di progressione raggiungibili nel modello. Ogni stato terminale risulta completato. Il modello non testa gli ingombri fisici.
- `node tests.mjs` in Chrome headless, 1440 × 900. Dall’Invio iniziale, con prologo automatico, alla verifica dei crediti sono trascorsi **184,83 s reali** e **425,68 s simulati**. I comandi sono inviati alla pagina, con lettura delle coordinate per orientare WASD. Nessun salto di scena, ricaricamento o modifica dello slot durante questa traversata. Dopo i crediti il test verifica menu, taccuino, riavvio, F2 e avvio offline.
- Il test usa passi di 80 ms, conosce il percorso e apre rapidamente i testi. Il tempo reale comprende acquisizioni e carico concorrente della macchina. Entrambi i tempi sono misure di automazione. La durata di esplorazione umana resta da rilevare.
- La prova separata FINAL ha raggiunto i titoli riprendendo dal ricordo, dalla lettera aperta, dalla scena successiva, dall’obiettivo di ritorno e dalla partenza. `node final-check.mjs` prepara una posizione di prova nella build del tag fase-3, fa salvare la soglia al vecchio gioco e verifica l’accesso al deposito nella nuova build. Controlla anche le dodici modalità F2 e l’isolamento dello slot.
- Il filmato di 2 min 06 s è un montaggio muto con checkpoint a 16 fps, 1152 × 720. Il controllo finale aveva cercato “Personaggi” nel testo reso in maiuscolo. Verificati i fotogrammi dei titoli nell’MP4 e corretta la verifica ignorando le maiuscole.

## Limiti attuali

Un solo slot locale per origine. Le sequenze interrotte ricominciano dalla prima battuta. L’ingresso in auto è suggerito dallo stacco al nero e dal suono della portiera. I piccoli dettagli delle fotografie e delle etichette perdono definizione con caratteri grandi. La lettera può richiedere scorrimento su schermi bassi. La prova automatica non valuta il mix sonoro, la leggibilità su ogni monitor, le prestazioni su altre GPU o il ritmo emotivo. Nessuna verifica su altri browser o piattaforme.
