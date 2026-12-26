import {
  readdirSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  existsSync,
} from "node:fs";
import { join, basename, extname } from "node:path";
import { pathToFileURL } from "node:url";
const scenes = Object.values(
  JSON.parse(readFileSync("src/score.json", "utf8")),
).flat();
const formats = [".mp3", ".ogg", ".m4a", ".wav", ".flac", ".opus"];
function files(dir) {
  return existsSync(dir)
    ? readdirSync(dir, { withFileTypes: true })
        .filter(
          (e) => e.isFile() && formats.includes(extname(e.name).toLowerCase()),
        )
        .map((e) => e.name)
        .sort()
    : [];
}
export function catalog() {
  const music = files("music"),
    dedicated = files("introspective-music"),
    cues = {};
  for (const file of dedicated) {
    const slug = basename(file, extname(file)).toLowerCase();
    if (!scenes.includes(slug)) {
      console.warn("Nome scena non riconosciuto:", file);
      continue;
    }
    if (cues[slug]) {
      console.warn("Duplicato ignorato:", file);
      continue;
    }
    cues[slug] = file;
  }
  return { music, cues };
}
export function embed(html, library) {
  const tag =
    '<script type="application/json" id="music-library">' +
    JSON.stringify(library).replaceAll("<", "\\u003c") +
    "</script>";
  const pattern =
    /<script type="application\/json" id="music-library">[\s\S]*?<\/script>/;
  return pattern.test(html)
    ? html.replace(pattern, () => tag)
    : html.replace("</head>", () => tag + "\n</head>");
}
export function distribute(library) {
  for (const [dir, tracks] of [
    ["music", library.music],
    ["introspective-music", Object.values(library.cues)],
  ]) {
    mkdirSync(join("dist", dir), { recursive: true });
    for (const name of tracks)
      copyFileSync(join(dir, name), join("dist", dir, name));
  }
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const library = catalog();
  const file = "The Snow Remembers.html";
  const html = readFileSync(file, "utf8");
  if (!html.includes('id="music-library"'))
    throw Error("Esegui prima npm run build.");
  writeFileSync(file, embed(html, library));
  if (existsSync("dist/index.html")) {
    distribute(library);
    writeFileSync(
      "dist/index.html",
      embed(readFileSync("dist/index.html", "utf8"), library),
    );
  }
  console.log(
    "Shuffle:",
    library.music.length,
    " / Scene:",
    Object.keys(library.cues).length,
  );
  for (const [key, file] of Object.entries(library.cues))
    console.log(key, "->", file);
  console.log("Riapri il gioco per usare il nuovo elenco.");
}
