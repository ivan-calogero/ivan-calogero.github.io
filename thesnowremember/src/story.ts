import works from "./blackwell.json" with { type: "json" };
export const workshop = () =>
  known("shipment") && !known("fraud") && !known("truth");
export const town = () =>
  known("signature") && !known("risk") && !known("legacyRail");
export const pending = () =>
  finalComparison()
    ? "match"
    : workshop()
      ? "shipment"
      : town()
        ? "signature"
        : railway()
          ? "crossing"
          : known("compare") && !known("truth")
            ? "compare"
            : "";
export const canCompare = () => !!pending() || known("reckoning");
import last from "./finale.json" with { type: "json" };
export const { sequences, revisions: finalRevisions } = last;
export const finalComparison = () => known("match") && !known("reckoning");
import north from "./north.json" with { type: "json" };
export const { scene: monologue, revisions } = north;
import first from "./clues.json" with { type: "json" };
import second from "./chapter.json" with { type: "json" };
import rules from "./events.json" with { type: "json" };
export const clues = [
  ...first,
  ...second,
  ...north.clues,
  ...last.clues,
  ...works.clues,
] as typeof first;
export type Clue = (typeof first)[number];
export const events = [
  ...rules.events,
  ...north.events,
  ...last.events,
  ...works.events,
];
export const railway = () =>
  known("crossing") &&
  (known("risk") || known("legacyRail")) &&
  !known("noTrain");
export const puzzle = () =>
  workshop()
    ? works.cases[0]
    : town()
      ? works.cases[1]
      : known("match")
        ? last.puzzle
        : railway()
          ? north.puzzle
          : rules.puzzle;
import intentions from "./intentions.json" with { type: "json" };
const routes = intentions.transitions;
export const thoughts: Record<string, { thought: string; lead: string }> =
  routes;
