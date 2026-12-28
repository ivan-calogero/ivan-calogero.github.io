import { score, nextSong, showTrack } from "./music";
import cues from "./score.json";
import "./closeup.css";
import { touchLabels } from "./touch";
import { cuts, eligible, shotPage } from "./interludes";
import { observation, thoughts } from "./story";
let noteUntil = 0,
  errors = 0;
let cut: { i: number; n: number; time: number } | null = null;
function memories() {
  return [...said]
    .filter((s) => s.startsWith("cut:"))
    .map((s) => cuts[Number(s.slice(4))])
    .filter(Boolean)
    .map((c) => c.name + " · " + c.lines.join(" "));
}
function nextCut() {
  return eligible(known, read).findIndex(
    (ok, i) => ok && !said.has("cut:" + i),
  );
}
function reflect() {
  const i = nextCut();
  if (i < 0 || review) return false;
  said.add("cut:" + i);
  cut = { i, n: 0, time: 0 };
  until = 0;
  set("reflection");
  save();
  return true;
}
function advanceCut(delta: number) {
  if (!cut) return;
  cut.n = Math.max(0, cut.n + delta);
  cut.time = 0;
  if (cut.n >= cuts[cut.i].lines.length) {
    cut = null;
    set("play");
  } else view(shotPage(cut.i, cut.n));
  save();
}
const feedback: Record<string, string> = {
  shipment:
    "Che cosa diceva di aver fatto Blackwell? In che stato erano i ricambi dopo il pagamento?",
  compare: "Voglio capire che cosa rappresentano i segni accanto alle spese.",
  signature:
    "Ricevere le carte e disporre un pagamento sono due atti diversi. Dove firmò Margaret?",
  crossing:
    "Distinguo le persone contate da Doyle dai titoli controllati sul treno.",
  match: "Devo distinguere quello che vidi da quello che mi dissero.",
};
function context() {
  const offer = (label: string, msg: string) => ({
    label,
    run: () => say(msg),
  });
  if (area === "hotel" && !known("meeting") && dist(3, -2.25) < 2.1)
    return offer(
      "Buste · autorizzazioni",
      !known("register")
        ? "Le buste portavano soltanto un numero. Dovevo controllare il registro delle visite."
        : "Per aprire la busta della 207 mi serviva un riscontro su J.S. Forse il centralino del distretto.",
    );
  if (area === "press" && !known("notes") && dist(3, -2.5) < 2.1)
    return offer(
      "Bozze senza firma",
      "Una pila di bozze senza firma. Mi servivano gli appunti di chi aveva scritto il pezzo.",
    );
  if (area === "yard" && dist(5.7, -5.8) < 1.9 && !known("identity"))
    return offer(
      "Targhetta · C–14",
      known("dental")
        ? "I calchi mi davano un nome. Volevo legarlo alla ricevuta nel registro del custode."
        : "Un numero senza nome. Le pratiche erano dal custode.",
    );
  if (area === "diner" && dist(-3, 2) < 1.8 && !known("table"))
    return offer(
      "Carta carbone",
      "Un foglio strappato. Senza l’altra metà non sapevo a quale ordine appartenesse.",
    );
  if (
    area === "north" &&
    dist(-5, -5.7) < 2 &&
    !known("audit") &&
    !known("legacyRail")
  )
    return offer(
      "Varco · registri",
      "C’era un registro per ogni turno. Mi mancavano gli estremi del viaggio.",
    );
  if (area === "keeper" && !known("noTrain") && Math.abs(x) > 1.3)
    return offer(
      "Schedario del custode",
      "Effetti personali. Senza un rinvio non sapevo da quale scheda cominciare.",
    );
  if (
    area === "keeper" &&
    known("noTrain") &&
    !known("loss") &&
    dist(-3, 1.85) < 2
  )
    return offer(
      "Consultazioni",
      "Le consultazioni erano in ordine di referto. Prima volevo capire che cosa aveva scritto il medico.",
    );
  if (area === "archive" && !known("trail") && x > 1.3)
    return offer(
      "Faldoni",
      "Ogni allegato portava l’anno della pratica. Quale cercava Jim?",
    );
  if (
    area === "station" &&
    !known("audit") &&
    !known("legacyRail") &&
    Math.abs(x) > 1.4
  )
    return offer(
      "Archivio ferroviario",
      "Servivano gli estremi della pratica. Gli archivi erano lì accanto.",
    );
}
import { controlsPanel, guidance, settings } from "./guidance";
let assist = guidance();
import { workshop, town, pending, canCompare } from "./story";
import {
  sequence,
  letter,
  creditPage,
  endFrame,
  creditsTime,
  type Moment,
} from "./ending";
import { departure, safePosition } from "./world";
import { finalComparison, finalRevisions } from "./story";
import { finalDoors } from "./places";
import "@fontsource/anton/latin-400.css";
import "./style.css";
import { cfg, defaults, draw, presets } from "./render";
import { animate, clear, type Area } from "./world";
import * as audio from "./audio";
import {
  clues,
  known,
  history,
  record,
  restore,
  objective,
  journal,
  tabs,
  puzzle,
  railway,
  monologue,
  revisions,
  compare,
  phases,
  type Clue,
} from "./story";
import {
  outside,
  portals,
  reflections,
  names,
  doors,
  lines,
  signs,
} from "./places";
import cityMap from "../Bitter-Creek.svg?raw";
import { art } from "./art";

const opening = `Jim Sullivan era scomparso da undici giorni.

Undici giorni non sono molti, per un uomo che ha deciso di sparire. Sono un'eternità, per uno che spera ancora di essere trovato.

Jim era stato il mio collega. Un buon poliziotto, una volta.

Poi Margaret lo lasciò. Arrivarono il whisky, i debiti, le notti passate a parlare con uomini che sarebbe stato pagato per arrestare.

Tre giorni prima di Natale ricevetti una sua lettera.

Conteneva un indirizzo, il mio nome e sette parole.

Jack. Vieni da solo. Mi devi un favore.

Avrei dovuto bruciarla.`;
type Mode =
  | "title"
  | "intro"
  | "play"
  | "pause"
  | "book"
  | "exam"
  | "end"
  | "compare"
  | "truth"
  | "confirm"
  | "map"
  | "quiet"
  | "reflection"
  | "threshold"
  | "cinema"
  | "drive"
  | "credits"
  | "recap";
let mode: Mode = "title",
  area: Area = "street",
  x = 6.38,
  z = 5.28,
  cx = x,
  cz = z,
  angle = -2.3,
  phase = 0;
