// Storia, mappa ed enigmi. Coordinate in metri: x verso destra, z verso la camera.

export const MINUTES = 45;
export const MAX_PLAYERS = 8;
export const CLUE_SECONDS = 30;
export const REACH = 1.6;
export const SPEED = 4.5;
// Rotazione della camera: serve sia alla grafica sia al joystick.
export const AZIMUTH = 0.105;

// Scritta a macchina sulla TV prima di giocare. Niente orari: sono enigmi.
export const INTRO = `La neve cadeva come una cattiva notizia. Piano, e senza nessuna intenzione di andarsene.

A Passo Corvo il notturno si è fermato. Quattro carrozze da un lato della banchina, la stazione dall’altro. Poi si sono spente le luci. Tredici minuti di buio.

Quando è tornata la corrente, il senatore Vittorio era morto. Qualcuno aveva chiuso a chiave lo scompartimento dall’esterno.

Le slitte hanno portato i passeggeri a valle. Al posto di polizia aspettano in quattro. Aldo, il cameriere coi debiti. L’avvocata Ferri, una vecchia fiamma. Bruno, il controllore che suda anche sotto zero. E Neri, il capostazione.

Voi siete la squadra rimasta al passo. I primi agenti hanno lasciato copie delle deposizioni nei luoghi da verificare.

Fra quarantacinque minuti lo spazzaneve aprirà la linea. Prima che spostino il treno, il commissario vuole un nome e la prova che smentisce l’alibi.

Dividetevi. Quello che leggete sul telefono lo sapete solo voi. Parlatevi.`;

// Zone calpestabili [x1, x2, z1, z2]. Devono sovrapporsi per poter passare.
// Quelle con "door" restano chiuse finché l'enigma corrispondente non è risolto.
export const AREAS = [
  { box: [-15.6, -6.4, -8.6, -4.4] }, // vagone letti
  { box: [-4.6, 4.6, -8.6, -4.4] }, // ristorante
  { box: [6.4, 15.6, -8.6, -4.4] }, // bagagliaio
  { box: [-6.6, -4.4, -7.4, -5.8] }, // passaggio letti-ristorante
  { box: [4.4, 6.6, -7.4, -5.8], door: "bagagliaio" },
  { box: [-11.9, -10.1, -4.6, -3.2] }, // discesa dal vagone letti
  { box: [-0.9, 0.9, -4.6, -3.2] }, // discesa dal ristorante
  { box: [-17, 27, -3.4, 1.4] }, // banchina
  { box: [17.4, 26.6, -8.6, -4.4] }, // vagone postale
  { box: [21.1, 22.9, -4.6, -3.2] },
  { box: [17.4, 26.6, 2.6, 7.6] }, // deposito merci
  { box: [21.1, 22.9, 1.2, 2.8] },
  { box: [-15.6, -6.4, 2.6, 7.6] }, // sala d'attesa
  { box: [-4.6, 4.6, 2.6, 7.6] }, // biglietteria
  { box: [7.4, 14.6, 4.6, 9.6] }, // cabina segnali
  { box: [-11.9, -10.1, 1.2, 2.8] },
  { box: [-0.9, 0.9, 1.2, 2.8], door: "biglietteria" },
  { box: [10.1, 11.9, 1.2, 4.8], door: "cabina" },
];

export const PLACES = [
  { name: "VAGONE LETTI", x: -11, z: -9 },
  { name: "RISTORANTE", x: 0, z: -9 },
  { name: "BAGAGLIAIO", x: 11, z: -9 },
  { name: "SALA D'ATTESA", x: -11, z: 8 },
  { name: "BIGLIETTERIA", x: 0, z: 8 },
  { name: "CABINA SEGNALI", x: 11, z: 10 },
  { name: "VAGONE POSTALE", x: 22, z: -9 },
  { name: "DEPOSITO MERCI", x: 22, z: 8 },
];

