import { catalog, embed, distribute } from "./music-index.mjs";
export default {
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