let current: Clue,
  fromBook = false,
  introAt = 0,
  lastTyped = 0,
  idle = 0,
  clock = 0,
  until = 0,
  line = "",
  hint = "",
  lastUI = "";
const main = document.querySelector("main")!,
  aside = document.querySelector("aside")!;
const keys = new Set<string>(),
  read = new Set<string>(),
  seenNotes = new Set<string>(),
  said = new Set<string>();
const slot = "snow-case-v2";
let tab = 0,
  index = 0,
  simulation = false,
  answerError = "",
  lastSave = 0;
let wrongChoice = -1;
function save(suspended = false) {
  if (!simulation)
    localStorage.setItem(
      slot,
      JSON.stringify({
        version: 5,
        exam:
          suspended && mode === "exam" ? { id: current.id, fromBook } : null,
        comparison:
          suspended && mode === "compare" && pending()
            ? {
                id: pending(),
                errors,
                wrongChoice,
                open: !!main.querySelector("details[open]"),
              }
            : null,
        cut: mode === "reflection" ? cut : null,
        cinema: mode === "cinema" ? shot.snapshot() : null,
        ride: mode === "drive" ? ride : null,
        quiet: mode === "quiet" ? { beat, elapsed, approach, returning } : null,
        panel: mode === "truth" || mode === "threshold" ? mode : null,
        completed: known("complete"),
        area,
        x,
        z,
        angle,
        history,
        read: [...read],
        seenNotes: [...seenNotes],
        said: [...said],
      }),
    );
}
const shot = sequence();
let ride = 0,
  afterZoom = 0,
  review = false;
const completed = () =>
  Boolean(JSON.parse(localStorage.getItem(slot) || "{}").completed);
function movie(which: Moment) {
  until = 0;
  shot.start(which);
  set("cinema");
  save();
}
function startDrive() {
  ride = 0;
  until = 0;
  angle = Math.PI;
  set("drive");
  save();
}
function endMenu() {
  simulation = false;
  review = false;
  approach = afterZoom = ride = 0;
  area = "street";
  x = cx = 6.38;
  z = cz = 5.28;
  angle = -2.3;
  tab = index = 0;
  until = 0;
  audio.volume(0.32);
  audio.ambience(area);
  set("title");
}
function lastScene(dt: number) {
  const words = shot.frame(dt);
  if (words !== undefined) {
    view(words ? '<div class="caption">' + words + "</div>" : "");
    return;
  }
  const id = shot.shot;
  record(id);

  audio.volume(1, 1.3);
  afterZoom = 1;
  set("play");
  save();
}
function recover() {
  if (known("complete")) return set("credits");
  if (known("letter") && !known("farewell")) {
    if (known("folded")) return movie("still");
    return examine(
      clues.find((c) => c.id === "letter")!,
      false,
    );
  }
  if (known("recognized") && !known("linked")) return movie("linked");
  if (known("signed") && !known("memory")) {
    if (known("recalled")) return movie("memory");
    return examine(
      clues.find((c) => c.id === "signed")!,
      false,
    );
  }
  if (known("ignition")) return startDrive();
  if (reflect()) return;
  set("play");
}
function resume() {
  const data = JSON.parse(localStorage.getItem(slot)!);
  simulation = false;
  area = data.area;
  [x, z] = safePosition(area, data.x, data.z);
  cx = x;
  cz = z;
  angle = data.angle;
  restore(
    (data.version ?? 2) < 5 && !data.history.includes("truth")
      ? data.history.filter((id: string) => id !== "compare")
      : data.history,
  );
  if (
    (data.version ?? 2) < 5 &&
    ["wire", "manifest", "gate", "rail", "crossing"].some(known)
  )
    record("legacyRail");
  read.clear();
  seenNotes.clear();
  said.clear();
  for (const key of data.seenNotes ?? []) seenNotes.add(key);
  data.read.forEach((s: string) => read.add(s));
  data.said.forEach((s: string) => said.add(s));
  audio.start();
  audio.ambience(area);
  // Match the mix at the service door and after the final fade on reload.
  audio.volume(
    data.ride >= 10 ? 0 : area === "service" && !known("farewell") ? 0.28 : 1,
  );
  if (data.cinema) {
    shot.resume(data.cinema);
    return set("cinema");
  }
  if (data.ride != null) {
    ride = data.ride;
    return set("drive");
  }
  if (data.quiet) {
    ({ beat, elapsed, approach, returning } = data.quiet);
    audio.hush(!returning);
    return set("quiet");
  }
  if (data.panel) return set(data.panel);
  const exam = clues.find((c) => c.id === data.exam?.id && c.discovered);
  if (exam) return examine(exam, !!data.exam.fromBook);
  const quiz = data.comparison;
  if (quiz && quiz.id === pending() && pending()) {
    // Restore feedback directly. Reopening a save must never submit a choice.
    const choice = quiz.wrongChoice;
    wrongChoice =
      Number.isInteger(choice) && puzzle().feedback[choice] ? choice : -1;
    errors =
      wrongChoice >= 0 && Number.isInteger(quiz.errors)
        ? Math.max(0, quiz.errors)
        : 0;
    answerError = errors ? wrongAnswer(wrongChoice) : "";
    set("compare");
    if (quiz.open) main.querySelector("details")?.setAttribute("open", "");
    return;
  }
  cut = data.cut ?? null;
  if (cut) return set("reflection");
  recover();
}
function fresh() {
  cut = null;
  noteUntil = 0;
  assist = guidance();
  simulation = false;
  review = false;
  lastSave = approach = ride = afterZoom = 0;
  lastTyped = 0;
  localStorage.removeItem(slot);
  restore([]);
  said.clear();
  read.clear();
  seenNotes.clear();
  area = "street";
  cx = x = 6.38;
  cz = z = 5.28;
  angle = -2.3;
  tab = index = 0;
  until = clock = 0;
  audio.start();
  audio.ambience(area);
  audio.volume(1);
  set("intro");
}
const updates = (c: Clue) => {
  const rev = (revisions as Record<string, string>)[c.id];
  return [
    ...(known("reckoning") && Object.hasOwn(finalRevisions, c.id)
      ? [
          {
            when: "reckoning",
            text: finalRevisions[c.id as keyof typeof finalRevisions],
          },
        ]
      : []),
    ...c.updates.filter((u) => known(u.when)),
    ...(rev && known("loss") ? [{ when: "loss", text: rev }] : []),
  ];
};
let beat = 0,
  elapsed = 0,
  approach = 0,
  returning = false;
