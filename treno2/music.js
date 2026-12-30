// Colonna sonora della TV, in ordine casuale. I brani non sono copiati qui:
// l'elenco e i file sono quelli di The Snow Remembers ("Aggiorna musica").
const SOURCE = "../thesnowremember/";

export async function startMusic(button) {
  const audio = new Audio();
  audio.volume = 0.4;
  let tracks = [];
  let queue = [];
  let current;
  let wanted = true;

  // Se il browser blocca l'avvio automatico si riprova al primo gesto.
  const play = () => wanted && audio.play().catch(() => {});

  function next() {
    if (!queue.length) {
      queue = [...tracks];
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      // Niente stesso brano due volte di fila tra un giro e l'altro.
      if (queue.length > 1 && queue.at(-1) === current) queue.unshift(queue.pop());
    }
    current = queue.pop();
    if (!current) {
      button.hidden = true;
      return;
    }
    audio.src = SOURCE + "music/" + encodeURIComponent(current);
    play();
  }

  const label = () =>
    (button.textContent = audio.paused ? "♪ Musica: spenta" : "♪ Musica: accesa");
  audio.onplay = audio.onpause = label;
  audio.onended = next;
  audio.onerror = () => {
    tracks = tracks.filter((name) => name !== current);
    queue = queue.filter((name) => name !== current);
    next();
  };

  try {
    const page = await (await fetch(SOURCE + "The%20Snow%20Remembers.html")).text();
    const doc = new DOMParser().parseFromString(page, "text/html");
    tracks = JSON.parse(doc.getElementById("music-library").textContent).music;
  } catch (error) {
    console.warn("Musica non disponibile", error);
  }
  if (!tracks.length) return;

  button.hidden = false;
  button.onclick = () => {
    wanted = audio.paused;
    if (wanted) play();
    else audio.pause();
  };
  const unlock = (event) => {
    if (event.target !== button && audio.paused) play();
  };
  addEventListener("pointerdown", unlock);
  addEventListener("keydown", unlock);
  label();
  next();
}
