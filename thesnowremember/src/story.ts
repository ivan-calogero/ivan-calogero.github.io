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
export const railway = () => known("crossing") && !known("noTrain");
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
    "Al 114, sulla scrivania in fondo a sinistra.",
  ],
  ledger: [
    "Sul taccuino avevo la ricevuta di Jim. Dove tenevano gli ordini?",
    "Alla cassa del diner, sulla sinistra.",
  ],
  table: [
    "Il numero del tavolo era sul conto di Jim.",
    "Al diner, vicino all’ingresso sulla destra.",
  ],
  carbon: [
    "A quale foglio mancava un angolo?",
    "Al diner, al tavolo vicino all’ingresso a sinistra.",
  ],
  badge: [
    "Jim poteva aver lasciato a casa la chiave di servizio.",
    "Al 114, in fondo al centro.",
  ],
  calls: [
    "Forse il centralino annotava le chiamate.",
    "Al distretto, a sinistra entrando.",
  ],
  register: [
    "Dovevano aver scritto il nome dell’ospite.",
    "Al Roosevelt, alla reception sulla sinistra.",
  ],
  key: [
    "Dove tenevano le autorizzazioni per gli ospiti assenti?",
    "Alla reception del Roosevelt, in fondo a destra.",
  ],
  notes: [
    "Dove avrei lasciato le carte al posto di Hale?",
    "Nella 207 al secondo piano del Roosevelt, sul lato sinistro.",
  ],
  reports: [
    "Dovevo leggere entrambe le copie del verbale.",
    "Al distretto, in fondo sulla destra.",
  ],
  seal: [
    "Avevo letto una facciata soltanto.",
    "Al distretto, sul retro del verbale in fondo a destra.",
  ],
  freight: [
    "Chi riceve la merce tiene un registro.",
    "Oltre l’Herald, nel Vicolo del Torchio. Cortile Blackwell, a sinistra.",
  ],
  stock: [
    "Dove conservavano i ricambi?",
    "Dal cortile Blackwell, passaggio di destra. Sul fondo a sinistra.",
  ],
  invoice: [
    "Quanto si era fatto pagare il fornitore?",
    "Oltre l’officina Blackwell, in ufficio a sinistra.",
  ],
  money: [
    "Chi spedisce soldi di solito conserva le ricevute.",
    "Al 114, sul lato destro vicino all’ingresso.",
  ],
  accounts: [
    "Dove finivano le spese di un giornalista?",
    "All’Herald, a sinistra entrando.",
  ],
  draft: [
    "Che cosa era pronto per la stampa?",
    "All’Herald, in fondo a destra.",
  ],
  transfer: [
    "Chi chiede un fascicolo lascia una firma.",
    "Al distretto, nell’archivio in fondo a sinistra.",
  ],
  audit: [
    "Quali carte del 1932 interessavano a Jim?",
    "Archivi su North Avenue, in fondo a sinistra.",
  ],
  objection: [
    "Doveva aver messo il dubbio per iscritto.",
    "Agli archivi, insieme al fascicolo in fondo a sinistra.",
  ],
  warning: [
    "Che cosa aveva risposto l’ufficio del personale?",
    "Agli archivi, sulla destra entrando.",
  ],
  lesson: [
    "Come distingueva le firme una contabile?",
    "Agli archivi, tra le carte del corso in fondo a destra.",
  ],
  wire: [
    "A chi erano destinate le copie?",
    "Sala d’attesa, a destra entrando.",
  ],
  rail: [
    "Dovevo risalire al titolo di viaggio.",
    "Sala d’attesa, in fondo a sinistra.",
  ],
  gate: [
    "Chi sorvegliava l’accesso ai binari?",
    "Fuori dalla stazione, a sinistra sulla banchina.",
  ],
  manifest: [
    "Il capotreno doveva rendere conto dei biglietti.",
    "Sala d’attesa, in fondo a destra.",
  ],
  burial: [
    "Che cosa aveva inventariato il custode?",
    "Ufficio in fondo a sinistra nel cimitero. Registro a sinistra.",
  ],
  witness: [
    "Chi avrebbe potuto riconoscerla?",
    "Dal custode, in fondo a destra.",
  ],
  dental: [
    "Mi serviva un riscontro medico.",
    "Dal custode, sulla destra entrando.",
  ],
  grave: [
    "Il custode aveva scritto dove cercare.",
    "Nel cimitero, in fondo a destra, sotto la targhetta C–14.",
  ],
  permit: [
    "Dove annotava il custode le richieste di Jim?",
    "Dal custode, a sinistra entrando.",
  ],
  outside: [
    "Jim contava che seguissi le sue tracce.",
    "A est su North Avenue, oltre gli archivi.",
  ],
  filed: ["Come si era chiuso il caso?", "Deposito, a sinistra entrando."],
  order: [
    "Che ordine aveva ricevuto la pattuglia?",
    "Deposito, a destra entrando.",
  ],
  dispatch: [
    "Chi aveva ritirato la vettura?",
    "Deposito, in fondo a sinistra.",
  ],
  switch: ["Che cosa sapevano al comando?", "Deposito, in fondo a destra."],
  signed: [
    "Qualcuno doveva aver tenuto una copia.",
    "Oltre il magazzino, nella stanza di Jim a sinistra.",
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
      order: "Devo capire che ordine ricevette la pattuglia.",
      dispatch: "Devo risalire alla provenienza della vettura.",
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
      "Voglio sapere dal custode quali carte Jim consultò dopo il referto.",
    );
  if (known("identity")) return at("grave", routes.identity.lead);
  if (known("noTrain")) {
    if (!known("burial"))
      return at(
        "burial",
        known("dental") || known("witness")
          ? "Devo capire come la ricevuta entrò nel registro del custode."
          : routes.noTrain.lead,
      );
    if (!known("witness"))
      return at(
        "witness",
        known("dental")
          ? "Era Margaret. Voglio sapere chi la vide e se avvertirono Jim."
          : routes.burial.lead,
      );
    return at(
      "dental",
      "Il custode avrà visto passare anche un medico. Mi serve una conferma del riconoscimento di Ruth.",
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
    return at("gate", "Sulla banchina c’era un varco. Voglio sapere chi passò di lì.");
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
      "Voglio sapere quali carte Jim aveva chiesto a nome suo al distretto.",
    );
  const access = () =>
    at(
      "badge",
      "Per entrare al distretto mi serve una chiave di servizio. Cercherò al 114.",
    );
  const report = () =>
    known("badge")
      ? at(
          "reports",
          "Prima di fidarmi delle cifre devo leggere il verbale del Ponte Sud al distretto.",
        )
      : access();
  if (known("reports") && known("freight") && !known("seal"))
    return at("seal", routes.seal.lead);
  if (known("seal") && !known("stock"))
    return at("stock", intentions.lead.freight);
  if (known("seal") && !known("invoice"))
    return at("invoice", intentions.lead.stock);
  if (known("notes") && !known("reports")) return report();
  if (known("notes") && !known("draft")) return at("draft", routes.draft.lead);
  if (known("draft") && !known("accounts"))
    return at("accounts", intentions.lead.draft);
  if (known("key") && !known("notes")) return at("notes", routes.key.lead);
  if (known("meeting") && !known("key")) return at("key", routes.meeting.lead);
  if (known("coffee") && !known("register"))
    return at("register", routes.coffee.lead);
  if (known("carbon") && !known("calls"))
    return known("badge") ? at("calls", routes.access.lead) : access();
  if (known("table") && !known("carbon"))
    return at("carbon", routes.carbon.lead);
  if (known("ticket") && !known("ledger"))
    return at("ledger", routes.ledger.lead);
  if (known("ticket") && !known("table")) return at("table", routes.table.lead);
  if (known("fraud") && !known("money"))
    return at(
      "money",
      "Devo cercare fra i conti di Jim al 114. La fattura non spiega il suo numero.",
    );
  if (known("ledger") && !known("ticket"))
    return at(
      "ticket",
      "Quei caffè erano di Jim? Cercherò la copia del cliente al 114.",
    );
  if (!known("fraud")) {
    if (known("reports") && !known("freight"))
      return at("freight", routes.mismatch.lead);
    if (known("freight") || known("stock") || known("invoice")) {
      if (!known("freight"))
        return at(
          "freight",
          "Devo risalire allo scarico della merce nel cortile di Blackwell.",
        );
      if (!known("stock")) return at("stock", intentions.lead.freight);
      if (!known("invoice")) return at("invoice", intentions.lead.stock);
      if (!known("reports")) return report();
    }
  }
  if (!known("ticket"))
    return at(
      "ticket",
      known("register")
        ? "J.S. poteva essere Jim. Al 114 cercherò tracce della mattina dell’11."
        : routes.start.lead + " 114 Main Street.",
    );
  return at(
    "money",
    "Devo verificare quegli anticipi fra i conti di Jim al 114.",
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
    case "notes":
      if (!h("reports"))
        return "Hale contestava il conto delle casse. Prima di andare all’Herald volevo vedere il verbale della polizia.";
      break;
    case "draft":
      if (h("truth"))
        return "La bozza non uscì. Le fonti avevano rischiato lo stesso.";
      break;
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
        return "La fattura parlava di un lavoro finito. Volevo vedere se le casse del magazzino raccontavano la stessa storia.";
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
      if (c.id === "rail") break;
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
      if (h("dental"))
        return "Ruth aveva riconosciuto Margaret. I calchi le davano ragione.";
      break;
    case "burial":
      if (h("dental"))
        return "I calchi lo confermavano. La ricevuta era rimasta nella tasca di Margaret.";
      break;
    case "switch":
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
  if (h("fraud"))
    return [
      "La città pagò per montare pezzi ancora sotto sigillo.",
      "Qualcuno poteva aver usato lo 047 di Jim.",
    ];
  if (h("shipment"))
    return ["La fattura e le casse riguardano gli stessi ricambi.", ""];
  if (h("seal"))
    return [
      "Le casse mancanti passarono da Blackwell. Il capo custodiva il timbro.",
      "Quel numero poteva averlo messo qualcun altro.",
    ];
  if (h("notes"))
    return [
      "Hale voleva scrivere delle casse. Jim gli chiese di tacere i nomi.",
      "Forse Jim cercava di proteggere qualcuno.",
    ];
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
  if (h("carbon"))
    return [
      "Il secondo caffè era per il Roosevelt.",
      "Forse Jim aveva telefonato prima di uscire.",
    ];
  if (h("ticket") && h("ledger"))
    return ["Uno dei due caffè era da portar via.", ""];
  if (h("ticket"))
    return ["Jim conservò il conto di due caffè.", "Forse aspettava qualcuno."];
  if (h("money"))
    return [
      "Jim spediva ogni settimana la stessa somma.",
      "Forse era un debito.",
    ];
  if (h("register"))
    return ["J.S. visitava la 207 del Roosevelt.", "Poteva essere Jim."];
  if (h("reports")) return ["Nel registro del capo mancano quattro casse.", ""];
  if (h("freight"))
    return ["Sullo scarico c’è un numero, ma manca la firma.", ""];
  return ["", ""];
}
export function journal(
  tab: number,
  index: number,
  read: Set<string>,
  memories: string[] = [],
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
  const side: string[] = [];
  if (tab === 1 && !known("truth")) {
    if (known("calls") && !known("register") && !known("carbon"))
      side.push(
        "Voglio sapere chi occupava la 207 del Roosevelt. Il posto 047 chiamava sempre lì.",
      );
    if (known("reports") && !known("freight")) side.push(routes.mismatch.lead);
    if (known("money") && !known("duplicates")) side.push(routes.debt.lead);
    if (known("cut") && !known("seal")) side.push(routes.cut.lead);
  }
  const appendix =
    tab === 1
      ? side.map((s) => `<p><small>DA VERIFICARE</small><br>${s}</p>`).join("")
      : tab === 2
        ? memories
            .map((s) => `<p><small>APPUNTI PERSONALI</small><br>${s}</p>`)
            .join("")
        : "";
  const body =
    tab === 0
      ? list
          .map(
            (c, i) =>
              `<button class="${i === index ? "active" : ""}" data-act="${c.id}"><em>${String(i + 1).padStart(2, "0")}</em>${c.title}<small>${read.has(c.id) ? "LETTO" : "◆ NON LETTO"}</small></button>`,
          )
          .join("")
      : logs
          .map(
            (e) =>
              `<p><small>${e!.section.toUpperCase()} ${status(e!.id)}</small><br>${e!.id === "duplicates" && known("blotter") ? "Il conto e i vaglia coincidevano. Sotto le copie ho trovato il calco." : e!.text}${e!.id === "correction" && known("blotter") ? " Jim cercava una copia del pagamento dello spazzaneve alle spalle del capo." : ""}</p>`,
          )
          .join("");
  return {
    list,
    html: `<section class="panel notebook"><small>J. MERCER &nbsp; / &nbsp; 22 XII 1937</small><h2>Taccuino</h2>${objective() ? `<div class="lead">${now}<span><small>PISTA ATTUALE</small> ${objective()}</span></div>` : ""}<nav>${nav}</nav><div class="list">${body + appendix || "<p>Nessuna annotazione.</p>"}</div><footer><button data-act="back">[ TAB ] Chiudi</button>${canCompare() ? '<button data-act="compare">[ C ] Confronta</button>' : ""}<small>← → SEZIONE · ↑ ↓ SCORRI · E APRI</small></footer></section>`,
  };
}
export function compare(error = "") {
  const final = known("match"),
    extra = workshop() ? works.cases[0] : town() ? works.cases[1] : undefined,
    quiz = puzzle(),
    train = railway();
  const notes = quiz.abstract as Record<string, string>;
  return `<section class="panel"><small>TACCUINO / RISCONTRI</small><h2>${extra?.title ?? (final ? "La curva del mulino" : train ? "Il treno per Helena" : "Tre venerdì")}</h2><div class="matrix synopsis">${Object.entries(
    notes,
  )
    .map(
      ([id, line]) =>
        `<strong>${clues.find((c) => c.id === id)!.title}</strong><p>${line.replace(/\*([^*]+)\*/g, "<mark>$1</mark>")}</p>`,
    )
    .join(
      "",
    )}</div><details><summary>[ V ] Documenti originali</summary><div class="matrix" tabindex="0">${(extra
    ? extra.ids
    : final
      ? ["signed", "dispatch", "switch", "filed"]
      : train
        ? ["rail", "gate", "manifest"]
        : ["money", "accounts", "draft"]
  )
    .map((id, i) => {
      const c = clues.find((c) => c.id === id)!;
      return (
        "<strong>" +
        c.title +
        "</strong><p>" +
        (!extra && !train && !final && i === 2
          ? c.detail
          : c.content +
            (["stock", "filed"].includes(c.id) ? "\n" + c.detail : "")) +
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
