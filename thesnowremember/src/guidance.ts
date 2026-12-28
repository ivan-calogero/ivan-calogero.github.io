import { known, activeLead, thoughts, pending, history } from "./story";
export const settings = {
  interval: 105,
  effects: 100,
  music: 40,
  ...JSON.parse(localStorage.getItem("snow-mix") || "{}"),
} as { interval: number; effects: number; music: number };
export function controlsPanel() {
  return `<div class="preferences"><label>Aiuti investigativi <select data-pref="interval">${[
    [105, "Normali · 105 s"],
    [60, "Frequenti · 60 s"],
    [180, "Rari · 180 s"],
    [0, "Disattivati"],
  ]
    .map(
      ([n, label]) =>
        `<option value="${n}" ${settings.interval === n ? "selected" : ""}>${label}</option>`,
    )
    .join(
      "",
    )}</select></label>${(["effects", "music"] as const).map((k) => `<label>${k === "music" ? "Musica" : "Ambiente ed effetti"} <input data-pref="${k}" type="range" min="0" max="100" value="${settings[k]}"></label>`).join("")}<small id="playing-track"></small><button data-act="nextSong">Brano successivo  ›</button></div>`;
}
export function guidance() {
  let elapsed = 0,
    progress = "",
    stage = 0;
  return function tick(dt: number, free: boolean, said: Set<string>) {
    if (!settings.interval || known("signed")) return;
    // A personal keepsake alone does not close an investigative question.
    const checkpoint = history.filter(
      (id) =>
        ![
          "whisky",
          "photo",
          "recruits",
          "evening",
          "pencil",
          "wishes",
          "tin",
          "wage",
          "parcel",
        ].includes(id),
    ).length;
    const topic = checkpoint + ":" + pending();
    if (progress !== topic) {
      progress = topic;
      elapsed = stage = 0;
    }
    if (!free) return;
    elapsed += dt;
    const q = pending();
    if (q && elapsed > 1.3 && !said.has("intuition:" + q)) {
      said.add("intuition:" + q);
      elapsed = 0;
      return thoughts[q].thought + "  [TAB → C]";
    }
    if (elapsed < settings.interval || stage >= 2) return;
    elapsed = 0;
    const a = activeLead();
    if (stage++ === 0)
      return q
        ? "Avevo già tutto sul taccuino. Dovevo accostare le carte.  [TAB]"
        : a.reminder + "  [TAB]";
    return q
      ? "Nel taccuino posso confrontare i documenti.  [TAB → C]"
      : a.explicit + "  [TAB]";
  };
}