function memorial() {
  beat = elapsed = approach = 0;
  returning = false;
  angle = Math.atan2(5.7 - x, -5.8 - z);
  audio.hush(true);
  set("quiet");
}
function advance(delta: number) {
  if (returning) return;
  if (beat + delta >= monologue.length) {
    returning = true;
    audio.hush(false);
    if (!known("loss")) {
      record("grave");

      save();
    }
  } else {
    beat = Math.max(0, beat + delta);
    elapsed = 0;
  }
}
function quiet(dt: number) {
  elapsed += dt;
  approach = Math.max(
    0,
    Math.min(1, approach + dt * (returning ? -0.46 : 0.14)),
  );
  if (returning && approach <= 0) {
    until = 0;
    set("play");
    if (!known("permit"))
      say(
        "Volevo sapere cos’altro aveva chiesto Jim al custode dopo aver letto quel referto.",
      );
    return;
  }
  const text = monologue[beat];
  if (
    !returning &&
    beat < monologue.length - 1 &&
    elapsed > (text ? Math.max(3.9, text.length / 16) : 2.7)
  )
    advance(1);
  view(
    `<div class="caption">${returning ? "" : monologue[beat]}</div>${returning ? "" : '<footer><button data-act="prev">[ ← ] Rileggi</button><button data-act="next">[ E ] ' + (beat === monologue.length - 1 ? "Riprendi" : "Avanti") + "</button></footer>"}`,
  );
}

const controls =
  "<span><kbd>WASD</kbd> Muoviti</span><span><kbd>E</kbd> Interagisci</span><span><kbd>TAB</kbd> Taccuino</span><span><kbd>M</kbd> Mappa</span><span><kbd>ESC</kbd> Pausa</span>";
const sound = () =>
  '<button class="sound" data-act="sound">[ ' +
  (audio.muted ? "×" : "♪") +
  " ] AUDIO " +
  (audio.muted ? "OFF" : "ON") +
  "</button>";
