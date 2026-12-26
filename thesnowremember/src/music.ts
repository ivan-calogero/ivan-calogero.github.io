type Library = { music: string[]; cues: Record<string, string> };
type Deck = {
  element: HTMLAudioElement;
  name: string;
  level: number;
  timer?: number;
};
const library: Library = JSON.parse(
  document.getElementById("music-library")?.textContent ||
    '{"music":[],"cues":{}}',
);
const unavailable = new Set<string>();
let queue: string[] = [],
  last = "",
  background: Deck | undefined,
  special: Deck | undefined;
let waitingCue = "",
  mode = "",
  allowShuffle = false,
  gain = 0.4,
  muted = false;
const playing = new Set<Deck>();
const fadeMs = 1400;
function nextName() {
  if (!queue.length) {
    queue = library.music.filter((n) => !unavailable.has(n));
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    const end = queue.length - 1;
    if (end > 0 && queue[end] === last)
      [queue[0], queue[end]] = [queue[end], queue[0]];
  }
  return queue.pop();
}
function apply(deck: Deck) {
  deck.element.volume = deck.level * gain;
  deck.element.muted = muted;
}
export function musicMix(volume: number, off: boolean) {
  gain = Math.min(1, Math.max(0, volume / 100));
  muted = off;
  for (const deck of playing) apply(deck);
}
function describe() {
  const label = document.getElementById("playing-track");
  if (!label) return;
  const active = special ?? (allowShuffle ? background : undefined);
  label.textContent = active
    ? (special ? "SCENA" : "SHUFFLE · " + library.music.length) +
      "   /   " +
      active.name.replace(/\.[^.]+$/, "")
    : allowShuffle
      ? "Nessun brano disponibile · Aggiorna musica"
      : "Silenzio";
  const skip = document.querySelector<HTMLButtonElement>("[data-act=nextSong]");
  if (skip)
    skip.disabled = !allowShuffle || !!special || library.music.length < 2;
}
function stop(deck: Deck) {
  window.clearInterval(deck.timer);
  deck.element.pause();
  playing.delete(deck);
  deck.level = 0;
  if (deck !== background && deck !== special) {
    deck.element.onended = deck.element.onerror = null;
    deck.element.removeAttribute("src");
    deck.element.load();
  }
}
function fade(deck: Deck, to: 0 | 1) {
  window.clearInterval(deck.timer);
  const from = deck.level,
    start = performance.now();
  if (!to && (!from || deck.element.paused)) {
    stop(deck);
    return;
  }
  playing.add(deck);
  apply(deck);
  deck.timer = window.setInterval(() => {
    const progress = Math.min(1, (performance.now() - start) / fadeMs);
    deck.level = from + (to - from) * progress;
    apply(deck);
    if (progress === 1) {
      window.clearInterval(deck.timer);
      if (!to) stop(deck);
    }
  }, 30);
  if (to && deck.element.paused)
    void deck.element.play().catch((err) => {
      if (err.name === "AbortError") return;
      if (err.name === "NotAllowedError") {
        window.clearInterval(deck.timer);
        const retry = () => {
          if (
            deck === special ||
            (deck === background && allowShuffle && !special)
          )
            fade(deck, 1);
        };
        window.addEventListener("keydown", retry, { once: true });
        window.addEventListener("pointerdown", retry, { once: true });
        return;
      }
      finish(deck, true);
    });
}
function resume(afterCue = false) {
  if (!allowShuffle || special) {
    describe();
    return;
  }
  if (!background) {
    const name = nextName();
    if (!name) {
      describe();
      return;
    }
    last = name;
    background = create(name, false);
  }
  if (afterCue) background.level = 1;
  fade(background, 1);
  describe();
}
function finish(deck: Deck, error = false) {
  const wasCue = deck === special;
  if (wasCue) special = undefined;
  else if (deck === background) {
    background = undefined;
    if (error) unavailable.add(deck.name);
  } else return;
  if (error) console.warn("Brano non disponibile", deck.name);
  stop(deck);
  if (wasCue && waitingCue) startCue(waitingCue);
  else resume(wasCue);
}
function create(name: string, scene: boolean) {
  const element = new Audio();
  const deck: Deck = { element, name, level: 0 };
  element.onended = () => finish(deck);
  element.onerror = () => finish(deck, true);
  element.src =
    "./" +
    (scene ? "introspective-music" : "music") +
    "/" +
    encodeURIComponent(name);
  return deck;
}
export function nextSong() {
  if (!allowShuffle || special) return;
  const old = background;
  background = undefined;
  if (old) fade(old, 0);
  resume();
}
function startCue(name: string) {
  waitingCue = "";
  if (background) fade(background, 0);
  special = create(name, true);
  fade(special, 1);
  describe();
}
export function score(key: string, shuffle: boolean) {
  if (key === mode && shuffle === allowShuffle) {
    describe();
    return;
  }
  mode = key;
  allowShuffle = shuffle;
  // A scene can end before its music. Only the media's ended/error events
  // release that deck. If scenes overlap, keep only the current scene waiting.
  const cue = library.cues[key] || "";
  if (special) {
    waitingCue = cue === special.name ? "" : cue;
    describe();
    return;
  }
  if (cue) return startCue(cue);
  if (shuffle) resume();
  else if (background) fade(background, 0);
  describe();
}
export function showTrack() {
  describe();
}
