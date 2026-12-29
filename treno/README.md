# Tredici minuti al buio · demo

Escape room di gruppo: la TV mostra treno e stazione in vista isometrica, ogni telefono fa da telecomando (fino a 8).

1. Apri `index.html` sul PC collegato alla TV (dal sito: `/treno/`).
2. Ognuno inquadra il QR, scrive il nome e sale.
3. **Inizia**: parte l'introduzione scritta a macchina (si salta con Spazio, Invio o Esc), poi avete 45 minuti. Muovetevi col joystick, esaminate, inserite i codici dal telefono.
4. Alla fine (o con **Passa all'accusa**) votate colpevole e prova.

In scena ci sono solo i giocatori: le testimonianze sono sparse tra treno e stazione (biglietti, diari, lettere). La vista è pensata per uno schermo molto grande. Vagone postale, deposito merci e altri punti della mappa nascondono indizi facoltativi (alcuni depistano); in fondo a `data.js` sono raggruppati, così è facile toglierne.

Le chiavi trovate valgono per tutto il gruppo. Alcune cose richiedono più persone insieme (da soli si riesce comunque a finire, per provare).

Per provarlo in locale: `python3 -m http.server` nella radice del repository, poi apri `/treno/` sull'indirizzo di rete del PC (non `localhost`, altrimenti il QR non funziona dai telefoni).

La TV suona in ordine casuale i brani di `../thesnowremember/music/` (non sono duplicati): l'elenco è quello di `The Snow Remembers.html`, quindi dopo averne aggiunti basta **Aggiorna musica**. Se il browser blocca l'avvio automatico, la musica parte al primo clic o tasto; in basso si può spegnere.

I telefoni si collegano alla TV con PeerJS (WebRTC) tramite il suo server pubblico: serve internet. Alcune reti (ospiti, aziendali) possono bloccare il collegamento. Se ricarichi la pagina della TV la partita riparte da zero.

Storia, mappa ed enigmi sono in `data.js` (attenzione: contiene le soluzioni), le regole in `game.js`, la scena 3D in `scene.js`, filtrata dallo shader ASCII di The Snow Remembers (`ascii.js`). Librerie in `lib/`: [PeerJS](lib/LICENSE-peerjs.txt), [Three.js](lib/LICENSE-three.txt) 0.188 e qrcode-generator (MIT, intestazione nel file).