/*
 * Ogni oggetto ha: text (letto sul telefono) e note (appunto privato).
 * lock: { code } codice numerico, { need } chiave, { pair } due leve insieme.
 * opens: porta che si apre; gives: chiave che finisce nel mazzo comune.
 * hint: cosa si legge finché è chiuso. hidden: nessun segnalino sulla TV.
 */
export const SPOTS = [
  // Vagone letti
  {
    id: "scompartimento",
    x: -13.6,
    z: -8.3,
    title: "La porta del senatore",
    text: "Verbale di apertura: porta chiusa da fuori, finestrino sigillato. La serratura imprime sul piombo il numero dell’ultima chiave usata. Sotto la lente si legge 04.",
    note: "Porta chiusa da fuori con la chiave 04.",
  },
  {
    id: "orologio",
    x: -10.6,
    z: -8.3,
    title: "L'orologio del senatore",
    text: "Vetro in frantumi, lancette ferme alle 23:47. Si è rotto mentre lottava: è il momento della morte... almeno secondo lui.",
    note: "Orologio rotto nella lotta: segna 23:47.",
  },
  {
    id: "cappotto",
    x: -7.6,
    z: -8.3,
    title: "Il cappotto appeso",
    text: "In tasca un biglietto della moglie: «Vittorio, il tuo orologio va sempre dieci minuti avanti. Fallo sistemare!»",
    note: "L'orologio del senatore andava avanti di 10 minuti.",
  },
  // Ristorante
  {
    id: "menu",
    x: -3.6,
    z: -8.3,
    title: "Il menù sulla lavagna",
    text: "1 Trota al burro · 2 Arrosto · 3 Tagliatelle · 4 Brodo · 5 Formaggi · 8 Strudel",
    note: "Menù: 1 trota, 2 arrosto, 3 tagliatelle, 4 brodo, 5 formaggi, 8 strudel.",
  },
  {
    id: "comanda",
    x: -0.4,
    z: -8.3,
    title: "Il blocchetto delle comande",
    text: "«Senatore: per cominciare il brodo, poi la trota, e per finire lo strudel.»",
    note: "Cena del senatore: brodo, trota, strudel.",
  },
  {
    id: "vassoio",
    x: 2.8,
    z: -8,
    title: "Il vassoio del tè di Aldo",
    text: "Sotto la teiera, la deposizione del cameriere: «Alle 23:20 gli ho portato il tè: era vivo. Sì, gli dovevo dei soldi... ma io chiavi di servizio non ne ho. Aldo»",
    note: "Aldo: tè alle 23:20, debiti col senatore, nessuna chiave.",
  },
  {
    id: "carte",
    x: -2.2,
    z: -5.2,
    title: "Il tavolo abbandonato",
    text: "Due bicchieri, uno sporco di rossetto, e un mazzo di carte sparso in fretta. Il segnapunti è sparito.",
    note: "Al ristorante qualcuno ha giocato a carte in due.",
  },
  {
    id: "lucchetto",
    x: 4.3,
    z: -6.6,
    title: "La porta del bagagliaio",
    hint: "Lucchetto a 4 cifre. Sigillo della polizia. «Codice provvisorio: ora reale della morte, ore e minuti. Controllate il suo orologio».",
    lock: { code: "2337" },
    opens: "bagagliaio",
    text: "Il lucchetto scatta: il bagagliaio è aperto.",
  },
  // Bagagliaio
  {
    id: "baule",
    x: 8.6,
    z: -5.4,
    title: "Il baule pesante",
    together: 3,
    gives: "Maniglia ovest",
    text: "Nel baule di Bruno, un segnapunti: «Scopa, Ferri contro Bruno. 23:25 inizio. Dalle 23:30 alle 23:43 a lume di candela. 23:50 fine». Sotto, la maniglia della leva ovest.",
    note: "Segnapunti: F. e B. giocavano a carte dalle 23:25 alle 23:50.",
  },
  // Vagone postale, accessibile dal marciapiede fin dall’inizio.
  {
    id: "valigia",
    x: 22,
    z: -5.8,
    title: "La valigia spedita dal senatore",
    hint: "Serratura a 3 cifre. Sul cuoio è inciso: «Primo, secondo, dolce».",
    lock: { code: "418" },
    gives: "Chiave della biglietteria",
    text: "Una busta della commissione d’inchiesta con la chiave di riserva della biglietteria e una lettera: «Domani denuncio i biglietti falsi stampati a Passo Corvo».",
    note: "Il senatore stava per denunciare i biglietti falsi di Passo Corvo.",
  },
  // Banchina
  {
    id: "diario",
    x: -15.8,
    z: -1.6,
    title: "Il diario del macchinista",
    text: "Accanto alla lanterna, scritto con le dita intirizzite: «Il controllore in locomotiva? Stanotte non si è visto nessuno.»",
    note: "Macchinista: in locomotiva non è salito nessuno.",
  },
  {
    id: "neve",
    x: 17.4,
    z: -2.6,
    title: "Un luccichio nella neve",
    gives: "Chiavetta dell'armadietto",
    text: "Sotto la neve c'è una chiavetta con la targhetta «Sala d'attesa».",
  },
  {
    id: "portabiglietti",
    x: 0,
    z: 1,
    title: "La porta della biglietteria",
    hint: "Chiusa a chiave. Dietro il vetro si vede una cassaforte.",
    lock: { need: "Chiave della biglietteria" },
    opens: "biglietteria",
    text: "La chiave gira: la biglietteria è aperta.",
  },
  {
    id: "leva-ovest",
    x: -13.8,
    z: 0.7,
    title: "La leva ovest",
    hint: "Maniglia ovest ritirata dal controllore. Cercate nel bagagliaio. Tirate entrambe le leve entro 5 secondi (60 in solitaria).",
    lock: { need: "Maniglia ovest", pair: "cabina" },
  },
  {
    id: "leva-est",
    x: 14.2,
    z: 0.7,
    title: "La leva est",
    hint: "Maniglia est custodita nella cassaforte della biglietteria. Tirate entrambe le leve entro 5 secondi (60 in solitaria).",
    lock: { need: "Maniglia est", pair: "cabina" },
  },
  // Sala d'attesa
  {
    id: "tabellone",
    x: -13.4,
    z: 7.2,
    title: "Il tabellone delle partenze",
    text: "CORSE SOSPESE PER NEVE. Orario previsto: 22:50 Valdoro, treno 1713 · 23:37 Lago Scuro, treno 5062 · 23:47 Borgo, treno 8240 · 00:15 Pianura, treno 3306",
    note: "Partenze: 22:50→1713, 23:37→5062, 23:47→8240, 00:15→3306.",
  },
  {
    id: "deposizione",
    x: -8,
    z: 3.8,
    title: "La deposizione di Bruno",
    text: "Sotto il berretto da controllore, un foglio pieno di cancellature: «Alle undici e mezza? Ero... in locomotiva. Sì, tutto il tempo in locomotiva.»",
    note: "Bruno dice che era in locomotiva.",
  },
  {
    id: "lettera",
    x: -7.6,
    z: 6.8,
    title: "La lettera dell'avvocata Ferri",
    text: "Spunta da una borsa, con un'impronta di rossetto: «Ho passato la serata al ristorante. Con chi? Preferisco non metterlo nei guai.»",
    note: "Ferri: al ristorante con qualcuno che vuole proteggere.",
  },
  {
    id: "regolamento",
    x: -15,
    z: 4.4,
    title: "Il regolamento appeso",
    text: "«Il personale sorpreso a giocare a carte in servizio sarà licenziato in tronco.»",
    note: "Il personale che gioca a carte in servizio viene licenziato.",
  },
  {
    id: "armadietto",
    x: -10.6,
    z: 7.2,
    title: "L'armadietto di servizio",
    hint: "Chiuso a chiave. La chiave è caduta sulla banchina, vicino al postale.",
    lock: { need: "Chiavetta dell'armadietto" },
    text: "Verbale firmato da Neri: «Dalle 23:25 alle 23:45 ero in cabina. Ho ripetuto l’allarme neve ogni minuto per tutto il blackout. Il telegrafo va a batteria».",
    note: "Neri: allarme ogni minuto durante il blackout.",
  },
  // Biglietteria
  {
    id: "registro",
    x: -3.4,
    z: 4,
    title: "Il registro delle chiavi",
    text: "«Chiavi di servizio, fissate alla cintura con catena piombata. 03 Bruno, controllore. 04 Neri, capostazione». Alla perquisizione, entrambi i sigilli erano intatti.",
    note: "03 Bruno, 04 Neri. Sigilli delle catene intatti.",
  },
  {
    id: "cassaforte",
    x: 3.4,
    z: 6.8,
    title: "La cassaforte",
    hint: "4 cifre. Un cartellino: «Numero della corsa prevista all’ora esatta della morte».",
    lock: { code: "5062" },
    gives: "Maniglia est",
    text: "Rotoli di biglietti falsi con la sigla «N.» sul registro di cassa. In fondo, la maniglia della leva est.",
    note: "Biglietti falsi in cassaforte, siglati «N.».",
  },
  // Cabina segnali
  {
    id: "telegrafo",
    x: 13,
    z: 8.2,
    title: "Il nastro del telegrafo",
    text: "Registro automatico a batteria. 23:12 ultimo invio. Dalle 23:30 alle 23:43 manca la luce, ma i timbri di controllo proseguono ogni minuto. Nessun altro invio fino al sequestro, ore 00:05.",
    note: "Telegrafo: nessun messaggio dopo le 23:12.",
  },
  // Indizi facoltativi: nessuno serve per aprire serrature, alcuni depistano.
  {
    id: "bottone",
    x: -10.4,
    z: -5,
    title: "Un bottone nel corridoio",
    text: "Un bottone d'ottone con la ruota alata delle Ferrovie, strappato con un pezzo di stoffa scura.",
    note: "Vagone letti: un bottone di divisa ferroviaria, strappato.",
  },
  {
    id: "sonnifero",
    x: -13.4,
    z: -5.2,
    title: "Un flacone vuoto",
    text: "Sonnifero. L'etichetta è grattata via: impossibile dire di chi fosse, né quando è stato vuotato.",
    note: "Vagone letti: un flacone di sonnifero vuoto, senza nome.",
  },
  {
    id: "grembiule",
    x: -4.2,
    z: -6.4,
    title: "Il grembiule di Aldo",
    text: "Nella tasca un biglietto di sola andata per Borgo, comprato stamattina. Il treno delle 23:47.",
    note: "Aldo aveva un biglietto di sola andata per Borgo.",
  },
  {
    id: "guanto",
    x: 9.6,
    z: -2.4,
    title: "Un guanto nella neve",
    text: "Un guanto nero, da uomo, mezzo sepolto. Ne portano di uguali ferrovieri, camerieri e mezzo vagone.",
    note: "Banchina: un guanto nero da uomo.",
  },
  {
    id: "pendolo",
    x: 6,
    z: 0.6,
    title: "L'orologio della stazione",
    text: "Una targa: «Regolato ogni sera col segnale orario». Di questo orologio ci si può fidare; degli altri, chissà.",
    note: "L'orologio di stazione è regolato ogni sera: è preciso.",
  },
  // Vagone postale
  {
    id: "telegramma",
    x: 19.2,
    z: -8.1,
    title: "Un telegramma mai consegnato",
    text: "Spedito nel pomeriggio: «VITTORIO SO CHE LEI SARÀ SU QUEL TRENO STOP SCEGLI O LEI O ME STOP CLARA».",
    note: "Clara, la moglie, sapeva che «lei» sarebbe stata sul treno.",
  },
  {
    id: "fotografia",
    x: 24.4,
    z: -8.1,
    title: "Una vecchia fotografia",
    text: "Da un pacco sfondato, indirizzato al senatore: lui giovane, abbracciato all'avvocata Ferri. Sul retro: «Alla mia L., per sempre. V.»",
    note: "Il senatore e l'avvocata Ferri si sono amati.",
  },
  // Deposito merci
  {
    id: "orme",
    x: 19,
    z: 3.6,
    title: "Orme nella polvere",
    text: "Due paia di scarpe, uno grande e uno piccolo col tacco. Sono entrate e uscite, ma chissà in quale giorno.",
    note: "Deposito: orme di un uomo e di una donna.",
  },
  {
    id: "mozzicone",
    x: 24.6,
    z: 3.6,
    title: "Un mozzicone di sigaro",
    text: "Un sigaro da pochi soldi, freddo e rinsecchito. È lì da settimane.",
    note: "Deposito: un vecchio mozzicone di sigaro.",
  },
  {
    id: "braciere",
    x: 25,
    z: 6.4,
    title: "Lettere nel braciere",
    text: "Carta bruciata a metà: «...domani parlerò, e dopo non potremo più vederci. Non dirlo a nessuno, L. ...»",
    note: "Lettera bruciata: «domani parlerò, non potremo più vederci».",
  },
  {
    id: "carrello",
    x: 20.4,
    z: 6,
    title: "Il carrello sul binario morto",
    together: 2,
    text: "Spinto il carrello, sotto c'è una busta mai spedita: «Vittorio, tra noi è finita da vent'anni. Stasera ho altro per la testa: c'è chi mi aspetta. L.»",
    note: "Ferri al senatore: «è finita da vent'anni».",
  },
];

