# Tredici minuti al buio · demo

Escape room di gruppo: la TV mostra treno e stazione in vista isometrica, ogni telefono fa da telecomando (fino a 8).

1. Apri `index.html` sul PC collegato alla TV (dal sito: `/treno2/`).
2. Ognuno inquadra il QR, scrive il nome ed entra nella squadra.
3. **Inizia**: parte l'introduzione scritta a macchina (si salta con Spazio, Invio o Esc), poi avete 45 minuti. Muovetevi col joystick, esaminate, inserite i codici dal telefono.
4. Alla fine (o con **Passa all'accusa**) votate colpevole e prova.

I sospettati sono al posto di polizia di valle. In scena ci sono solo i giocatori. Le testimonianze sono sparse tra treno e stazione (biglietti, diari, lettere). La vista è pensata per uno schermo molto grande. Vagone postale, deposito merci e altri punti della mappa nascondono indizi facoltativi (alcuni depistano); in fondo a `data.js` sono raggruppati, così è facile toglierne.

## Come giocare in salotto

Mettete la TV a schermo intero. Il notturno è in alto, con le etichette color avorio. Sotto la banchina ci sono gli edifici di Passo Corvo, con le etichette azzurre. La visuale resta fissa. Il vagone postale ha un ingresso indipendente dalla banchina.

Cercate il vostro numero e il cerchio del vostro colore. Avvicinatevi ai triangoli per leggere gli indizi e ai rombi per esaminare le serrature. Il testo appare sul telefono di chi preme **Esamina**. Dopo 30 secondi la scheda si chiude. Gli **Appunti privati** conservano una sintesi delle prove. Per rileggere il testo completo tornate sul posto. Confrontate a voce orari e testimonianze.

Chiavi e maniglie valgono per tutto il gruppo. Per gli oggetti pesanti avvicinatevi insieme e premete **Esamina** entro cinque secondi. Chi completa l’azione legge per primo. Gli altri possono riesaminare l’oggetto. Per le due leve servono giocatori diversi entro cinque secondi. In solitaria basta una persona e il tempo fra le leve sale a un minuto.

Al voto scegliete separatamente un sospettato e la prova che smentisce il suo alibi. Contano i voti dei presenti. Serve un vincitore per ciascuna domanda, un pareggio lascia il caso aperto.

## Avvio e verifiche

Per provarlo in locale: `python3 -m http.server` nella radice del repository, poi apri `/treno2/` sull'indirizzo di rete del PC (non `localhost`, altrimenti il QR non funziona dai telefoni).

Con la sola cartella `treno` la partita funziona senza colonna sonora. Sul sito completo la TV suona in ordine casuale i brani di `../thesnowremember/music/` (non sono duplicati): l'elenco è quello di `The Snow Remembers.html`, quindi dopo averne aggiunti basta **Aggiorna musica**. Se il browser blocca l'avvio automatico, la musica parte al primo clic o tasto; in basso si può spegnere.

I telefoni si collegano alla TV con PeerJS (WebRTC) tramite il suo server pubblico: serve internet. Alcune reti (ospiti, aziendali) possono bloccare il collegamento. Se ricarichi la pagina della TV la partita riparte da zero.

Storia, mappa ed enigmi sono in `data.js` (attenzione: contiene le soluzioni), le regole in `game.js`, la scena 3D in `scene.js`, filtrata dallo shader ASCII di The Snow Remembers (`ascii.js`). Librerie in `lib/`: [PeerJS](lib/LICENSE-peerjs.txt), [Three.js](lib/LICENSE-three.txt) 0.188 e qrcode-generator (MIT, intestazione nel file).


Il telefono importa la configurazione PeerJS da `network.js`. Per pubblicare, includete anche questo file. Il codice del caso rimane consultabile nel repository pubblico.

Con Node.js recente, dalla cartella `treno`, eseguite `node verifica.mjs` per controllare i percorsi a 1, 2, 3 e 8 partecipanti. Il test contiene le combinazioni delle serrature. Non misura la difficoltà degli enigmi.
