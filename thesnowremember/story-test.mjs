import assert from "node:assert/strict";
import {
  clues,
  events,
  known,
  history,
  record,
  restore,
  objective,
  activeLead,
  caseNote,
  puzzle,
  pending,
  observation,
  compare,
  journal,
} from "./src/story.ts";
const finalSteps = [
  ["shipment", "traced"],
  ["signature", "verified"],
  ["threshold", "inside"],
  ["signed", "recalled"],
  ["recalled", "memory"],
  ["match", "recognized"],
  ["recognized", "linked"],
  ["letter", "folded"],
  ["folded", "still"],
  ["carry", "ignition"],
  ["ignition", "departed"],
];
const all = [
  ...finalSteps.map(([r, id]) => ({ id, requires: [r] })),
  ...clues,
  ...events,
  { id: "solved", requires: ["compare"] },
  { id: "checked", requires: ["crossing"] },
  { id: "grave", requires: ["identity"] },
  { id: "outside", requires: ["east"] },
];
assert.equal(new Set(all.map((c) => c.id)).size, all.length);
for (const c of all)
  for (const r of c.requires) assert(all.some((n) => n.id === r));
const seen = new Set();
const necessary = new Set(clues.map((c) => c.id));
let shortest = Infinity;
function visit(ids) {
  restore(ids);
  const key = history.slice().sort().join(",");
  if (seen.has(key)) return;
  seen.add(key);
  if (known("complete")) {
    shortest = Math.min(shortest, clues.filter((c) => known(c.id)).length);
    for (const id of necessary) if (!known(id)) necessary.delete(id);
  }
  const next = clues
    .filter(
      (c) =>
        !known("carry") &&
        ![
          "payroll",
          "blotter",
          "motor",
          "tin",
          "parcel",
          "wage",
          "ashes",
          "photo",
          "whisky",
          "evening",
          "pencil",
          "wishes",
          "threat",
          "recruits",
        ].includes(c.id) &&
        !c.discovered &&
        c.requires.every(known) &&
        (c.area !== "police" || known("badge")) &&
        (c.area !== "suite" || known("key")),
    )
    .map((c) => c.id);
  if (known("compare") && !known("solved")) next.push("solved");
  for (const [need, id] of [
    ["crossing", "checked"],
    ["identity", "grave"],
    ["east", "outside"],
    ...finalSteps,
  ])
    if (
      known(need) &&
      !known(id) &&
      (id !== "checked" || pending() === "crossing")
    )
      next.push(id);
  if (known("truth")) assert(known("fraud"));
  if (pending() === "crossing") assert(known("risk"));
  if (known("crossing") && !known("risk")) assert(!known("checked"));
  if (known("noTrain"))
    assert(["rail", "manifest", "gate", "wire", "checked"].every(known));
  if (known("loss"))
    assert(["noTrain", "burial", "dental", "grave"].every(known));
  if (!known("loss")) assert(!known("permit"));
  if (known("threshold")) assert(known("permit"));
  if (!known("complete") && !known("letter")) assert(objective());
  const { target, text, reminder, explicit } = activeLead();
  const notes = [text, reminder, explicit, ...caseNote()].join(" ");
  if (!known("wire")) assert(!/procuratore/i.test(notes));
  if (!known("noTrain")) assert(!/custode|C–14/i.test(notes));
  if (!known("rail")) assert(!/B ?61|804/.test(notes));
  if (!known("register") && !known("key")) assert(!/Hale/.test(notes));
  if (
    !known("reports") &&
    !known("freight") &&
    !known("stock") &&
    !known("invoice")
  )
    assert(!/Blackwell/.test(notes));
  if (!known("signed")) assert(!/mia firma|mio rapporto|sparai/.test(notes));
  if (known("ticket") && known("ledger"))
    assert(!/copia del conto/.test(notes));
  if (known("carbon")) assert(!/annotazione della cameriera/.test(notes));
  if (known("farewell"))
    assert.equal(
      text,
      known("complete") ? "" : "PORTA LA VERITÀ FUORI DA BITTER CREEK.",
    );
  for (const c of clues.filter((c) => c.discovered)) {
    const line = observation(c);
    if (!known("rail")) assert(!/B ?61|804/.test(line), line);
    if (!known("noTrain")) assert(!/custode|C–14/.test(line), line);
    if (!known("wire")) assert(!/procuratore/.test(line), line);
    if (!known("register")) assert(!/Hale/.test(line), line);
  }
  if (pending())
    for (const needle of {
      shipment: ["401", "403", "$72", "6 XII"],
      compare: ["26 NOV", "△", "Compensi per tre fonti"],
      signature: [
        "PER RICEVUTA",
        "PER PAGAMENTO",
        "secondo pagamento eseguito",
      ],
      crossing: ["804", "16 titoli", "Doyle"],
      match: ["MT 416", "12 novembre", "17:42"],
    }[pending()])
      assert(compare().includes(needle), needle);

  if (target) {
    assert(next.includes(target), key + " => " + target);
    assert(!known(target));
  }
  if (known("register") && known("calls")) assert(known("meeting"));
  if (!known("freight") && known("seal"))
    assert(
      !/camion|scarico/.test(observation(clues.find((c) => c.id === "seal"))),
    );
  if (!known("witness")) assert(!/Ruth/.test(notes));
  if (known("wire")) assert.notEqual(target, "wire");
  if (known("identity")) assert(known("dental") && known("burial"));
  if (!known("risk") && known("wire"))
    assert(!/procuratore/.test(caseNote().join(" ")));
  if (known("shipment"))
    assert(["seal", "freight", "stock", "invoice"].every(known));
  if (pending()) {
    assert(!target);
    const quiz = puzzle();
    const shown = Object.keys(quiz.abstract);
    assert(shown.every(known));
    assert.equal(
      shown.length,
      { shipment: 4, compare: 3, signature: 3, crossing: 4, match: 5 }[
        pending()
      ],
    );
    assert.equal(quiz.choices.length, 3);
    quiz.feedback.forEach((v, i) => assert.equal(!!v, i !== quiz.answer));
    const html = compare().split("<details>")[0];
    for (const key of shown)
      assert(html.includes(clues.find((c) => c.id === key).title));
    assert(html.includes("<mark>"));
    assert(!/mandato (38|91)|B61/.test(html));
    if (pending() === "crossing") assert.equal(html.match(/804/g)?.length, 2);
  }
  if (known("truth"))
    assert(
      ["accounts", "notes", "reports", "money", "draft", "solved"].every(known),
    );
  if (known("transfer")) assert(known("truth"));
  if (known("reckoning"))
    assert(
      [
        "dispatch",
        "switch",
        "order",
        "signed",
        "filed",
        "loss",
        "recognized",
      ].every(known),
    );
  if (known("complete"))
    assert(
      ["reckoning", "winter", "letter", "still", "bundle", "ignition"].every(
        known,
      ),
    );
  if (!next.length) assert(known("complete"), key);
  for (const id of next) visit([...ids, id]);
}
visit([]);
restore(["badge", "reports"]);
record("seal");
const back = clues.find((c) => c.id === "seal");
assert(!observation(back).includes("scarico"));
record("freight");
assert.match(observation(back), /scarico/);
restore(["register", "badge", "calls"]);
assert(known("meeting") && !known("coffee"));
record("key");
record("notes");
record("draft");
assert(!known("mismatch"));
record("reports");
assert(known("mismatch"));
assert.equal(
  seen.size,
  5880,
  "Verificare il grafo prima di cambiare la baseline",
);
assert.equal(clues.length, 52);
assert.equal(events.length, 32);
assert.match(
  clues.find((c) => c.id === "dispatch").content,
  /Ritiro personale · firma autografa di M\. Sullivan/,
);
console.log(seen.size, "reachable sets checked, no dead ends");
restore([
  "accounts",
  "register",
  "ledger",
  "badge",
  "reports",
  "calls",
  "ticket",
  "table",
  "carbon",
  "key",
  "notes",
  "draft",
]);
assert(!known("compare"));
record("money");
assert(!known("compare"));
for (const id of [
  "freight",
  "payroll",
  "seal",
  "stock",
  "invoice",
  "blotter",
  "traced",
])
  record(id);
