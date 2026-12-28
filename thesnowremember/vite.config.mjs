import { catalog, embed, distribute } from "./music-index.mjs";
export default {
  base: "./",
  plugins: [
    {
      name: "bitter-creek-local-music",
      transformIndexHtml(html) {
        return embed(html, catalog());
      },
      writeBundle() {
        distribute(catalog());
      },
    },
  ],
};
