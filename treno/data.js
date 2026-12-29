// Storia, mappa ed enigmi. Coordinate in metri: x verso destra, z verso la camera.

export const MINUTES = 45;
export const MAX_PLAYERS = 8;
export const MAX_PINS = 6;
export const CLUE_SECONDS = 30;
export const REACH = 1.6;
export const SPEED = 4.5;
// Rotazione della camera: serve sia alla grafica sia al joystick.
export const AZIMUTH = 0.3;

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
  { box: [-17, 17, -3.4, 1.4] }, // banchina
  { box: [-15.6, -6.4, 2.6, 7.6] }, // sala d'attesa
  { box: [-4.6, 4.6, 2.6, 7.6] }, // biglietteria
  { box: [6.4, 15.6, 2.6, 7.6] }, // cabina segnali
  { box: [-11.9, -10.1, 1.2, 2.8] },
  { box: [-0.9, 0.9, 1.2, 2.8], door: "biglietteria" },
  { box: [10.1, 11.9, 1.2, 2.8], door: "cabina" },
];

export const PLACES = [
  { name: "VAGONE LETTI", x: -11, z: -9 },
  { name: "RISTORANTE", x: 0, z: -9 },
  { name: "BAGAGLIAIO", x: 11, z: -9 },
  { name: "SALA D'ATTESA", x: -11, z: 8 },
  { name: "BIGLIETTERIA", x: 0, z: 8 },
  { name: "CABINA SEGNALI", x: 11, z: 8 },
];

/*
 * Ogni oggetto ha: text (letto sul telefono) e note (riassunto per la bacheca).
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
    text: "Era chiusa da fuori con una chiave quadrata di servizio. Chi l'ha chiusa ne aveva una.",
    note: "Scompartimento chiuso da fuori con una chiave di servizio.",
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
    id: "aldo",
    x: 2.8,
    z: -8,
    title: "Aldo, il cameriere",
    text: "«Alle 23:20 gli ho portato il tè: era vivo. Sì, gli dovevo dei soldi... ma io chiavi di servizio non ne ho.»",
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
    hint: "Lucchetto a 4 cifre. Il capotreno ha scritto col gesso: «L'ora VERA in cui il senatore è morto».",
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
    text: "Sotto il baule c'è il segnapunti: «Scopa, F. contro B.» Una mano segnata alle 23:25, una alle 23:35, una alle 23:50.",
    note: "Segnapunti: F. e B. giocavano a carte dalle 23:25 alle 23:50.",
  },
  {
    id: "valigia",
    x: 13.6,
    z: -8.1,
    title: "La valigia del senatore",
    hint: "Serratura a 3 cifre. Sul cuoio è inciso: «Primo, secondo, dolce».",
    lock: { code: "418" },
    gives: "Chiave della biglietteria",
    text: "Una chiave con l'etichetta «Biglietteria» e una lettera: «Domani denuncio i biglietti falsi stampati a Passo Corvo».",
    note: "Il senatore stava per denunciare i biglietti falsi di Passo Corvo.",
  },
  // Banchina
  {
    id: "macchinista",
    x: -15.8,
    z: -1.6,
    title: "Il macchinista",
    text: "Intirizzito: «Il controllore in locomotiva? Stanotte non si è visto nessuno.»",
    note: "Macchinista: in locomotiva non è salito nessuno.",
  },
  {
    id: "neve",
    x: 15.4,
    z: -2.6,
    title: "Un luccichio nella neve",
    hidden: true,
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
    hint: "Manca la maniglia. Una targa: «Le due leve aprono la cabina, ma solo se tirate insieme».",
    lock: { need: "Maniglia della leva", pair: "cabina" },
  },
  {
    id: "leva-est",
    x: 14.2,
    z: 0.7,
    title: "La leva est",
    hint: "Manca la maniglia. Una targa: «Le due leve aprono la cabina, ma solo se tirate insieme».",
    lock: { need: "Maniglia della leva", pair: "cabina" },
  },
  // Sala d'attesa
  {
    id: "tabellone",
    x: -13.4,
    z: 7.2,
    title: "Il tabellone delle partenze",
    text: "22:50 Valdoro, treno 1713 · 23:37 Lago Scuro, treno 5062 · 23:47 Borgo, treno 8240 · 00:15 Pianura, treno 3306",
    note: "Partenze: 22:50→1713, 23:37→5062, 23:47→8240, 00:15→3306.",
  },
  {
    id: "bruno",
    x: -8,
    z: 3.8,
    title: "Bruno, il controllore",
    text: "Nervoso: «Alle undici e mezza? Ero... in locomotiva. Sì, tutto il tempo in locomotiva.»",
    note: "Bruno dice che era in locomotiva.",
  },
  {
    id: "ferri",
    x: -7.6,
    z: 6.8,
    title: "L'avvocata Ferri",
    text: "«Ho passato la serata al ristorante. Con chi? Preferisco non metterlo nei guai.»",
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
    hint: "Chiuso a chiave. La neve là fuori nasconde tutto quello che cade.",
    lock: { need: "Chiavetta dell'armadietto" },
    text: "Stivali ancora bagnati e un verbale firmato dal capostazione Neri: «Dalle 23:25 alle 23:45 ero in cabina a telegrafare l'allarme neve».",
    note: "Neri: in cabina a telegrafare dalle 23:25 alle 23:45.",
  },
  // Biglietteria
  {
    id: "registro",
    x: -3.4,
    z: 4,
    title: "Il registro delle chiavi",
    text: "«Chiavi quadrate di servizio: DUE. Una al controllore Bruno, una al capostazione Neri.»",
    note: "Chiavi di servizio: solo Bruno e Neri.",
  },
  {
    id: "cassaforte",
    x: 3.4,
    z: 6.8,
    title: "La cassaforte",
    hint: "4 cifre. Un cartellino: «Il numero del treno che partiva mentre lui moriva».",
    lock: { code: "5062" },
    gives: "Maniglia della leva",
    text: "Rotoli di biglietti falsi con la sigla «N.» sul registro di cassa. In fondo, la maniglia di una leva.",
    note: "Biglietti falsi in cassaforte, siglati «N.».",
  },
  // Cabina segnali
  {
    id: "telegrafo",
    x: 13,
    z: 6.2,
    title: "Il nastro del telegrafo",
    text: "Ultimo messaggio spedito: ore 23:12. Poi il nastro è bianco fino al mattino.",
    note: "Telegrafo: nessun messaggio dopo le 23:12.",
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
    text: "«La sua valigia. Un uomo così si annota tutto, perfino la cena.»",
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
    done: "cabina",
    text: "«Due leve ai capi della banchina. Da solo non ce la posso fare.»",
  },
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
  "Il senatore muore alle 23:37. Solo Bruno e Neri potevano chiuderlo dentro. Bruno mentiva perché giocava a carte con Ferri. Neri diceva di telegrafare, ma il nastro tace dalle 23:12: stava uccidendo l'uomo che voleva denunciare i suoi biglietti falsi.";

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

export const PEER_PREFIX = "tredici-minuti-";
// Permette di puntare a un altro server PeerJS (es. per le prove locali).
export const peerOptions = () => window.PEER_OPTS ?? {};