assert(known("compare"));
assert(!known("truth"));
record("solved");
assert(known("truth"));
console.log("Alternate route OK");

const required = clues.filter(
  (c) =>
    !"ticket ledger table carbon witness motor tin parcel wage ashes photo whisky evening pencil wishes threat recruits payroll blotter"
      .split(" ")
      .includes(c.id),
);
assert.equal(required.length, 33);
assert.equal(shortest, 33);
assert.deepEqual(necessary, new Set(required.map((c) => c.id)));
for (const order of [
  ["payroll", "money"],
  ["money", "payroll"],
]) {
  restore([order[0]]);
  assert(!known("duplicates"));
  assert(
    !observation(clues.find((c) => c.id === order[0])).includes(
      "Avevo già visto",
    ),
  );
  record(order[1]);
  assert(known("duplicates"));
  const before = objective();
  record("blotter");
  assert.equal(objective(), before);
}
for (const opt of [[], ["payroll"], ["payroll", "blotter"]]) {
  restore([
    "badge",
    "ticket",
    "ledger",
    "table",
    "carbon",
    "calls",
    "register",
    "reports",
    "key",
    "notes",
    "draft",
    "accounts",
    "money",
    "stock",
    "invoice",
    "freight",
    "seal",
    ...opt,
  ]);
  assert.equal(pending(), "shipment");
  record("traced");
  assert.equal(pending(), "compare");
  record("solved");
  assert.equal(pending(), "");
  assert.equal(
    journal(1, 0, new Set()).html.includes(
      "copia del pagamento dello spazzaneve",
    ),
    opt.includes("blotter"),
  );
}
console.log(
  "33 required, 19 optional. T15 both orders, T16/T18 with and without blotter, all five matrices OK",
);
