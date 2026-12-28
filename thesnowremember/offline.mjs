import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { catalog } from "./music-index.mjs";
const html = readFileSync("dist/index.html", "utf8");
const asset = (path) =>
  readFileSync(new URL(path, new URL("dist/index.html", import.meta.url)));
const standalone = html
  .replace(/<link rel="stylesheet"[^>]+href="([^"]+)">/, (_, path) => {
    const sheet = new URL(path, new URL("dist/index.html", import.meta.url));
    const css = asset(sheet)
      .toString()
      .replace(
        /url\((['"]?)([^'")]+\.woff2?)\1\)/g,
        (_, quote, font) =>
          "url(data:font/" +
          font.split(".").pop() +
          ";base64," +
          asset(new URL(font, sheet)).toString("base64") +
          ")",
      );
    return "<style>" + css + "</style>";
  })
  .replace(
    /<script type="module"[^>]+src="([^"]+)"><\/script>/,
    (_, path) =>
      '<script type="module">' +
      asset(path).toString().replaceAll("</script", "<\\/script") +
      "</script>",
  );
const credits = ["three", "@fontsource/anton"]
  .map((pkg) => readFileSync("node_modules/" + pkg + "/LICENSE", "utf8"))
  .join("\n\n");
const file = "The Snow Remembers.html";
const output = standalone + "\n<!--\n" + credits + "\n-->";
const library = catalog();
const embedded = html.match(/id="music-library">([^<]+)<\/script>/g);
assert.equal(embedded?.length, 1, "Catalogo assente o duplicato");
assert.deepEqual(
  JSON.parse(embedded[0].split(">")[1].split("<")[0]),
  library,
  "Catalogo obsoleto. Eseguire npm run build.",
);
for (const [dir, names] of [
  ["music", library.music],
  ["introspective-music", Object.values(library.cues)],
]) {
  for (const name of names) {
    const source = readFileSync(dir + "/" + name);
    assert(
      source.length && source.equals(readFileSync("dist/" + dir + "/" + name)),
      name,
    );
  }
}
assert.doesNotMatch(
  standalone,
  /<script type="module"[^>]+src=|<link rel="stylesheet"|url\(["']?(?:\.\.?\/|\/assets\/)[^)]*\.woff/,
);
assert.match(standalone, /data:font\/woff2;base64,/);
if (process.argv.includes("--check")) {
  const lf = (value) => value.replaceAll("\r\n", "\n");
  assert(
    lf(readFileSync(file, "utf8")) === lf(output),
    "HTML offline disallineato dalla build",
  );
} else writeFileSync(file, output);
console.log(
  "Distribuzione verificata",
  library.music.length,
  "brani e",
  Object.keys(library.cues).length,
  "scene",
);
