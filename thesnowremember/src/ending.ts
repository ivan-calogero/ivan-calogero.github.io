import credits from "./credits.json";
import { sequences, type Clue } from "./story";
import * as audio from "./audio";

export type Moment = keyof typeof sequences;
const lengths = {
  memory: [3, 3, 6, 3.8, 3.7, 2.9, 2.4, 4.3],
  linked: [4.6, 4.5, 4, 4.8],
  still: [2.1, 5.6, 7, 5],
};
export function sequence() {
  let name: Moment = "memory",
    index = 0,
    time = 0,
    total = 0;
  return {
    start(what: Moment) {
      name = what;
      index = time = total = 0;
      audio.volume(what === "linked" ? 0.025 : 0.16, 1.35);
    },
    snapshot() {
      return { name, index, time, total };
    },
    resume(state: {
      name: Moment;
      index: number;
      time: number;
      total: number;
    }) {
      this.start(state.name);
      index = state.index;
      time = state.time;
      total = state.total;
    },
    turn(delta: number) {
      // Let the silences land even if the player is still pressing E.
      if (delta > 0 && (!sequences[name][index] || time < 0.6)) return;
      index = Math.max(0, index + delta);
      time = 0;
    },
    get shot() {
      return name;
    },
    get zoom() {
      return Math.min(1, total / (name === "still" ? 11 : 15));
    },
    frame(dt: number) {
      time += dt;
      total += dt;
      if (time >= lengths[name][index]) {
        time = 0;
        index++;
      }
      return sequences[name][index];
    },
  };
}
export function letter(c: Clue, book: boolean) {
  return `<section class="panel letter"><small>JACK MERCER &nbsp; / &nbsp; PERSONALE</small><p class="envelope">${c.detail}</p><article>${c.content}</article><footer><button data-act="back">[ ESC ] ${book ? "Taccuino" : "Ripiega la lettera"}</button><small>↑ ↓ &nbsp; SCORRI</small></footer></section>`;
}
export function creditPage() {
  return `<section class="roll"><h2>The Snow Remembers</h2>${credits.map(([label, body]) => `<small>${label}</small><p>${body}</p>`).join("")}<button data-act="menu">[ INVIO ] Menu principale</button></section>`;
}
export const creditsTime = 23.8;
export function endFrame(t: number) {
  // A brief blackout and a closing door cover boarding, then cut back to the parked car.
  if (t < 11.85) {
    const alpha =
      Math.max(
        0,
        Math.min(1, (t - 1.82) / 0.62, (3.36 - t) / 0.55, t < 3.36 ? 1 : 0),
      ) + Math.min(1, Math.max(0, (t - 9.83) / 2));
    return '<div class="blackout" style="opacity:' + alpha + '"></div>';
  }
  if (t < 13.2) return '<div class="blackout"></div>';
  if (t < 18.7)
    return '<section class="blackout"><p>La neve copre ogni cosa.<br><br>Ma non cancella niente.</p></section>';
  if (t < 20.1) return '<div class="blackout"></div>';
  return '<section class="blackout"><h2>The Snow Remembers</h2></section>';
}