// Il pensiero del detective cambia man mano che il gruppo avanza.
export const THOUGHTS = [
  {
    done: "lucchetto",
    text: "«Il bagagliaio è sprangato. Se solo sapessi quando è morto davvero...»",
  },
  {
    done: "valigia",
    text: "«Ha spedito la valigia col vagone postale. Che cosa ha ordinato a cena?»",
  },
  {
    done: "portabiglietti",
    text: "«Una chiave nuova. I biglietti si vendono in un posto solo.»",
  },
  {
    done: "cassaforte",
    text: "«Una cassaforte. Un ferroviere ragiona per orari.»",
  },
  {
    done: "baule",
    text: "«Che cosa ha lasciato Bruno nel bagagliaio?»",
  },
  {
    done: "cabina",
    text: "«Due leve sulla banchina. Controllate le maniglie e datevi il via.»",
  },
  { done: "armadietto", text: "«Alla sala d’attesa manca ancora una deposizione.»" },
  { done: "telegrafo", text: "«Che cosa registra la cabina segnali?»" },
];
export const LAST_THOUGHT =
  "«Qualcuno ha mentito su dove si trovava. Ma non tutte le bugie sono un delitto.»";

export const SUSPECTS = [
  "Aldo, il cameriere",
  "L'avvocata Ferri",
  "Bruno, il controllore",
  "Neri, il capostazione",
];
export const CULPRIT = 3;
export const PROOFS = [
  "Il segnapunti di scopa",
  "L'orologio del senatore",
  "Il nastro del telegrafo",
  "I debiti di Aldo",
];
export const PROOF = 2;
export const SOLUTION =
  "23:37. L’orologio rotto nella lotta segnava dieci minuti in più. Sulla porta è rimasta l’impronta della chiave 04, ancora assicurata alla cintura di Neri. Diceva di aver trasmesso l’allarme per tutto il blackout. Il telegrafo a batteria funzionava anche al buio e non registrò alcun invio. Neri voleva impedire a Vittorio di denunciare i biglietti falsi. Bruno mentiva per nascondere la partita a carte con Ferri: gli sarebbe costata il posto.";

export const COLORS = [
  "#ff6b6b",
  "#ffd166",
  "#06d6a0",
  "#4cc9f0",
  "#c77dff",
  "#ff9f1c",
  "#f72585",
  "#b8f2e6",
];