const prompts: Record<string, [string, string]> = {
  ticket: [
    "Che cosa aveva fatto Jim l’ultima mattina?",
    "Nella lettera mi aveva dato un solo indirizzo. 114 Main Street.",
  ],
  ledger: [
    "Avevo la ricevuta di Jim sul taccuino. Dove tenevano gli ordini?",
    "Alla cassa del diner doveva restare la copia di ogni conto.",
  ],
  table: [
    "Quante persone si erano sedute davvero?",
    "Il conto portava il numero del tavolo. Quattro.",
  ],
  carbon: [
    "A quale foglio mancava un angolo?",
    "L’orario aveva preso il blu della carta carbone del tavolo accanto.",
  ],
  badge: [
    "Come avrei fatto a entrare al distretto?",
    "A fine turno Jim portava a casa il distintivo. Forse anche le chiavi.",
  ],
  calls: [
    "Dal posto di Jim era partita una chiamata?",
    "Un centralino di polizia lascia tracce anche quando nessuno prende appunti.",
  ],
  register: [
    "A chi rispondevano dalla 207?",
    "Al Roosevelt avrebbero registrato il nome dell’ospite.",
  ],
  key: [
    "Una visita significava un incontro?",
    "Il registro del Roosevelt rimandava alle autorizzazioni della reception.",
  ],
  notes: [
    "Che cosa lasciava Hale a Jim?",
    "La busta autorizzava il ritiro delle carte nella 207.",
  ],
  reports: [
    "Che cosa aveva contato la polizia al Ponte Sud?",
    "Di un sequestro resta sempre un verbale al distretto.",
  ],
  seal: [
    "Quali casse avevano tenuto?",
    "Del verbale del distretto avevo visto solo una facciata.",
  ],
  freight: [
    "Chi aveva preso in consegna il carico?",
    "Di solito chi riceve un carico ne tiene traccia. Anche da Blackwell.",
  ],
  stock: [
    "Dove erano finite le casse?",
    "Lo scarico di Blackwell indicava la porta dei ricambi.",
  ],
  invoice: [
    "Chi aveva pagato per quei pezzi?",
    "Mi interessava quello che Blackwell aveva messo in conto.",
  ],
  money: [
    "Chi anticipava le spese di Hale?",
    "A casa sua poteva aver tenuto le copie delle spese.",
  ],
  accounts: [
    "Come teneva i conti il giornale?",
    "Hale lavorava all’Herald. Per ogni spesa doveva rispondere a qualcuno.",
  ],
  draft: [
    "Che cosa era pronto per la stampa?",
    "Gli appunti di Hale rimandavano al suo tavolo all’Herald.",
  ],
  transfer: [
    "Che cosa cercava Jim per conto suo?",
    "Al distretto, anche per chiedere una pratica, ci voleva una matricola. La sua era 047.",
  ],
  audit: [
    "Perché proprio il 1932?",
    "Il foglio del distretto indicava gli archivi municipali.",
  ],
  objection: [
    "Dove aveva visto il doppio pagamento?",
    "Il registro rimandava all’obiezione di Margaret in ragioneria.",
  ],
  warning: [
    "Come avevano preso la sua protesta?",
    "Fra i rinvii del registro c’era l’ufficio del personale.",
  ],
  lesson: [
    "Che valore aveva la firma di Margaret?",
    "Negli archivi c’era anche un richiamo al corso serale. Che cosa insegnava a leggere?",
  ],
  wire: [
    "A chi voleva spedire le copie?",
    "Margaret aveva lasciato scritto «telegrafo della stazione».",
  ],
  rail: [
    "Con quale biglietto intendeva partire?",
    "Margaret aveva promesso di raggiungere Helena di persona.",
  ],
  manifest: [
    "Quali titoli aveva visto il capotreno?",
    "Il biglietto era intero. Restava il conto dei passeggeri a bordo.",
  ],
  gate: [
    "Chi aveva visto salire i passeggeri?",
    "Prima del controllo sul treno c’era la banchina della stazione.",
  ],
  burial: [
    "Chi aveva l’altra metà del tagliando?",
    "Per gli effetti personali le carte rimandavano al custode del cimitero.",
  ],
  dental: [
    "Come potevo dare un nome a quella donna?",
    "Fra le carte del custode poteva esserci un riscontro medico.",
  ],
  grave: [
    "Che cosa aveva scritto il medico?",
    "La nota del custode indicava il tubo sotto la targhetta C–14.",
  ],
  permit: [
    "Jim aveva letto quel referto?",
    "Il custode teneva anche le consultazioni. Jim doveva aver lasciato una traccia.",
  ],
  outside: [
    "Perché Jim aspettava proprio lì?",
    "Sul duplicato c’era l’ingresso est del deposito.",
  ],
  filed: [
    "Che cosa vollero lasciare agli atti?",
    "Jim venne al deposito a cercare gli originali.",
  ],
  order: [
    "Cosa avevano detto alla pattuglia?",
    "Al deposito doveva esserci anche la disposizione di servizio.",
  ],
  dispatch: [
    "Chi aveva ritirato la vettura?",
    "Un’auto del Comune passa da una rimessa. Chi ne teneva i conti?",
  ],
  switch: [
    "Che cosa sapevano al comando?",
    "Prima di mandare una pattuglia qualcuno doveva aver telefonato.",
  ],
  signed: [
    "Che cosa vide l’agente alla curva?",
    "Jim era venuto fin qui per gli originali. Forse aveva messo da parte la sua copia.",
  ],
};
export function activeLead() {
  const at = (target: string, text: string) => ({
    target,
    text,
    reminder: prompts[target]?.[0] ?? text,
    explicit: prompts[target]?.[1] ?? text,
  });
  const question = pending();
  if (known("complete")) return at("", "");
  if (known("farewell")) return at("", routes.farewell.lead);
  if (known("letter")) return at("", "");
  if (known("winter")) return at("letter", intentions.lead.winter);
  if (known("reckoning")) return at("winter", routes.reckoning.lead);
  if (question) return at("", thoughts[question].lead);
  if (known("signed")) return at("", routes.memory.lead);
  if (known("difference")) return at("signed", routes.difference.lead);
  if (known("inside")) {
    const parts = {
      filed: "Voglio sapere che cosa finì agli atti.",
      order: "Voglio sapere quali ordini partirono quella sera.",
      dispatch: "Voglio cercare traccia della berlina nei registri del garage.",
      switch: "Devo capire che cosa si dissero al comando.",
    };
    const left = Object.keys(parts).filter(
      (k) => !known(k),
    ) as (keyof typeof parts)[];
    return at(left[0], left.length === 4 ? routes.inside.lead : parts[left[0]]);
  }
  if (known("threshold")) return at("inside", routes.threshold.lead);
  if (known("east")) return at("outside", routes.east.lead);
  if (known("loss"))
    return at(
      "permit",
      known("witness")
        ? "Ruth chiese di avvertire Jim. Voglio sapere dal custode se lui venne a leggere il referto."
        : "Per cinque anni Jim cercò di provarlo. Voglio sapere dal custode quali carte venne a leggere.",
    );
  if (known("identity")) return at("grave", routes.identity.lead);
  if (known("noTrain")) {
    if (!known("burial"))
      return at(
        "burial",
        known("dental") || known("witness")
          ? "Il nome di Margaret è fra le carte del custode. Voglio sapere dove finì la ricevuta della valigia."
          : routes.noTrain.lead,
      );
    return at(
      "dental",
      known("witness")
        ? "Ruth la riconobbe. Fra le carte del custode voglio cercare un riscontro medico."
        : "Una ricevuta può passare di mano. Al custode avranno lasciato anche le carte del medico?",
    );
  }
  if (known("risk") || known("legacyRail")) {
    if (!known("wire")) return at("wire", routes.risk.lead);
    if (!known("rail"))
      return at(
        "rail",
        known("manifest") || known("gate")
          ? "Alla stazione qualcuno avrà annotato il biglietto. Voglio sapere con quale Margaret intendeva partire."
          : routes.federal.lead,
      );
    if (!known("manifest"))
      return at(
        "manifest",
        "Il capotreno avrà lasciato i suoi conti in stazione. Devo verificare quali biglietti controllò a bordo.",
      );
    return at(
      "gate",
      "Il biglietto non risulta a bordo. Voglio sapere chi controllava l’accesso alla banchina.",
    );
  }
  if (known("books")) {
    if (!known("objection"))
      return at(
        "objection",
        "Margaret metteva tutto per iscritto. Agli archivi voglio leggere la sua obiezione: perché parlava di due pagamenti?",
      );
    if (!known("warning")) return at("warning", intentions.lead.objection);
    return at(
      "lesson",
      "Voglio capire che cosa firmò Margaret. Tra le carte del corso, agli archivi, potrebbe esserci la spiegazione.",
    );
  }
  if (known("trail")) return at("audit", routes.trail.lead);
  if (known("truth"))
    return at(
      "transfer",
      "Jim pagava per le carte che non poteva chiedere. E quelle che poteva? Voglio vedere le sue richieste al distretto.",
    );
  const access = () =>
    at(
      "badge",
      "Mi serve un modo per entrare al distretto. Al 114 Jim teneva le sue cose di servizio.",
    );
  if (known("reports") && !known("seal")) return at("seal", routes.seal.lead);
  if (known("seal") && !known("freight"))
    return at("freight", routes.mismatch.lead);
  if (known("seal") && !known("stock"))
    return at("stock", intentions.lead.freight);
  if (known("seal") && !known("invoice"))
    return at("invoice", intentions.lead.stock);
  if (known("notes") && !known("draft")) return at("draft", routes.draft.lead);
  if (known("draft") && !known("accounts"))
    return at("accounts", intentions.lead.draft);
  if (known("key") && !known("notes")) return at("notes", routes.key.lead);
  if (known("meeting") && !known("key")) return at("key", routes.meeting.lead);
  if (known("calls") && !known("register"))
    return at("register", routes.coffee.lead);
  if (!known("calls")) {
    if (known("table") && !known("carbon"))
      return at("carbon", routes.carbon.lead);
    if (known("ticket") && !known("ledger"))
      return at("ledger", routes.ledger.lead);
    if (known("ticket") && !known("table"))
      return at("table", routes.table.lead);
    if (known("ledger") && !known("ticket"))
      return at(
        "ticket",
        "Quei caffè erano di Jim? Cercherò la copia del cliente al 114.",
      );
    if (known("carbon") || known("register"))
      return known("badge")
        ? at(
            "calls",
            known("carbon")
              ? routes.access.lead
              : "J.S. poteva essere Jim. Voglio vedere se dal distretto telefonò al Roosevelt.",
          )
        : access();
  }
  if (!known("fraud")) {
    if (
      known("notes") ||
      known("freight") ||
      known("stock") ||
      known("invoice")
    ) {
      if (!known("freight") && (known("stock") || known("invoice")))
        return at(
          "freight",
          "Prima del conto viene la consegna. Voglio sapere come quei pezzi arrivarono da Blackwell.",
        );
      if (known("freight") && !known("stock"))
        return at("stock", intentions.lead.freight);
      if (known("stock") && !known("invoice"))
        return at("invoice", intentions.lead.stock);
      return known("badge")
        ? at(
            "reports",
            "Voglio leggere al distretto il verbale del Ponte Sud. Quante casse sequestrarono davvero?",
          )
        : access();
    }
  }
  if (known("badge") && !known("calls"))
    return at(
      "calls",
      "Con la chiave di Jim posso entrare al distretto. Voglio sapere chi chiamò prima di sparire.",
    );
  if (!known("badge") && (known("money") || known("accounts"))) return access();
  if (!known("badge"))
    return at("ticket", routes.start.lead + " 114 Main Street.");
  return at(
    "money",
    "I conti dell’Herald parlano di anticipi. Voglio cercarne traccia fra le carte di Jim al 114.",
  );
}
export function objective() {
  return activeLead().text;
}
export function observation(c: Clue) {
  const h = known;
  const t = thoughts;
  switch (c.id) {
    case "ticket":
      if (h("ledger"))
        return "Era proprio il conto di Jim. Un caffè al tavolo, l’altro da portar via.";
      break;
    case "ledger":
      if (!h("ticket"))
        return "Un caffè da portar via. Senza la copia del cliente non potevo nemmeno dire se fosse il suo.";
      break;
    case "table":
      if (h("carbon"))
        return "Avevo un orario cerchiato. Non sapevo nemmeno se Jim fosse salito.";
      break;
    case "carbon":
      if (h("calls"))
        return (
          t.coffee.thought +
          " Il fattorino portava il caffè. Chi aveva detto «salgo io»?"
        );
      break;
    case "register":
      if (h("key"))
        return "La busta spiegava perché Jim potesse entrare anche da solo.";
      break;
    case "calls":
      return c.comment + " Chi aveva detto «Salgo io»?";
    case "accounts":
      if (h("truth"))
        return "Jim anticipava il denaro. Hale tentò di farglielo riavere. Il giornale disse di no.";
      if (h("money"))
        return "Le copie del giornale combaciavano coi vaglia di Jim. Cambiava solo il segno accanto a ogni spesa.";
      break;
    case "ashes":
      if (h("truth"))
        return "C’era chi pagava per far passare un camion. Jim pagava per sapere come ci riuscivano.";
      break;
    case "threat":
      if (h("truth"))
        return "Jim saliva quelle scale per lasciare le prove. Qualcuno se n’era accorto.";
      break;
    case "reports":
      if (h("seal"))
        return "Quattro casse fuori dal registro. Sul retro, per fortuna, qualcuno aveva lasciato i numeri.";
      if (!h("freight"))
        return t.mismatch.thought + " Volevo seguire quelle casse.";
      if (h("freight") && !h("seal"))
        return t.seal.thought + " Mi bastava voltare il foglio.";
      break;
    case "freight":
      if (h("reports") && !h("seal"))
        return (
          c.comment +
          " Al distretto dovevano aver segnato i sigilli rimasti in custodia."
        );
      break;
    case "seal":
      if (h("freight"))
        return "Il timbro era in mano al capo. Bastava a mettere in dubbio lo scarico, non a dirmi chi fosse al volante.";
      break;
    case "notes":
      if (!h("reports"))
        return "Hale insisteva su quel «sei». All’Herald c’erano le sue carte. Al distretto, la versione della polizia.";
      break;
    case "draft":
      if (h("truth"))
        return "La bozza non uscì. Le fonti avevano rischiato lo stesso.";
      return "Hale aveva lasciato una legenda. Tre segni al posto di tre nomi.";
    case "payroll":
    case "money":
      if (h("truth") && c.id === "payroll")
        return "Ora sapevo dove andavano i soldi di Jim. Restava da capire perché Blackwell ne tenesse il conto.";
      if (h("truth") && c.id === "money")
        return "Jim aveva pagato di tasca propria per far parlare le fonti.";
      if (h("blotter"))
        return "Jim cercava una copia dell’ordine di pagamento. Perché Blackwell teneva d’occhio i suoi soldi?";
      if (h("duplicates"))
        return (
          "Stesse settimane, stesse somme. I conti di Blackwell coincidevano con i vaglia. " +
          (c.id === "money"
            ? "Le copie erano qui. Che cosa era rimasto sotto i vaglia?"
            : "Jim teneva delle copie a casa. Forse stavolta sapevo cosa cercare.")
        );
      if (c.id === "payroll")
        return "Sullivan e lo 047. Tre somme uguali. Devo confrontare questo conto con le carte di Jim.";
      break;
    case "invoice":
    case "stock":
      if (h("fraud"))
        return "Il Comune aveva pagato una riparazione mai fatta. I pezzi erano rimasti nelle casse.";
      if (h("stock") && h("invoice"))
        return "Avevo le stesse quattro sigle sulla fattura e sulle casse. Dovevo mettere in fila le date.";
      break;
    case "blotter":
      if (h("invoice"))
        return "Jim cercava una copia del pagamento dello spazzaneve. E voleva farlo all’insaputa del capo.";
      break;
    case "objection":
    case "lesson":
    case "warning":
      if (h("risk"))
        return "Margaret aveva firmato per ricevuta. A dare il via libera alla spesa era stato un agente.";
      break;
    case "rail":
    case "manifest":
    case "gate":
      if (h("noTrain"))
        return "La valigia restò in stazione. Margaret non salì sul treno per Helena.";
      if (c.id === "rail") {
        if (h("manifest"))
          return "Il biglietto di Margaret non figurava fra quelli controllati. Eppure aveva lasciato la valigia.";
        break;
      }
      if (c.id === "gate")
        return h("manifest")
          ? "Doyle non la vide passare. Il suo conto coincideva con quello del capotreno."
          : c.comment;
      if (!h("rail"))
        return "Ogni passeggero aveva un biglietto. Mi mancava quello di Margaret.";
      return h("gate")
        ? "Il conto di Doyle coincideva con quello del capotreno. Fra i biglietti mancava quello di Margaret."
        : "Il capotreno controllò tutti i biglietti. Quello di Margaret non risultava. E al varco?";
    case "wire":
      if (h("noTrain"))
        return "Aveva promesso di portare le copie. Sul treno per Helena non c’era.";
      break;
    case "witness":
      if (h("winter"))
        return "Jim lo sapeva già quel novembre. Per cinque anni l’avevo guardato senza accorgermene.";
      if (h("loss"))
        return "Ruth chiese di avvertire Jim. Chissà chi ebbe il coraggio di dirglielo.";
      if (h("dental"))
        return "Ruth aveva riconosciuto Margaret. I calchi le davano ragione.";
      break;
    case "burial":
      if (h("dental"))
        return "I calchi lo confermavano. La ricevuta era rimasta nella tasca di Margaret.";
      break;
    case "switch":
      if (h("order"))
        return "Al garage sapevano chi guidava. Alla pattuglia dissero di cercare un rapinatore.";
      if (!h("order"))
        return "Quattro minuti tra le due telefonate. Cosa avevano detto alla pattuglia?";
      break;
  }
  return c.comment;
}
function status(id: string) {
  if (id === "duplicates" && known("blotter")) return "· RISOLTO";
  if (id === "cut" && known("truth")) return "· SMENTITA";
  if (
    (id === "shipment" && known("fraud")) ||
    (id === "signature" && known("risk"))
  )
    return "· RISOLTO";
  if (
    (id === "match" && known("reckoning")) ||
    (id === "east" && known("inside"))
  )
    return "· RISOLTO";
  if (
    (id === "rumour" && known("noTrain")) ||
    (["blackmail", "debt"].includes(id) && known("truth"))
  )
    return "· SMENTITA";
  if (
    (id === "crossing" && known("noTrain")) ||
    (id === "compare" && known("truth")) ||
    (id === "trail" && known("books"))
  )
    return "· RISOLTO";
  return "";
}
export const history: string[] = [];
export const known = (id: string) => history.includes(id);
export function record(id: string) {
  if (known(id)) return;
  history.push(id);
  const c = clues.find((c) => c.id === id);
  if (c) c.discovered = true;
  for (const event of events)
    if (!known(event.id) && event.requires.every(known)) record(event.id);
}
export function restore(ids: string[]) {
  history.length = 0;
  for (const c of clues) c.discovered = false;
  ids.forEach(record);
}

