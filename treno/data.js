// Storia della demo. Le coordinate x vanno da 0 a 1600 lungo il treno.
export const WAGONS = [
  { name: "VAGONE LETTI", x: 20 },
  { name: "RISTORANTE", x: 545 },
  { name: "BAGAGLIAIO", x: 1070 },
];

export const SPOTS = [
  {
    id: "orologio",
    x: 110,
    art: " .-.\n( \\ )\n '-'",
    title: "L'orologio del senatore",
    text: "Vetro rotto, lancette ferme alle 23:47. Sotto il letto, un bottone d'ottone con lo stemma delle ferrovie.",
  },
  {
    id: "porta",
    x: 300,
    art: "[= o]\n[   ]\n[___]",
    title: "La porta dello scompartimento",
    text: "Chiusa a chiave da fuori. Serratura a chiave quadrata, di quelle di servizio. Il finestrino è gelato e intatto.",
  },
  {
    id: "comande",
    x: 650,
    art: " ____\n|≡≡≡ |\n|____|",
    title: "Il registro delle comande",
    text: "«Avv. Ferri, tavolo 2, dalle 23:30 alle 00:10. Ha giocato a carte col cuoco, senza mai alzarsi.»",
  },
  {
    id: "vassoio",
    x: 880,
    art: "  c|\n_____\n",
    title: "Il vassoio del cameriere",
    text: "Aldo, il cameriere: «Alle 23:20 gli ho portato il tè. Era vivo e aspettava qualcuno in divisa.»",
  },
  {
    id: "turni",
    x: 1180,
    art: " ____\n|-- -|\n|- --|",
    title: "Il foglio dei turni",
    text: "Controllore Bruno: «23:45, sono in locomotiva». Il macchinista ha scritto a margine: «Mai visto stanotte».",
  },
  {
    id: "valigia",
    x: 1420,
    art: "  __\n |__|\n[####]",
    title: "La lettera nella valigia",
    text: "«Domani a Helena denuncerò il giro di biglietti falsi. L'uomo che li oblitera viaggia su questo treno.»",
    together: 3,
  },
];

export const SUSPECTS = [
  "Aldo, il cameriere",
  "L'avvocata Ferri",
  "Bruno, il controllore",
];
export const CULPRIT = 2;
export const SOLUTION =
  "Il controllore ha mentito sulla locomotiva. Con la chiave di servizio ha richiuso la porta e ha perso un bottone sotto il letto.";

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

export const MAX_PLAYERS = 8;
export const MAX_PINS = 4;
export const CLUE_SECONDS = 15;
export const REACH = 70;

// Permette di puntare a un altro server PeerJS (es. per le prove locali).
export const peerOptions = () => window.PEER_OPTS ?? {};
export const PEER_PREFIX = "tredici-minuti-";
