# Tredici minuti al buio · demo

Gioco di gruppo: la TV mostra il treno, ogni telefono fa da telecomando (fino a 8).

1. Apri `index.html` sul PC collegato alla TV (dal sito: `/treno/`).
2. Ognuno inquadra il QR, scrive il nome e sale.
3. **Inizia**, esplorate, poi **Passa all'accusa**.

Per provarlo in locale: `python3 -m http.server` nella cartella `treno/`, poi apri l'indirizzo di rete del PC (non `localhost`, altrimenti il QR non funziona dai telefoni).

I telefoni si collegano alla TV con PeerJS (WebRTC) tramite il suo server pubblico: serve internet. Alcune reti (ospiti, aziendali) possono bloccare il collegamento. Se ricarichi la pagina della TV la partita riparte da zero.

La storia è in `data.js`. Librerie in `lib/`: [PeerJS](lib/LICENSE-peerjs.txt) e qrcode-generator (MIT, intestazione nel file).