function view(html: string) {
  html = touchLabels(html);
  if (lastUI !== html) {
    main.innerHTML = lastUI = html;
  }
}
window.addEventListener("inputmodechange", () => {
  if (mode === "pause" || mode === "title") set(mode);
});
function set(m: Mode) {
  mode = m;
  const scene =
    m === "reflection" && cut
      ? cues.reflections[cut.i]
      : m === "cinema"
        ? cues[shot.shot]
        : m === "truth" || m === "quiet"
          ? cues[m]
          : m === "exam" && current.id === "letter" && !fromBook
            ? cues.letter
            : "";
  const shuffle =
    !review &&
    !known("letter") &&
    !known("farewell") &&
    !["title", "intro", "confirm", "drive", "credits", "recap"].includes(m);
  score(scene, shuffle);
  keys.clear();
  idle = 0;
  main.className = m;
  main.dataset.area = area;
  if (m === "cinema" || m === "drive") view("");
  if (m === "credits") view(creditPage());
  if (m === "title")
    view(
      `<section class="cover"><div class="eyebrow">BITTER CREEK &nbsp; / &nbsp; MONTANA</div><h1>THE SNOW<br>REMEMBERS</h1><div class="date">22 DICEMBRE 1937</div>${completed() ? '<button class="start" data-act="start">[ N ] NUOVA PARTITA</button><button class="new" data-act="recap">[ T ] TACCUINO</button><button class="new" data-act="credits">[ C ] TITOLI DI CODA</button>' : localStorage.getItem(slot) ? '<button class="start" data-act="resume"><b>▶</b> RIPRENDI</button><button class="new" data-act="start">[ N ] NUOVA PARTITA</button>' : '<button class="start" data-act="start"><b>▶</b> INIZIA L’INDAGINE</button>'}</section>${sound()}`,
    );
  if (m === "intro") {
    introAt = performance.now();
    view(
      '<article></article><button data-act="skip" class="sound">[ SPAZIO ] SALTA</button>',
    );
  }
  if (m === "pause")
    view(
      `<section class="panel"><small>THE SNOW REMEMBERS</small><h2>In pausa</h2><p>${controls}</p>${controlsPanel()}<button data-act="back">[ ESC ] Riprendi</button> ${sound()}</section>`,
    );
  if (m === "pause") showTrack();
  if (m === "confirm")
    view(
      '<section class="panel"><h2>Nuova partita?</h2><p>Il salvataggio attuale verrà sostituito.</p><footer><button data-act="cancel">[ ESC ] Annulla</button><button data-act="fresh">[ S ] Ricomincia</button></footer></section>',
    );
  if (m === "book") {
    const rows = journal(tab, index, read);
    if (index >= rows.list.length) index = 0;
    const revised = new Set(
      rows.list
        .filter((c) =>
          updates(c).some((u) => !seenNotes.has(c.id + ":" + u.when)),
        )
        .map((c) => c.id),
    );
    view(journal(tab, index, read, memories(), revised).html);
    main.querySelector(".list .active")?.scrollIntoView({ block: "nearest" });
    const list = main.querySelector(".list")!;
    if (tab === 2) list.scrollTop = list.scrollHeight;
  }
  if (m === "compare") view(compare(answerError));
  if (m === "truth")
    view(
      `<section class="panel"><small>J. MERCER &nbsp; / &nbsp; RETTIFICA</small><h2>L’uomo che credevamo di conoscere</h2><p>Tre vaglia, tre fonti. Il magazziniere aveva salvato il verbale. La centralinista aveva copiato il registro. L’agente di notte aveva accettato di firmare.</p><p>Jim li pagava di tasca propria per ottenere le prove. Non era sul libro paga dei poliziotti corrotti. Stava indagando su di loro.</p><p>Questo non cancellava il whisky. Né le notti che avevo passato a raccoglierlo dal pavimento.</p><blockquote>Avevo passato metà della mia vita a riconoscere le bugie degli altri uomini. A quanto pare, mi ero affezionato troppo alle mie.</blockquote><button data-act="back">[ ESC ] Torna all’indagine</button></section>`,
    );
  if (m === "exam") {
    const c = current;
    if (c.id === "letter") return view(letter(c, fromBook));
    view(
      `<section class="panel file"><small>FASCICOLO SULLIVAN &nbsp; / &nbsp; ${c.type.toUpperCase()} &nbsp; ${String(clues.indexOf(c) + 1).padStart(2, "0")}</small><h2>${c.title}</h2><div class="evidence"><pre>${art[c.id] ?? art.ticket}</pre><div>${c.content}</div></div><blockquote>“${observation(c)}”</blockquote>${read.has(c.id) ? "<p>" + c.detail + "</p>" : ""}${updates(
        c,
      )
        .map((u) => "<p>+ " + u.text + "</p>")
        .join(
          "",
        )}<footer><button data-act="back">[ ESC ] ${fromBook ? "Taccuino" : "Chiudi"}</button><button data-act="detail">[ E ] ${read.has(c.id) ? "Indietro" : "Approfondisci"}</button></footer></section>`,
    );
  }
  if (m === "map") {
    const northPos: Partial<Record<Area, number[]>> = {
      north: [x, z],
      depot: [19, -8],
      study: [19, -8],
      service: [19, -8],
      archive: [9, -8],
      station: [0, -8],
      keeper: [-19, -9],
      yard: [-16 + x * 0.38, -8 + z * 0.35],
    };
    const pos = northPos[area];
    const px = pos
      ? 695 + pos[0] * 22
      : ["works", "parts", "garage", "office"].includes(area)
        ? 980
        : area === "street"
          ? 170 + x * 15
          : 170 + (doors.find((d) => d[1] === area)?.[0] ?? 46) * 15;
    const pz = pos ? 216 + pos[1] * 9 : area === "street" ? 475 + z * 13 : 440;
    const marker =
      '<circle cx="' +
      px +
      '" cy="' +
      pz +
      '" r="13" fill="#e0b371" stroke="#181714" stroke-width="4"/>';
    view(
      '<section class="panel mapview">' +
        cityMap.replace("</svg>", marker + "</svg>") +
        '<footer><button data-act="back">[ M ] Chiudi</button><small>● POSIZIONE ATTUALE</small></footer></section>',
    );
  }
  if (m === "reflection" && cut) view(shotPage(cut.i, cut.n));
  if (m === "threshold")
    view(
      '<section class="last"><small>DEPOSITO MUNICIPALE &nbsp; / &nbsp; 22 XII 1937</small><blockquote>Per la prima volta da quando ero arrivato, avevo paura di trovare Jim.</blockquote><footer>INGRESSO EST <button data-act="back">[ E ] Entra</button></footer></section>',
    );
  if (m === "end")
    view(
      `<section class="panel"><small>BITTER CREEK &nbsp; / &nbsp; 22 XII 1937</small><h2>1932</h2><p>L’ultima richiesta di Jim riguardava un fascicolo del 1932. Trasferito anni prima negli archivi municipali.</p><p>Mi copiai sul polso l’anno e la data del trasferimento. Il foglio tornò al suo posto, fra le pratiche di uomini che nessuno cercava più.</p><footer><small>NORTH AVENUE</small><button data-act="back">[ ESC ] Continua a esplorare</button></footer></section>`,
    );
  if (m === "play") {
    hint = nearby()?.label || "";
    hud();
  }
}
function hud() {
  if (known("farewell") || area === "service") {
    const goal = known("farewell")
      ? '<div class="mission">PORTA LA VERITÀ FUORI DA BITTER CREEK.</div>'
      : "";
    return view(
      goal + (hint ? '<div class="hint"><kbd>E</kbd> ' + hint + "</div>" : ""),
    );
  }
  if (
    settings.interval &&
    known("memory") &&
    !known("reckoning") &&
    area === "study"
  )
    return view(
      '<div class="hint"><kbd>TAB</kbd> poi <kbd>C</kbd> Confronta i documenti</div>',
    );

  view(
    ` ${clock < noteUntil && !known("signed") ? '<div class="annotation">◆ Nuova annotazione · TAB</div>' : ""}<header><strong>${simulation ? "F2 · " : ""}${area === "street" && z < 0 ? (x > 50 ? "Vicolo del torchio" : "North Avenue") : area === "street" && z > 11 ? "Parcheggio" : names[area]}</strong><small>BITTER CREEK &nbsp; / &nbsp; MT</small></header><div class="guide">${controls}</div>${hint ? '<div class="hint"><kbd>E</kbd> ' + hint + "</div>" : ""}${clock < until ? '<div class="sub">' + line + "</div>" : ""}`,
  );
}
function say(s: string, once = false) {
  if (once && said.has(s)) return;
  said.add(s);
  line = s;
  until = clock + Math.max(5, s.length / 16);
}
const dist = (a: number, b: number) => Math.hypot(x - a, z - b);
function nearby() {
  const homebound = known("carry");
  for (const [from, pz, to, label, tz, required] of finalDoors) {
    if (area !== from || dist(0, pz) > 1.42) continue;
    if (required && !known(required))
      return { label, run: () => say(objective()) };
    return { label, run: () => enter(to, to === "north" ? 19 : 0, tz) };
  }
  if (
    homebound &&
    area === "street" &&
    Math.hypot(
      Math.max(0, Math.abs(x - 2.6) - 2.68),
      Math.max(0, Math.abs(z - 5.45) - 1.05),
    ) < 1.32
  )
    return {
      label: "Parti",
      run: () => {
        record("ignition");
        startDrive();
      },
    };
  if (homebound && area === "street") return;
  if (homebound && area === "north") {
    if (dist(0, 5.6) < 2.06)
      return { label: "Main Street", run: () => enter("street", 35, -8.56) };
    return;
  }

  for (const [from, px, pz, to, label, tx, tz] of portals)
    if (area === from && dist(px, pz) < 1.94)
      return { label, run: () => enter(to, tx, tz) };
  if (area === "yard" && dist(5.7, -5.8) < 1.94 && known("identity"))
    return {
      label: known("loss") ? "C–14 · Rileggi" : "C–14 · Referto",
      run: memorial,
    };
  if (area === "north" && dist(19, -8) < 2.13)
    return {
      label: "Deposito municipale",
      run: () => {
        if (!known("permit"))
          return say("Il portone era chiuso. Serviva un permesso municipale.");
        if (known("threshold")) return enter("depot");
        record("outside");
        save();
        set("threshold");
      },
    };

  const early = context();
  if (early) return early;
  if (area === "hotel" && dist(3.55, 1.96) < 1.55)
    return { label: "Scale · secondo piano", run: () => enter("hall") };
  if (area === "hall" && dist(3, -3.6) < 1.95)
    return {
      label: "Camera 207",
      run: () =>
        known("key")
          ? enter("suite")
          : say(
              "Chiusa. Una targhetta rimandava alle autorizzazioni della reception.",
            ),
    };
  if (area === "street") {
    for (const [px, pz, label, msg] of signs)
      if (dist(px, pz) < 1.65) return { label, run: () => say(msg) };
    for (const [px, to, label] of doors)
      if (dist(px, 0) < 2.06)
        return {
          label,
          run: () =>
            to === "police" && !known("badge")
              ? say(
                  "Ingresso di servizio. Jim doveva tenere una chiave al 114.",
                )
              : enter(to),
        };
  }
  if (area === "archive" && !known("trail") && dist(-3, -2.5) < 2.2)
    return {
      label: "Indice delle pratiche",
      run: () =>
        say(
          "Le pratiche trasferite erano in ordine di protocollo. Avrei trovato l’anno negli schedari del distretto.",
        ),
    };
  if (
    area === "station" &&
    !known("audit") &&
    !known("legacyRail") &&
    dist(0, -2) < 2
  )
    return {
      label: "Orari arretrati",
      run: () =>
        say(
          "Partenze di ogni anno. Mi serviva una data. Gli uffici comunali erano qui accanto.",
        ),
    };
  if (area === "police" && dist(-3.52, -2.7) < 1.8 && !known("truth"))
    return {
      label: "Archivio · richieste",
      run: () =>
        say(
          "Richieste del personale, in ordine di matricola. Prima dovevo capire da che parte stava Jim.",
        ),
    };

  const c = clues
    .filter(
      (c) =>
        c.area === area &&
        c.requires.every(
          (id) => known(id) || (id === "audit" && known("legacyRail")),
        ) &&
        dist(c.x, c.z) <
          ([
            "press",
            "police",
            "hotel",
            "suite",
            "archive",
            "station",
            "keeper",
            "garage",
            "office",
            "parts",
            "works",
            "study",
            "service",
            "depot",
          ].includes(c.area)
            ? 2.15
            : 1.9),
    )
    .sort(
      (a, b) =>
        Number(a.discovered) - Number(b.discovered) ||
        (area === "archive"
          ? Number(["pencil", "evening"].includes(a.id)) -
            Number(["pencil", "evening"].includes(b.id))
          : 0) ||
        dist(a.x, a.z) - dist(b.x, b.z) ||
        history.indexOf(b.id) - history.indexOf(a.id),
    )[0];
  if (c)
    return {
      label:
        c.id === "letter"
          ? "Jim"
          : c.id === "bundle" && !known("carry")
            ? "Raccogli la cartella"
            : c.title,
      run: () => examine(c, false),
    };
  if (
    [
      "depot",
      "study",
      "service",
      "works",
      "parts",
      "garage",
      "office",
    ].includes(area)
  )
    return;
  if (["north", "yard", "keeper", "station", "archive"].includes(area)) return;
  if (area !== "street") {
    if (dist(0, 3.8) < 1.6)
      return area === "suite"
        ? { label: "Corridoio", run: () => enter("hall") }
        : area === "hall"
          ? { label: "Scendi alla reception", run: () => enter("hotel") }
          : { label: "Torna in strada", run: () => enter("street") };
    if (area === "diner" && dist(3, 2) < 1.9)
      return {
        label: "Tavolo quattro",
        run: () =>
          say("Un orario degli autobus. La carta porta una macchia di caffè."),
      };
    return;
  }
  if (
    Math.hypot(
      Math.max(0, Math.abs(x - 2.6) - 2.68),
      Math.max(0, Math.abs(z - 5.45) - 1.05),
    ) < 1.28
  )
    return {
      label: "Automobile · Lettera",
      run: () =>
        say(
          "«Jack. Vieni da solo. Mi devi un favore.»  —  Jim Sullivan, 114 Main Street. La casa a sinistra del diner.",
        ),
    };
}
function enter(a: Area, tx?: number, tz?: number) {
  const prev = area;
  afterZoom = 0;
  if (a === "depot" && known("threshold")) record("inside");
  if (a === "service") audio.volume(0.28);
  else if (prev === "service") audio.volume(1);

  if (mode === "quiet") {
    audio.hush(false);
    approach = 0;
  }
  const px = doors.find((d) => d[1] === area)?.[0] ?? 6.38;
  x = cx = a === "street" ? px : 0;
  z = cz = a === "street" ? 1.66 : 3.24;
  if (area === "suite" && a === "hall") {
    x = cx = 3;
    z = cz = -2.45;
  }
  if (tx !== undefined && tz !== undefined) {
    x = cx = tx;
    z = cz = tz;
  }
  area = a;
  angle = a === "street" ? 0 : Math.PI;
  save();
  if (!known("farewell") && (!outside(prev) || !outside(a)))
    audio.effect("door");
  audio.ambience(a);
  until = 0;
  set("play");
  if (known("farewell")) return;
  if (
    lines[a] &&
    !(a === "police" && known("freight") && known("reports") && !known("seal"))
  )
    say(lines[a]!, true);
  if (a === "home" && known("duplicates") && !known("blotter")) {
    say(
      "I venerdì di Blackwell. Avevo già visto quelle date, fra i vaglia di Jim.",
      true,
    );
    return;
  }
  if (
    a === "police" &&
    known("freight") &&
    known("reports") &&
    !known("seal")
  ) {
    say(
      "Dovevo verificare i sigilli. Avevo letto il verbale da un lato solo.",
      true,
    );
    return;
  }
  if (a === "home")
    say(
      "La serratura non aveva opposto resistenza. La radio era ancora accesa.",
      true,
    );
  if (a === "diner")
    say("La porta era aperta. Dietro il banco, nemmeno un grembiule.", true);
}
function examine(c: Clue, book: boolean) {
  if (!c.discovered) {
    noteUntil = clock + 4;
    until = 0;
  }
  record(c.id);
  for (const u of updates(c)) seenNotes.add(c.id + ":" + u.when);
  if (c.id === "letter") read.add(c.id);
  if (["blotter", "seal"].includes(c.id)) until = 0;
  save();
  current = c;
  fromBook = book;
  set("exam");
}
function wrongAnswer(choice: number) {
  return (
    puzzle().feedback[choice] + (errors > 1 ? " " + feedback[pending()] : "")
  );
}
function act(a: string) {
  if (a === "nextSong") return nextSong();
  if (mode === "reflection") return advanceCut(a === "next" ? 1 : 99);
  if (mode === "exam" && a === "back" && reflect()) return;
  if (a === "menu") {
    audio.start();
    return endMenu();
  }
  if (a === "credits") {
    audio.start();
    audio.volume(0);
    return set("credits");
  }
  if (a === "recap") {
    resume();
    review = true;
    tab = index = 0;
    return set("book");
  }
  if (mode === "threshold" && a === "back") return enter("depot");
  if (mode === "book" && review && a === "back") return endMenu();
  if (mode === "exam" && a === "back" && !fromBook) {
    if (current.id === "signed" && !known("memory")) {
      record("recalled");
      return movie("memory");
    }
    if (current.id === "letter" && !known("farewell")) {
      record("folded");
      return movie("still");
    }
  }

  if (mode === "quiet") {
    advance(a === "prev" ? -1 : 1);
    return;
  }
  if (a === "sound") {
    audio.toggle();
    set(mode);
    return;
  }
  if (a === "resume") return resume();
  if (a === "fresh") return fresh();
  if (a === "cancel") return set("title");
  if (a === "start")
    return localStorage.getItem(slot) ? set("confirm") : fresh();
  if (a === "compare") {
    answerError = "";
    errors = 0;
    if (canCompare()) set("compare");
    return;
  }
  if (a.startsWith("answer")) {
    const i = Number(a.slice(-1));
    if (known("reckoning")) return set("book");
    if (i === puzzle().answer) {
      if (workshop() || town()) {
        record(workshop() ? "traced" : "verified");
        save();
        noteUntil = clock + 4;
        if (!reflect()) {
          set("play");
          say(
            known("risk")
              ? thoughts.risk.thought
              : "La fattura era falsa. Sullo scarico, ancora nessuna firma.",
          );
        }
        return;
      }
      if (finalComparison()) {
        record("recognized");
        return movie("linked");
      }
      if (railway()) {
        record("checked");
        save();
        if (!reflect()) set("play");
        return;
      }
      record("solved");
      save();
      set("truth");
    } else {
      wrongChoice = i;
      errors++;
      answerError = wrongAnswer(i);
      set("compare");
    }
    return;
  }
  if (/^tab\d+$/.test(a)) {
    tab = Number(a.slice(3));
    index = 0;
    return set("book");
  }
  if (a === "back" && mode === "compare") return set("book");
  if (a === "back" && mode === "exam" && current.id === "transfer" && !fromBook)
    return set("end");
  if (mode === "intro" && a === "skip") {
    save();
    set("play");
    say("114 Main Street. La casa di Jim era a sinistra del diner.");
  } else if (a === "back")
    set(
      mode === "exam" && fromBook ? "book" : mode === "play" ? "pause" : "play",
    );
  else if (mode === "exam" && a === "detail") {
    if (read.has(current.id)) act("back");
    else {
      read.add(current.id);
      save();
      set("exam");
    }
  } else if (mode === "book") {
    const c = clues.find((c) => c.id === a && c.discovered);
    if (c) examine(c, true);
  }
}
main.onclick = (e) => {
  const a = (e.target as HTMLElement).closest("button")?.dataset.act;
  if (a) act(a);
};
main.oninput = (e) => {
  const input = e.target as HTMLInputElement;
  const key = input.dataset.pref as keyof typeof settings;
  if (!key) return;
  settings[key] = Number(input.value);
  localStorage.setItem("snow-mix", JSON.stringify(settings));
  assist = guidance();
  audio.mix();
};
window.onkeydown = (e) => {
  const k = e.code;
  if (k === "F2") {
    e.preventDefault();
    if (!e.repeat) {
      aside.hidden = !aside.hidden;
      keys.clear();
      if (aside.hidden) (document.activeElement as HTMLElement)?.blur();
    }
    return;
  }
  if (!aside.hidden && k === "Escape") {
    aside.hidden = true;
    return;
  }
  if (
    !aside.hidden &&
    aside.contains(e.target as Node) &&
    e.target instanceof HTMLInputElement &&
    e.target.type === "text"
  )
    return;
  if (
    mode === "pause" &&
    k !== "Escape" &&
    (e.target as HTMLElement).dataset.pref
  )
    return;
  if (k === "Tab" || k === "Space") e.preventDefault();
  if (e.repeat) return;
  if (mode === "reflection") {
    if (["Space", "Escape"].includes(k)) advanceCut(99);
    else if (k === "ArrowLeft") advanceCut(-1);
    else if (["ArrowRight", "Enter", "KeyE"].includes(k)) advanceCut(1);
    return;
  }
  if (mode === "cinema") {
    if (k === "ArrowLeft") shot.turn(-1);
    else if (["KeyE", "Space", "Enter", "ArrowRight"].includes(k)) shot.turn(1);
    return;
  }
  if (mode === "drive") return;
  if (mode === "credits") {
    if (["Escape", "Enter", "Space"].includes(k)) act("menu");
    return;
  }
  if (mode === "threshold") {
    if (["Enter", "KeyE", "Escape"].includes(k)) act("back");
    return;
  }
  if (mode === "exam" && current.id === "letter") {
    if (["Escape", "KeyE", "Enter", "Space", "Tab"].includes(k)) act("back");
    else if (k === "ArrowDown" || k === "ArrowUp")
      main.querySelector(".letter")?.scrollBy(0, k === "ArrowDown" ? 80 : -80);
    return;
  }
  if (
    mode === "exam" &&
    !fromBook &&
    k === "Tab" &&
    (["signed", "transfer"].includes(current.id) || nextCut() >= 0)
  ) {
    act("back");
    return;
  }
  if (mode === "book" && review && k === "Tab") {
    act("back");
    return;
  }
  if (mode === "quiet") {
    if (["KeyE", "Space", "Enter", "ArrowRight"].includes(k)) advance(1);
    if (k === "ArrowLeft") advance(-1);
    return;
  }
  if (mode === "title") {
    if (completed()) {
      if (k === "KeyT") act("recap");
      else if (k === "KeyC") act("credits");
      else if (["Enter", "Space", "KeyN"].includes(k)) act("start");
      return;
    }
    if (k === "KeyN") act("start");
    else if (k === "Enter" || k === "Space")
      act(localStorage.getItem(slot) ? "resume" : "start");
    return;
  }
  if (mode === "intro") {
    if (["Space", "Escape", "Enter"].includes(k)) act("skip");
    return;
  }
  if (mode === "confirm") {
    if (k === "KeyS") act("fresh");
    if (k === "Escape") act("cancel");
    return;
  }
  if (k === "KeyM" && (mode === "map" || mode === "play"))
    return set(mode === "map" ? "play" : "map");
  if (mode === "compare" && k === "KeyV") {
    const original = main.querySelector("details")!;
    original.open = !original.open;
    if (original.open) original.scrollIntoView({ block: "nearest" });
    else main.querySelector(".panel")!.scrollTop = 0;
    return;
  }
  if (mode === "compare" && ["ArrowUp", "ArrowDown"].includes(k)) {
    e.preventDefault();
    main
      .querySelector(
        main.querySelector("details[open]") ? "details .matrix" : ".synopsis",
      )
      ?.scrollBy(0, k === "ArrowUp" ? -72 : 72);
    return;
  }
  if (mode === "compare" && /^Digit[123]$/.test(k))
    return act("answer" + (+k.slice(-1) - 1));
  if (mode === "book") {
    const { list } = journal(tab, index, read);
    if (k === "KeyC" && canCompare()) return act("compare");
    if (k === "ArrowRight" || k === "ArrowLeft")
      return act(
        "tab" +
          ((tab + tabs.length + (k === "ArrowRight" ? 1 : -1)) % tabs.length),
      );
    if (k === "ArrowDown" || k === "ArrowUp") {
      e.preventDefault();
      const delta = k === "ArrowDown" ? 1 : -1;
      if (tab === 0 && list.length) {
        index = (index + delta + list.length) % list.length;
        set("book");
      } else main.querySelector(".list")!.scrollBy(0, delta * 75);
      return;
    }
    if (tab === 0 && (k === "KeyE" || k === "Enter") && list[index])
      return examine(list[index], true);
  }
  if (k === "Escape") act("back");
  else if (k === "Tab" && mode !== "pause")
    set(mode === "book" ? "play" : "book");
  else if (mode === "play") {
    if (k === "KeyE") nearby()?.run();
    else keys.add(k);
  } else if (mode === "exam" && k === "KeyE") act("detail");
  else if (mode === "book" && k.startsWith("Digit")) {
    const c = journal(tab, index, read).list[+k.slice(-1) - 1];
    if (c) examine(c, true);
  }
};
window.onkeyup = (e) => keys.delete(e.code);
window.onblur = () => {
  keys.clear();
  if (mode === "play") {
    save();
    set("pause");
  }
};
function move(dt: number) {
  const held = (s: string) => Number(keys.has("Key" + s));
  const dx = held("D") - held("A"),
    dz = held("S") - held("W"),
    n = Math.hypot(dx, dz);
  clock += dt;
  if (clock - lastSave > 1) {
    save();
    lastSave = clock;
  }
  idle = n ? 0 : idle + dt;
  let moved = false;
  if (n) {
    const vx = (dx * 0.86 + dz * 0.51) / n,
      vz = (dz * 0.86 - dx * 0.51) / n;
    angle = Math.atan2(vx, vz);
    const ox = x,
      oz = z,
      step = dt * cfg.speed;
    const nSteps = Math.ceil(step / 0.12);
    for (let i = 0; i < nSteps; i++) {
      const ax = (vx * step) / nSteps,
        az = (vz * step) / nSteps;
      if (clear(area, x + ax, z)) x += ax;
      if (clear(area, x, z + az)) z += az;
    }
    moved = x !== ox || z !== oz;
    const prev = Math.floor(phase / Math.PI);
    phase += (Math.hypot(x - ox, z - oz) * Math.PI) / 0.96;
    if (Math.floor(phase / Math.PI) > prev)
      audio.effect(outside(area) ? "snow" : "wood");
  }
  const suggestion = assist(dt, clock >= until && !approach, said);
  if (suggestion) say(suggestion);
  if (
    clock >= until &&
    !known("farewell") &&
    area !== "service" &&
    area !== "study" &&
    area !== "depot"
  ) {
    const memory = reflections.find(([u]) => dist(u, 1) < 4);
    if (area === "street" && known("loss") && memory) say(memory[1], true);
    else if (area === "north" && dist(0, -6) < 6.6)
      say(
        "Le stazioni erano posti strani. La gente ci veniva per ricominciare o per fuggire. A volte non faceva molta differenza.",
        true,
      );
    else if (area === "street" && dist(24, 1) < 5)
      say("La luce al distretto era accesa. Conoscevo quel trucco.", true);
    else if (area === "street" && dist(0, 1) < 3)
      say("Centoquattordici. Nemmeno una traccia sulla veranda.", true);
    else if (idle > 12)
      say(
        area === "street"
          ? "La neve cadeva senza fare domande. Cominciavo a invidiarla."
          : "Rimasi in ascolto. Il silenzio si prese tutto il tempo che voleva.",
        true,
      );
  }
  hint = nearby()?.label || "";
  hud();
  return n > 0 && moved;
}
const stats = document.createElement("div");
function debug() {
  aside.innerHTML = "<small>F2 &nbsp; / &nbsp; REGIA</small>";
  aside.append(stats);
  for (const [name, preset] of Object.entries(presets)) {
    const b = document.createElement("button");
    b.textContent = name;
    aside.append(b);
    b.onclick = () => {
      Object.assign(cfg, preset);
      debug();
    };
  }
  function menu(label: string, values: string[], choose: (i: number) => void) {
    const sel = document.createElement("select");
    sel.add(new Option(label, ""));
    values.forEach((v, i) => sel.add(new Option(v, String(i))));
    aside.append(sel);
    sel.onchange = () => {
      if (sel.value === "") return;
      if (!simulation && mode === "play") save();
      simulation = true;
      audio.start();
      choose(+sel.value);
      sel.selectedIndex = 0;
      sel.blur();
    };
  }
  menu("Teletrasporto", Object.values(names), (i) => {
    area = "street";
    enter((Object.keys(names) as Area[])[i]);
  });
  menu(
    "Simula fase",
    phases.map((p) => p.title),
    (i) => {
      restore(phases.slice(0, i + 1).flatMap((p) => p.ids));
      read.clear();
      seenNotes.clear();
      cut = null;
      said.clear();
      area = "street";
      approach = afterZoom = 0;
      audio.volume(1);
      if (i >= 12) {
        const rooms: Area[] = [
          "depot",
          "study",
          "study",
          "study",
          "study",
          "study",
          "service",
          "service",
          "service",
          "north",
          "street",
          "street",
        ];
        enter(
          rooms[i - 12],
          i === 21 ? 19 : i >= 22 ? 3 : i >= 18 ? -1.26 : 0,
          i === 21 ? -6.34 : i >= 22 ? 3.92 : -1.22,
        );
        if (i === 14) movie("memory");
        if (i === 15) {
          answerError = "";
          set("compare");
        }
        if (i === 16) movie("linked");
        if (i === 19)
          examine(
            clues.find((c) => c.id === "letter")!,
            false,
          );
        if (i === 20) movie("still");
        if (i === 22) startDrive();
        if (i === 23) set("credits");
        return;
      }
      const destination = (
        [
          "street",
          "police",
          "hotel",
          "press",
          "police",
          "north",
          "station",
          "station",
          "keeper",
          "yard",
          "keeper",
          "north",
        ] as Area[]
      )[i];
      if (i === 9) enter("yard", 5, -4.43);
      else if (i === 11) enter("north", 19, -6.2);
      else enter(destination);
    },
  );
  const exit = document.createElement("button");
  exit.textContent = "Esci dalla simulazione";
  exit.onclick = () => {
    if (simulation) location.reload();
  };
  aside.append(exit);

  const ranges: Partial<Record<keyof typeof cfg, number[]>> = {
    size: [3, 16, 1],
    contrast: [0.5, 2, 0.05],
    brightness: [0.4, 2, 0.05],
    snow: [0, 2, 0.05],
    fog: [0, 0.25, 0.005],
    lights: [0.1, 3, 0.1],
    zoom: [0.6, 2, 0.05],
    tilt: [18, 68, 1],
    speed: [1, 7, 0.1],
    shoulder: [0, 1, 0.05],
    stable: [0, 1, 0.05],
    local: [0, 0.6, 0.02],
    occlusion: [0, 1, 0.05],
  };
  for (const key of Object.keys(defaults) as (keyof typeof cfg)[]) {
    const row = document.createElement("label"),
      input = document.createElement("input"),
      out = document.createElement("output");
    row.append(key, input, out);
    aside.append(row);
    const range = ranges[key];
    if (range) {
      input.type = "range";
      [input.min, input.max, input.step] = range.map(String);
      out.value = String(cfg[key]);
    } else input.type = key === "ascii" ? "checkbox" : "text";
    input.value = String(cfg[key]);
    input.checked = cfg.ascii;
    input.oninput = () => {
      if (key === "ascii") cfg.ascii = input.checked;
      else if (key === "set")
        cfg.set = input.value.slice(0, 128) || defaults.set;
      else {
        cfg[key] = +input.value;
        out.value = input.value;
      }
    };
  }
  for (const name of ["Salva", "JSON", "Reset"]) {
    const b = document.createElement("button");
    b.textContent = name;
    aside.append(b);
    b.onclick = () => {
      if (name === "Salva") {
        localStorage.setItem("noir-v1", JSON.stringify(cfg));
        b.textContent = "Salvato";
      }
      if (name === "Reset") {
        Object.assign(cfg, defaults);
        localStorage.removeItem("noir-v1");
        debug();
      }
      if (name === "JSON") {
        const a = document.createElement("a");
        a.download = "bitter-creek.json";
        a.href =
          "data:application/json," +
          encodeURIComponent(JSON.stringify(cfg, null, 2));
        a.click();
      }
    };
  }
}
let previous = performance.now(),
  frames = 0,
  sample = previous;
