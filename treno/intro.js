// Introduzione a macchina da scrivere, come in The Snow Remembers.
const CHAR_MS = 43;
const READ_MS = 12000; // pausa a testo completo prima di iniziare da soli

function typewriter() {
  const audio = new AudioContext();
  const buffer = audio.createBuffer(1, audio.sampleRate * 0.04, audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return {
    key() {
      const t = audio.currentTime;
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1900;
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start(t);
    },
    close: () => audio.close(),
  };
}

// Scrive il testo nel nodo; restituisce la funzione che chiude e passa oltre.
export function playIntro(node, text, done) {
  const sound = typewriter();
  const start = performance.now();
  let typed = -1;
  let finished;
  const stop = () => {
    clearInterval(timer);
    clearTimeout(finished);
    sound.close();
    done();
  };
  node.textContent = "";
  const timer = setInterval(() => {
    const i = Math.min(text.length, Math.floor((performance.now() - start) / CHAR_MS));
    if (i === typed) return;
    typed = i;
    node.textContent = text.slice(0, i);
    node.scrollTop = node.scrollHeight;
    if (i % 2 === 0) sound.key();
    if (i === text.length) {
      clearInterval(timer);
      finished = setTimeout(stop, READ_MS);
    }
  }, CHAR_MS);
  return stop;
}
