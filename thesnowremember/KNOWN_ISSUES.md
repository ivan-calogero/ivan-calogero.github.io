# The Snow Remembers · Questioni aperte

Riferimento `consolidamento-1`. I punti seguenti distinguono i limiti osservati dai rischi ancora da verificare. Nessuna proposta narrativa è applicata in questo documento.

## Tecnica e distribuzione

- La distribuzione pubblica non è stata modificata né collaudata sul dominio reale. Le copie precedenti degli HTML contenevano otto brani ordinari. Pubblicare la cartella completa della nuova build evita il riuso dell’indice precedente. Una cache del browser può conservare il vecchio HTML.
- `introspective-music/deprecata.mp3` è conservato nella sorgente. Nessuna chiave di score.json gli corrisponde. Il generatore avverte e lo esclude dalla distribuzione attiva. Le due associazioni valide rimangono indipendenti dalle nove tracce ordinarie.
- Vite avverte che il blocco JavaScript minimizzato supera 500 kB. Non è stato applicato uno spezzettamento che richiederebbe una diversa preparazione del file HTML autonomo.
- Il salvataggio dipende da localStorage, dal profilo e dall’origine. I due giochi aperti da sottocartelle dello stesso dominio possono condividere lo stesso slot. Nessun recupero garantito dopo pulizia dei dati, esaurimento quota, JSON corrotto o chiusura forzata prima dell’evento di sospensione. Usare un profilo isolato per le prove storiche.
- Riprendere dopo una ricarica ricrea l’audio della scena. Lo slot non conserva l’esatto secondo del brano né l’ordine casuale residuo. La continuità del brano sospeso dallo shuffle è verificata nella stessa sessione. La pausa di gioco lascia disponibili ascolto e regolazioni.
- Le prove storiche richiedono i tag locali fase-2, fase-3 e fase-4. Un archivio dei soli file non basta per eseguire quei confronti. Nessuna certificazione per ogni vecchio salvataggio possibile.
- Il controllo di distribuzione confronta cataloghi, copie audio e HTML ottenuto dalla build. Non può certificare che un vecchio bundle sia stato ricompilato dopo ogni modifica TypeScript. Prima di distribuire utilizzare sempre il comando di build completo.

## Esperienza utente

- Emulazione touch in Chromium con rendering software. Restano da verificare Safari iOS, Chrome Android su hardware reale, piccoli schermi con barre di sistema, aree protette, interruzioni audio del sistema e sospensioni prolungate. La rotazione verticale invita a usare l’orizzontale.
- La ripresa conserva il reperto o il confronto e l’eventuale feedback. Non conserva ogni posizione di scorrimento. Le dimensioni del testo e le ultime righe della lettera richiedono un controllo visivo su dispositivo.
- La dicitura NON LETTO, la sovrapposizione fra Deduzioni e Cronologia e la precisione del secondo richiamo appartengono alla valutazione successiva dell’interfaccia. Non sono state riviste.

## Indagine e decisioni autoriali

- Il foglio del garage attesta ora la firma al ritiro. Ritiro e identità al momento del colpo restano concetti diversi. La telefonata del garage corrobora la ricostruzione. Non è stata inserita una prova di guida ininterrotta. Per la fase 2 valutare se formulare la domanda in termini di ricostruzione più sostenuta dalle fonti o lasciare la certezza narrativa attuale.
- Restano da discutere il vincolo della colazione per la 207, la visibilità del retro del verbale, la motivazione dei ritorni al distretto e al custode e l’ordine delle prove sulla sepoltura. Anche la facilità relativa dei confronti sui vaglia e sul viaggio richiede osservazione umana.
- La regia mantiene la fine naturale delle tracce dedicate. Se due scene si succedono rapidamente, l’audio precedente può proseguire nella successiva. Una diversa politica per silenzi e sovrapposizioni richiede una decisione dell’autore.

## Limiti di fase

Il modello di 2.685 insiemi considera la progressione obbligatoria. Non copre tutte le combinazioni dei facoltativi, ogni possibile posizione o l’esperienza di chi ignora la soluzione. La revisione investigativa, i playtest esterni, l’estrazione del motore, il caso sperimentale e l’editor rimangono fasi distinte. La Narrative Design Bible approvata come 0.1 resta invariata.
