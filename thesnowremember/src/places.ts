export const names = {
  street: "Main Street",
  home: "Casa Sullivan",
  diner: "Bitter Creek Diner",
  police: "Distretto di polizia",
  hotel: "Hotel Roosevelt",
  hall: "Secondo piano",
  suite: "Camera 207",
  press: "Bitter Creek Herald",
  north: "North Avenue",
  station: "Sala d’attesa",
  archive: "Archivi municipali",
  yard: "Cimitero di Bitter Creek",
  keeper: "Ufficio del custode",
  depot: "Deposito municipale",
  study: "La stanza di Jim",
  service: "Locale di servizio",
  works: "Cortile Blackwell",
  garage: "Blackwell Motor Works",
  office: "Blackwell · Contabilità",
  parts: "Magazzino ricambi",
};
export type Area = keyof typeof names;
export const doors: [number, Area, string][] = [
  [0, "home", "114 · Casa Sullivan"],
  [12, "diner", "Entra nel diner"],
  [24, "police", "Distretto di polizia"],
  [46, "hotel", "Hotel Roosevelt"],
  [62, "press", "Bitter Creek Herald"],
];
export const lines: Partial<Record<Area, string>> = {
  works:
    "Blackwell riparava le macchine della città. Sul muro avevano scritto anche l’orario. Quello diurno.",
  garage:
    "Una Ford sul ponte. Due tazze di latta. L’odore della benzina mi era sempre piaciuto più di quello del caffè.",
  office:
    "La stufa era fredda. Qualcuno ci aveva infilato un mucchio di carta senza trovare un fiammifero.",
  parts:
    "I meccanici scrivevano col gesso. L’acqua si portava via i conti a ogni disgelo.",
  depot:
    "Cinque anni di carte, polvere e silenzio. Tutto quello che una città preferiva dimenticare era finito qui dentro.",
  study:
    "Ero venuto a cercare un uomo che aveva perso la ragione. Cominciavo a temere di aver trovato l\u0027unico che l\u0027avesse conservata.",
  yard: "L\u0027unico quartiere della città dove nessuno aveva più debiti.",
  police:
    "Una volta credevo che il distintivo distinguesse i buoni dai cattivi. Ero giovane. E probabilmente stupido.",
  hotel:
    "Gli alberghi erano fatti per due categorie di persone: quelle che non avevano una casa e quelle che non volevano tornarci.",
  press:
    "Un giornale poteva raccontare qualsiasi cosa. Il problema cominciava quando decideva di raccontare la verità.",
  hall: "Una fila di scarpe da lucidare. Davanti alla 207, niente.",
  suite: "Il letto era ancora disfatto. Sul telefono, un velo di polvere.",
};
export const signs: [number, number, string, string][] = [
  [
    14.7,
    2.37,
    "Avviso municipale",
    "22 dicembre · Bufera. Residenti al riparo. Esercizi chiusi, locali riscaldati aperti ai viaggiatori. Pattuglie al passo.",
  ],

  [
    35,
    14,
    "Parcheggio",
    "Sgombero neve alle sei. Lasciare liberi gli accessi per i mezzi del Comune.",
  ],
];
export function outside(a: string) {
  return ["street", "yard", "north", "works"].includes(a);
}
export const portals: [Area, number, number, Area, string, number, number][] = [
  ["street", 54, -7, "works", "Blackwell Motor Works", 0, 3.24],
  ["works", 0, 3.9, "street", "Vicolo del torchio", 54, -5.14],
  ["works", 0, -3.9, "garage", "Officina", 0, 3.25],
  ["garage", 0, 3.9, "works", "Cortile", 0, -2.36],
  ["garage", 0, -3.9, "office", "Ufficio", 0, 3.25],
  ["office", 0, 3.9, "garage", "Officina", 0, -2.32],
  ["works", 5, -3.9, "parts", "Ricambi · servizio", 0, 3.25],
  ["parts", 0, 3.9, "works", "Cortile", 5, -2.26],
  ["street", 35, -10, "north", "Prosegui su North Avenue", 0, 4.4],
  ["north", 0, 5.6, "street", "Verso Main Street", 35, -8.56],
  ["north", 9, -8, "archive", "Archivi municipali", 0, 3.24],
  ["archive", 0, 3.8, "north", "Torna su North Avenue", 9, -6.12],
  ["north", 0, -8, "station", "Sala d’attesa", 0, 3.24],
  ["station", 0, 3.8, "north", "Banchina", 0, -6.02],
  ["north", -16, -8, "yard", "Cancello del cimitero", 0, 6.17],
  ["yard", 0, 7.66, "north", "Esci dal cimitero", -16, -6.05],
  ["yard", -6, -6.85, "keeper", "Ufficio del custode", 0, 3.24],
  ["keeper", 0, 3.8, "yard", "Torna al cimitero", -6, -4.95],
];
export const reflections: [number, string][] = [
  [
    0,
    "Non era l'alcol a tenerlo sveglio la notte. L'alcol serviva a farlo dormire.",
  ],
  [
    12,
    "Chissà quante volte Jim si era seduto qui, cercando di capire come si racconta una verità che nessuno vuole ascoltare.",
  ],
  [
    24,
    "Le luci erano ancora accese. Cinque anni prima mi avrebbero fatto sentire al sicuro.",
  ],
];
export const finalDoors: [Area, number, Area, string, number, string][] = [
  ["depot", 3.9, "north", "Esci dal deposito", -6.12, ""],
  ["depot", -3.7, "study", "Stanza di Jim", 3.17, "difference"],
  ["study", 3.9, "depot", "Magazzino", -2.76, ""],
  ["study", -3.7, "service", "Locale di servizio", 3.17, "winter"],
  ["service", 3.9, "study", "Stanza di Jim", -2.76, ""],
];