export const tabs = ["Reperti", "Deduzioni", "Cronologia"];
// The last supported fact and a tentative reading. Historical entries stay below.
export function caseNote(): [string, string] {
  const h = known;
  const focus = pending() || activeLead().target;
  switch (focus) {
    case "shipment":
      return [
        "Scarico, fattura e inventario portano gli stessi quattro numeri.",
        "Forse la data del controllo conta più del prezzo.",
      ];
    case "compare":
      return [
        "L’Herald ha respinto il rimborso dei tre vaglia di Jim.",
        "Forse i segni indicano chi incassava.",
      ];
    case "signature":
      return [
        "Il Comune ha pagato due volte per lo stesso asse.",
        "Una firma poteva avere più di un significato.",
      ];
    case "crossing":
      return [
        "Margaret aveva un biglietto per Helena. È rimasto intero.",
        "Potrebbe aver viaggiato con un altro titolo.",
      ];
    case "match":
      return [
        "Sparai alla MT 416. Non vidi in viso chi guidava.",
        "Il capitano poteva averci mandato dietro alla persona sbagliata.",
      ];
    case "winter":
      return [
        "Sono stato io a sparare a Margaret.",
        "Jim poteva saperlo già allora.",
      ];
    case "letter":
      return ["Jim ha messo al sicuro le copie nel locale di servizio.", ""];
    case "ticket":
      return h("ledger")
        ? [
            "Al diner un caffè era da asporto.",
            "Il conto poteva essere di Jim.",
          ]
        : ["Jim mi ha scritto di venire da solo.", ""];
    case "ledger":
      return [
        "Jim conservò il conto di due caffè.",
        "Forse aspettava qualcuno.",
      ];
    case "carbon":
    case "table":
      return [
        "Un caffè era da portar via.",
        "Il secondo cliente poteva non essere mai entrato.",
      ];
    case "calls":
    case "badge":
      if (h("carbon"))
        return [
          "Il secondo caffè era per il Roosevelt.",
          "Forse Jim aveva telefonato prima di uscire.",
        ];
      if (h("register"))
        return ["J.S. visitava la 207 del Roosevelt.", "Poteva essere Jim."];
      if (h("badge"))
        return ["Sulla spilla di Jim c’era la chiave del distretto.", ""];
      return [
        "Jim lavorava al distretto.",
        "Forse lì è rimasta una traccia del suo ultimo turno.",
      ];
    case "register":
      return [
        "Dal posto di Jim chiamavano la 207 del Roosevelt.",
        "Forse cercava l’ospite della camera.",
      ];
    case "seal":
      return [
        "Sei casse sequestrate. Nel registro del capo ne restano due.",
        "",
      ];
    case "freight":
      return h("reports")
        ? [
            "La distinta dei trasporti nomina Blackwell.",
            "Le casse mancanti potrebbero essere passate di lì.",
          ]
        : ["Ho trovato la sigla di un lotto di ricambi da Blackwell.", ""];
    case "stock":
      return [
        "Quattro casse arrivarono da Blackwell. Nessuno firmò il ritiro.",
        "",
      ];
    case "invoice":
      return [
        "I ricambi erano ancora sotto sigillo al controllo da Blackwell.",
        "",
      ];
    case "reports":
      return h("notes")
        ? [
            "Hale contesta il conto delle casse al Ponte Sud.",
            "Forse i registri della polizia raccontano un’altra storia.",
          ]
        : ["Lo scarico di Blackwell indica il Ponte Sud.", ""];
    case "draft":
      return [
        "Hale teneva gli originali all’Herald.",
        "Jim voleva proteggere qualcuno.",
      ];
    case "accounts":
      return [
        "L’articolo di Hale rimase in tipografia.",
        "Forse il giornale conservò anche le spese dell’inchiesta.",
      ];
    case "money":
      return [
        "Il giornale rifiutò il rimborso per J.S.",
        "Forse Jim pagava di tasca sua.",
      ];
    case "objection":
    case "warning":
    case "lesson":
      return [
        "Margaret segnalò un pagamento doppio. Dal registro mancano delle pagine.",
        "E se le copie fossero servite a proteggerla?",
      ];
    case "grave":
      return [
        "I calchi identificano Margaret. Il Comune la seppellì senza nome.",
        "",
      ];
    case "permit":
      return [
        "Uccisero Margaret e registrarono la morte come assideramento.",
        h("witness")
          ? "Ruth chiese di avvertire Jim. Qualcuno lo fece?"
          : "Jim poteva aver seguito le tracce di chi aveva mentito.",
      ];
  }
  if (h("signed")) return ["", ""];
  if (h("difference"))
    return [
      "Il comando conosceva la conducente prima di dare l’ordine.",
      "Qualcuno voleva che la pattuglia vedesse un rapinatore.",
    ];
  if (h("inside"))
    return [
      h("dispatch")
        ? "Margaret ritirò da sola la berlina del Comune."
        : h("filed")
          ? "Agli atti risulta un uomo ferito alla curva."
          : "Jim aveva consultato gli originali del deposito.",
      "",
    ];
  if (h("east")) return ["Jim mi aspettava al deposito municipale.", ""];
  if (h("loss"))
    return [
      "Uccisero Margaret e registrarono la morte come assideramento.",
      "Jim poteva aver seguito le tracce di chi aveva mentito.",
    ];
  if (h("dental")) return ["I calchi lo confermano. Era Margaret.", ""];
  if (h("witness")) return ["Ruth disse di aver riconosciuto Margaret.", ""];
  if (h("burial"))
    return [
      "La donna senza nome aveva in tasca la ricevuta della valigia.",
      "Poteva averla ricevuta da qualcun altro.",
    ];
  if (h("noTrain"))
    return [
      "Margaret non salì sul treno per Helena. La valigia restò in stazione.",
      "Poteva aver proseguito in un altro modo.",
    ];
  if (h("wire"))
    return [
      "Margaret promise al procuratore di portargli le copie.",
      "Forse temeva che in ufficio qualcuno leggesse la sua posta.",
    ];
  if (h("risk"))
    return [
      "Un agente autorizzò la spesa. Margaret la contestò e rischiò la paga.",
      "Forse cercava qualcuno fuori dal Comune disposto ad ascoltarla.",
    ];
  if (h("audit"))
    return [
      "Margaret segnalò un pagamento doppio. Dal registro mancano delle pagine.",
      "E se le copie fossero servite a proteggerla?",
    ];
  if (h("trail"))
    return [
      "Prima di sparire Jim chiese una pratica di cinque anni prima.",
      "Forse la partenza di Margaret c’entrava.",
    ];
  if (h("truth"))
    return ["Jim pagava di tasca sua chi gli procurava le prove.", ""];
  if (h("key"))
    return [
      "Hale autorizzò Jim a entrare anche in sua assenza.",
      "La camera poteva servire a scambiarsi carte.",
    ];
  if (h("meeting"))
    return [
      "Le visite di J.S. coincidono con le chiamate dal posto di Jim.",
      "Forse Jim cercava proprio Hale.",
    ];
  return ["", ""];
}
export function journal(
  tab: number,
  index: number,
  read: Set<string>,
  memories: string[] = [],
  revised = new Set<string>(),
) {
  const list = clues.filter((c) => known(c.id));
  const [fact, doubt] = caseNote();
  const now =
    (fact ? `<span><small>FATTO</small> ${fact}</span>` : "") +
    (doubt ? `<span><small>IPOTESI</small> ${doubt}</span>` : "");
  const logs = history
    .map((id) => events.find((e) => e.id === id))
    .filter(Boolean);
  const nav = tabs
    .map(
      (s, i) =>
        `<button class="${i === tab ? "active" : ""}" data-act="tab${i}">${s}</button>`,
    )
    .join("");
  // Current questions and findings are separate from the record of how Jack got there.
  const side: string[] = [];
  const focus = activeLead().target;
  if (!known("truth")) {
    if (known("calls") && !known("register") && focus !== "register")
      side.push(routes.coffee.lead);
    if (known("reports") && !known("freight") && focus !== "freight")
      side.push(routes.mismatch.lead);
    if (known("notes") && !known("draft") && focus !== "draft")
      side.push(routes.draft.lead);
    if (known("money") && !known("compare")) side.push(routes.debt.lead);
    if (known("duplicates") && !known("blotter"))
      side.push(
        "I vaglia coincidevano con i conti di Blackwell. Cos’era rimasto sotto le copie a casa di Jim?",
      );
    if (known("ticket") && !known("ledger") && focus !== "ledger")
      side.push(routes.ledger.lead);
  }
  if (known("audit") && !known("wire") && !known("risk"))
    side.push(
      "Margaret citava il telegrafo. Posso seguire le copie fino alla stazione.",
    );
  if (known("crossing") && !known("risk") && !known("legacyRail"))
    side.push(
      "Ho le carte del viaggio. Prima di decidere se Margaret partì, voglio capire che cosa rischiava per quelle copie.",
    );
  if (
    known("identity") &&
    !known("witness") &&
    !known("winter") &&
    !known("permit")
  )
    side.push(
      "Il custode avrà conservato anche le dichiarazioni di chi la vide. Qualcuno pensò ad avvertire Jim?",
    );
  const findings = [
    "fraud",
    "truth",
    "correction",
    "risk",
    "noTrain",
    "loss",
    "reckoning",
    "prepared",
    "farewell",
    "carry",
  ];
  const deductions =
    side.map((s) => `<p><small>DA VERIFICARE</small><br>${s}</p>`).join("") +
    logs
      .filter((e) => e && findings.includes(e.id))
      .reverse()
      .map(
        (e) =>
          `<p><small>RISCONTRO</small><br>${e!.text}${e!.id === "correction" && known("blotter") ? " Jim cercava una copia del pagamento dello spazzaneve alle spalle del capo." : ""}</p>`,
      )
      .join("");
  const appendix =
    tab === 2
      ? memories
          .map((s) => `<p><small>APPUNTI PERSONALI</small><br>${s}</p>`)
          .join("")
      : "";
  const body =
    tab === 0
      ? list
          .map(
            (c, i) =>
              `<button class="${i === index ? "active" : ""}" data-act="${c.id}"><em>${String(i + 1).padStart(2, "0")}</em>${c.title}<small>${revised.has(c.id) ? "◆ NUOVA LETTURA · " : ""}${read.has(c.id) ? "ACQUISITO" : "ACQUISITO · DETTAGLIO FACOLTATIVO"}</small></button>`,
          )
          .join("")
      : tab === 1
        ? deductions ||
          "<p>Per ora mi resta la domanda in cima alla pagina.</p>"
        : logs
            .map(
              (e) =>
                `<p><small>${e!.section.toUpperCase()} ${status(e!.id)}</small><br>${e!.id === "duplicates" && known("blotter") ? "Il conto e i vaglia coincidevano. Sotto le copie ho trovato il calco." : e!.text}${e!.id === "correction" && known("blotter") ? " Jim cercava una copia del pagamento dello spazzaneve alle spalle del capo." : ""}</p>`,
            )
            .join("");
  return {
    list,
    html: `<section class="panel notebook"><small>J. MERCER &nbsp; / &nbsp; 22 XII 1937</small><h2>Taccuino</h2>${objective() ? `<div class="lead">${now}<span><small>PISTA ATTUALE</small> ${objective()}</span></div>` : ""}<nav>${nav}</nav><div class="list">${body + appendix || "<p>Nessuna annotazione.</p>"}</div><footer><button data-act="back">[ TAB ] Chiudi</button>${canCompare() ? '<button data-act="compare">[ C ] ' + (pending() ? "◆ Confronta" : "Rivedi confronto") + "</button>" : ""}<small>← → SEZIONE · ↑ ↓ SCORRI · E APRI</small></footer></section>`,
  };
}
export function compare(error = "") {
  const final = known("match"),
    extra = workshop() ? works.cases[0] : town() ? works.cases[1] : undefined,
    quiz = puzzle(),
    train = railway();
  const notes = quiz.abstract as Record<string, string>;
  return `<section class="panel"><small>TACCUINO / RISCONTRI</small><h2>${extra?.title ?? (final ? "La curva del mulino" : train ? "Il treno per Helena" : "Tre venerdì")}</h2><div class="matrix synopsis" style="--sources:${Object.keys(notes).length}">${Object.entries(
    notes,
  )
    .map(
      ([id, line]) =>
        `<strong>${clues.find((c) => c.id === id)!.title}</strong><p>${line.replace(/\*([^*]+)\*/g, "<mark>$1</mark>")}</p>`,
    )
    .join(
      "",
    )}</div><details><summary>[ V ] Documenti originali</summary><div class="matrix" style="--sources:${Object.keys(notes).length}" tabindex="0">${Object.keys(
    notes,
  )
    .map((id) => {
      const c = clues.find((c) => c.id === id)!;
      return (
        "<strong>" +
        c.title +
        "</strong><p>" +
        (c.content +
          (["draft", "stock", "filed", "dispatch"].includes(c.id)
            ? "\n" + c.detail
            : "")) +
        "</p>"
      );
    })
    .join(
      "",
    )}</div></details><p>${quiz.question}</p><div class="list">${quiz.choices.map((s, i) => `<button data-act="answer${i}">[ ${i + 1} ] ${s}</button>`).join("")}</div><small>${error}</small><br><button data-act="back">[ ESC ] Taccuino</button></section>`;
}
export const phases = [
  { title: "Arrivo", ids: [] },
  {
    title: "Dopo il diner",
    ids: [
      "whisky",
      "photo",
      "badge",
      "money",
      "ticket",
      "ledger",
      "table",
      "carbon",
    ],
  },
  { title: "Alla 207", ids: ["calls", "reports", "register", "key"] },
  {
    title: "Confronto",
    ids: [
      "notes",
      "accounts",
      "draft",
      "seal",
      "freight",
      "blotter",
      "stock",
      "invoice",
      "payroll",
      "traced",
    ],
  },
  { title: "Archivio", ids: ["solved"] },
  { title: "North Avenue", ids: ["transfer"] },
  {
    title: "Biglietteria",
    ids: ["audit", "warning", "objection", "lesson", "verified"],
  },
  { title: "Confronto treno", ids: ["rail", "manifest", "gate", "wire"] },
  { title: "Custode", ids: ["checked"] },
  { title: "Settore C", ids: ["burial", "witness", "dental"] },
  { title: "Dopo la visita", ids: ["grave"] },
  { title: "Deposito", ids: ["permit"] },
  { title: "Ingresso est", ids: ["outside", "inside"] },
  { title: "La scatola", ids: ["order", "filed", "dispatch", "switch"] },
  { title: "Ricordo", ids: ["signed"] },
  { title: "Confronto finale", ids: ["memory"] },
  { title: "Alla curva", ids: ["recognized"] },
  { title: "Quaderno", ids: ["linked"] },
  { title: "Locale di servizio", ids: ["winter"] },
  { title: "Lettera", ids: ["letter"] },
  { title: "Accanto a Jim", ids: [] },
  { title: "Ultimo viaggio", ids: ["still", "bundle"] },
  { title: "Partenza", ids: [] },
  { title: "Titoli di coda", ids: ["departed"] },
];