function frame(t: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.09, (t - previous) / 1000);
  previous = t;
  if (mode === "intro") {
    const i = Math.floor((t - introAt) / 43);
    if (i >= 0 && i !== lastTyped) {
      main.querySelector("article")!.textContent = opening.slice(0, i);
      main.querySelector("article")!.scrollTop =
        main.querySelector("article")!.scrollHeight;
      if (i < opening.length && i % 2 === 0) audio.effect("key");
      lastTyped = i;
    }
    if (i > opening.length + 65) act("skip");
    return;
  }
  if (mode === "reflection" && cut) {
    cut.time += dt;
    const c = cuts[cut.i];
    if (cut.time >= c.seconds / c.lines.length) advanceCut(1);
  }
  if (mode === "credits") return;
  if (mode === "cinema") lastScene(dt);
  else afterZoom = Math.max(0, afterZoom - dt * 0.42);
  if (mode === "drive") {
    const before = ride;
    ride += dt;
    if (before < 2.66 && ride >= 2.66) audio.effect("door");
    if (before < 3.52 && ride >= 3.52) audio.engine();
    if (before < 10 && ride >= 10) audio.volume(0, 0.84);
    if (ride >= creditsTime) {
      record("departed");
      save();
      set("credits");
      return;
    }
    view(endFrame(ride));
  }
  if (mode === "quiet") quiet(dt);
  const title = mode === "title",
    walking = mode === "play" && move(dt);
  cx += (x - cx) * (1 - Math.exp(-7 * dt));
  cz += (z - cz) * (1 - Math.exp(-7 * dt));
  animate(
    area,
    x,
    z,
    angle,
    phase,
    walking || false,
    t / 1000,
    mode === "play",
  );
  stats.dataset.position = [x, z].join(",");
  departure(mode === "drive" ? ride : -1);
  const driving = mode === "drive" && ride >= 2.56;
  const zoom = mode === "cinema" ? shot.zoom : afterZoom;
  const still = shot.shot === "still";
  const focus = approach * approach * (3 - 2 * approach);
  const span = ["depot", "garage", "works"].includes(area)
    ? 11.85
    : area === "north"
      ? 12.5
      : outside(area)
        ? 11.7
        : 9.4;
  const r = draw(
    title
      ? 1.32
      : driving
        ? 4.6
        : cx +
          zoom * ((still ? -2.5 : -3) - cx) * 0.46 +
          focus * (5.68 - cx) * 0.54,
    title
      ? 3.4
      : driving
        ? 3.42
        : cz -
          zoom * (still ? -0.53 : -0.27) -
          (area === "depot"
            ? 3.44
            : area === "north"
              ? 3.5
              : outside(area)
                ? 1.42
                : 2.55) +
          focus * (-5.8 - cz) * 0.4,
    title ? 10 : span - 4.9 * focus - zoom * (still ? 3.95 : 2.4),
    !outside(area),
    t / 1000,
    title,
    area === "north",
  );
  frames++;
  if (t - sample > 600) {
    stats.textContent =
      Math.round((frames * 1000) / (t - sample)) +
      " FPS / " +
      r.calls +
      " draw / " +
      r.triangles +
      " tris";
    sample = t;
    frames = 0;
  }
}
function suspend() {
  keys.clear();
  if (!review && !["intro", "confirm", "title", "credits"].includes(mode))
    save(true);
}
window.addEventListener("pagehide", suspend);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) suspend();
});
debug();
set("title");
requestAnimationFrame(frame);
