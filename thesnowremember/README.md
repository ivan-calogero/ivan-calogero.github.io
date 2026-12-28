# The Snow Remembers

Gioco investigativo noir in Three.js con resa ASCII. Si apre da `The Snow Remembers.html`, che legge la musica dalle cartelle `music/` e `introspective-music/`.

## Sviluppo

- `npm ci` installa le dipendenze.
- `npm run dev` avvia il server locale.
- `npm run build` ricompila e rigenera `The Snow Remembers.html`.
- `npm test` controlla che la trama non abbia vicoli ciechi.
- `npm run music` (o `Aggiorna musica.cmd`) aggiorna l'elenco dei brani. Vedi [nomi delle scene](introspective-music/LEGGIMI.txt).

## Dove modificare

- Indizi: `src/clues.json`, `chapter.json`, `blackwell.json`, `north.json`, `finale.json`.
- Deduzioni, piste e taccuino: `src/story.ts`, `events.json`, `intentions.json`.
- Comandi touch: `src/touch.ts`, `src/touch.css`.
- Riferimenti narrativi: [canone](CANONE.md) e [bibbia narrativa](NARRATIVE_DESIGN_BIBLE.md).

Screenshot, report, test browser e altro materiale di lavorazione sono esclusi tramite `.gitignore`. I file elencati in `_config.yml` restano nel repository ma non vengono pubblicati sul sito.
