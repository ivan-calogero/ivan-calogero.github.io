import { readFileSync, writeFileSync } from "node:fs";
const html = readFileSync("dist/index.html", "utf8");
const asset = (path) => readFileSync("dist" + path);
const standalone = html
  .replace(/<link rel="stylesheet"[^>]+href="([^"]+)">/, (_, path) => {
    const css = asset(path)
      .toString()
      .replace(
        /url\((['"]?)(\/assets\/[^'")]+\.woff2?)\1\)/g,
        (_, quote, font) =>
          "url(data:font/" +
          font.split(".").pop() +
          ";base64," +
          asset(font).toString("base64") +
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
const credits = ["three", "@fontsource/anton"].map(pkg =>
  readFileSync("node_modules/"+pkg+"/LICENSE","utf8")
).join("\n\n");
writeFileSync("The Snow Remembers.html", standalone+"\n<!--\n"+credits+"\n-->");
