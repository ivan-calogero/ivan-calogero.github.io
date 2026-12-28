const mini = !!process.env.MINI,
  alt = !!process.env.ALT || mini;
const routes = ["ALT", "MINI", "FINAL", "NORTH", "RESUME"].filter(
  (k) => process.env[k],
);
if (routes.length > 1)
  throw Error(
    "Percorsi di test esclusivi. Selezionare uno solo fra ALT, MINI, FINAL, NORTH e RESUME.",
  );
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { readFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4274 } });
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e);
    console.log(e);
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text());
      console.log(m.text());
    }
  });
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url());
  });
  await page.addInitScript(() => {
    let tasks = [],
      time = 0;
    window.requestAnimationFrame = (f) => tasks.push(f);
    window.step = (count = 1) => {
      window.count = (window.count || 0) + count;
      if (!time) time = performance.now();
      for (let n = 0; n < count; n++) {
        const q = tasks;
        tasks = [];
        time += 80;
        q.forEach((f) => f(time));
      }
    };
  });
  const legacy = process.env.RESUME && !process.env.NORTH;
  if (legacy) {
    const old = execFileSync(
      "git",
      ["show", "fase-2:The Snow Remembers.html"],
      { maxBuffer: 2000000 },
    );
    await page.route(server.resolvedUrls.local[0], (route) =>
      route.fulfill({ contentType: "text/html", body: old }),
    );
  }
  await page.goto(server.resolvedUrls.local[0]);
  const step = (n = 1) => page.evaluate((n) => window.step(n), n);
  const pos = () =>
    page
      .locator("aside div")
      .evaluate((el) => el.dataset.position.split(",").map(Number));
  const walk = async (x, z, limit = 90) => {
    const end = await page.evaluate(
      ({ x, z, limit }) => {
        const at = () =>
          document
            .querySelector("aside div")
            .dataset.position.split(",")
            .map(Number);
        for (let i = 0; i < limit; i++) {
          const [px, pz] = at(),
            dx = x - px,
            dz = z - pz;
          if (Math.hypot(dx, dz) < 0.21) break;
          const a = Math.round(
            (Math.atan2(0.51 * dx + 0.86 * dz, 0.86 * dx - 0.51 * dz) * 4) /
              Math.PI,
          );
          const buttons = ["D", "DS", "S", "SA", "A", "AW", "W", "WD"][
            (a + 8) % 8
          ];
          const fire = (type) =>
            [...buttons].forEach((b) =>
              window.dispatchEvent(
                new KeyboardEvent(type, { code: "Key" + b }),
              ),
            );
          fire("keydown");
          window.step();
          fire("keyup");
        }
        return at();
      },
      { x, z, limit },
    );
    console.log("walk", x, z, end);
    if (limit === 90) assert.ok(Math.hypot(end[0] - x, end[1] - z) < 0.22);
  };
  const check = async (s) =>
    assert.ok(
      (await page.locator("main").innerText())
        .toLowerCase()
        .includes(s.toLowerCase()),
      s + " / " + (await page.locator("main").innerText()),
    );
  const use = async (label) => {
    await step(2);
    await check(label);
    await press("e");
    await step();
  };
  const close = async () => {
    await press("Escape");
    await step();
    if (!legacy) await scene();
  };
  await step(2);
  const press = async (k) => {
    if (alt && k === "e")
      assert.equal(
        await page.locator("main.exam").count(),
        0,
        "Approfondisci non consentito",
      );
    await page.keyboard.press(k);
  };
  const snap = async (name) => {
    if (alt || process.env.RESUME) return;
    if (
      !process.env.ALL_SHOTS &&
      ![
        "confronto",
        "confronto-finale",
        "riscontri",
        "casa",
        "casa-quadro",
        "casa-conto",
        "scena1",
        "scena2",
        "scena3",
        "scena4",
        "scena5",
        "sigilli",
        "firme",
        "officina",
        "blackwell",
        "ufficio",
        "ricambi",
        "fari",
        "partenza",
        "parcheggio",
        "vicolo",
        "north",
        "taccuino",
      ].includes(name)
    )
      return;
    await page.waitForTimeout(
      [
        "tomba",
        "soglia",
        "perdono",
        "alla-curva",
        "neve-finale",
        "crediti",
      ].includes(name)
        ? 1350
        : 75,
    );
    await page.screenshot({ path: "test-results/" + name + ".png" });
  };
  const inspect = async (x, z, label) => {
    await walk(x, z);
    await use(label);
    await check("Approfondisci");
    if (!legacy) {
      const h = (await saved()).history;
      const line = await page.locator("blockquote").innerText();
      if (!h.includes("rail")) assert(!/B ?61|804/.test(line), line);
      if (!h.includes("register") && !h.includes("key"))
        assert(!/Hale/.test(line), line);
      if (!h.includes("wire")) assert(!/procuratore/.test(line), line);
      if (!h.includes("noTrain")) assert(!/custode|C–14/.test(line), line);
      if (!h.includes("signed")) assert(!/sparai|ho sparato/.test(line), line);
      if (!h.includes("blotter"))
        assert(!/duplicato del mandato/.test(line), line);
      if (!h.includes("money"))
        assert(!/Avevo già visto quelle cifre/.test(line), line);
      if (!h.includes("payroll")) assert(!h.includes("duplicates"));
      if (h.includes("dental"))
        assert(!/una tasca non bastava/i.test(line), line);
    }
    await close();
  };
  const room = async (name) => {
    await step(7);
    await snap(name);
  };
  const leave = async () => {
    await walk(0, 3.2);
    await use("strada");
  };
  const road = async (from, to, label) => {
    await walk(from, 4.24);
    await walk(to, 4.24);
    await walk(to, 1.39);
    await use(label);
  };
  const reload = async () => {
    await page.reload();
    await step(2);
    await check("riprendi");
    await press("Enter");
    await step(2);
  };
  const saved = () =>
    page.evaluate(() => JSON.parse(localStorage["snow-case-v2"]));
  const scene = async () => {
    if (!(await page.locator("main.reflection").count())) return;
    const { i } = (await saved()).cut;
    await press("e");
    if (i === 4) {
      await press("e");
      await press("e");
    }
    await step(3);
    const caption = await page.locator("blockquote").innerText();
    await reload();
    assert.equal(await page.locator("blockquote").innerText(), caption);
    await page.waitForTimeout(550);
    await snap("scena" + (i + 1));
    if (i === 0 && !alt) {
      await step(150);
    } else {
      await press("Space");
      await step();
    }
    assert.equal((await saved()).cut, null);
    assert(await page.locator("main.play").count());
    console.log("scene", i + 1, caption);
  };
  const wrong = async (k) => {
    const panel = page.locator("main.compare");
    assert((await panel.locator(".synopsis mark").count()) >= 3);
    assert(
      await panel
        .locator(".synopsis")
        .evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
    );
    await press("v");
    assert(await panel.locator("details[open] .matrix").isVisible());
    await press("v");
    assert(!(await panel.locator("details").evaluate((el) => el.open)));

    const before = (await saved()).history;
    await press(k);
    assert.deepEqual((await saved()).history, before);
    assert(await page.locator("main.compare").count());
  };
  let begin = 0;
  if (process.env.FINAL) {
    const { phases, restore, history } = await import("./src/story.ts");
    restore(phases.slice(0, 12).flatMap((p) => p.ids));
    await page.evaluate(
      (history) =>
        localStorage.setItem(
          "snow-case-v2",
          JSON.stringify({
            area: "north",
            x: 19,
            z: -6.46,
            angle: 0,
            history,
            read: [],
            said: [],
          }),
        ),
      history,
    );
    await reload();
  } else {
    if (process.env.NORTH) {
      const { phases, restore, history } = await import("./src/story.ts");
      restore(phases.slice(0, 6).flatMap((p) => p.ids));
      await page.evaluate(
        (history) =>
          localStorage.setItem(
            "snow-case-v2",
            JSON.stringify({
              area: "police",
              x: -2.7,
              z: -1.7,
              angle: 0,
              history,
              read: [],
              said: [],
            }),
          ),
        history,
      );
      await reload();
    } else {
      await snap("titolo");
      begin = performance.now();
      await press("Enter");
      await step(394);
      await snap("strada");
      await walk(3, 5.4, 6);
      assert.ok((await pos())[0] > 5.51);
      await walk(6, 3.57);
      const blackwell = async () => {
        await walk(54, -5.64);
        await use("Blackwell");
        await walk(0, 1.56);
        await room("blackwell");
        if (!alt) await inspect(-2.87, -1.34, "scarico");
        await walk(0, -1);
        await walk(5, -1);
        await walk(5, -2.62);
        await use("Ricambi");
        await walk(0, 1);
        await room("ricambi");
        if (!alt) await inspect(-1.43, 1.8, "paga");
        await walk(0, 0);
        await inspect(-1.52, -1.62, "marchio");
        await walk(0, 3.2);
        await use("Cortile");
        await walk(0, -2.4);
        await use("Officina");
        await walk(0, 1.1);
        await room("officina");
        await walk(0, -1.54);
        if (!alt) await inspect(-1.4, -1.62, "ponte");
        if (!alt) await inspect(1.43, -1.65, "tazze");
        await walk(0, -2.83);
        await use("Ufficio");
        await walk(0, 1.4);
        await room("ufficio");
        if (!alt) await inspect(-1.43, 1.57, "spago");
        if (!alt) await inspect(1.65, 1.57, "minuta");
        await walk(0, -1.44);
        if (alt) {
          if (!mini) await inspect(1.37, -1.72, "buste");
          await inspect(-1.32, -1.74, "fattura");
        } else {
          await inspect(-1.32, -1.74, "fattura");
          if (!mini) await inspect(1.37, -1.72, "buste");
        }
        await walk(0, 3.23);
        await use("Officina");
        await walk(0, 3.23);
        await use("Cortile");
        if (alt) {
          await walk(0, -1);
          await inspect(-2.87, -1.34, "scarico");
        }
        await walk(0, 3.23);
        await use("Vicolo");
      };
      if (alt) {
        await press("Escape");
        await page.locator("select[data-pref]").selectOption("0");
        await press("Escape");
        for (const x of [12, 24, 35, 46]) await walk(x, 4.24);
        await walk(46, 1.4);
        await use("Roosevelt");
        await walk(0, 1.43);
        await room("hotel");
        await inspect(-2.16, -0.37, "registro");
        await walk(0, -1.14);
        await walk(1.82, -1.86);
        await use("Buste");
        await check("centralino");
        await walk(0, 0);
        await leave();
        await walk(46, 4.24);
        await walk(54, 4.24);
        await walk(54, -3.74);
        await room("vicolo");
        await blackwell();
        await walk(54, 4.24);
        await walk(62, 4.24);
        await walk(62, 1.41);
        await use("Herald");
        await walk(0, 1.4);
        await room("redazione");
        await inspect(-1.27, 1.65, "spese");
        await walk(0, 0);
        await walk(2.32, -0.61);
        await walk(3, -1.34);
        await use("Bozze senza firma");
        await check("appunti");
        await walk(2, 0);
        await leave();
        for (const x of [62, 50, 37, 24, 12]) await walk(x, 4.24);
        if (!mini) {
          await walk(12, 1.4);
          await use("diner");
          await walk(0, 1.4);
          await walk(-1.66, 0.68);
          await inspect(-3.62, 0.24, "blocchetto");
          await press("Tab");
          await check("copia del cliente");
          await press("Tab");
          await walk(-1.66, 0.68);
          await leave();
          await walk(12, 4.24);
        }
        await walk(6.45, 4.24);
        await walk(6, 3.57);
      }
      await walk(0, 3.63);
      await walk(0, 1.3);
      await use("Sullivan");
      await check("Casa Sullivan");
      await walk(0, 1.4);
      await step(6);
      await snap("casa");
      if (!alt) {
        await walk(-1.32, 0.68);
        await use("whisky");
        await close();
        if (legacy) {
          await walk(-1.1, -1.23);
          await walk(-2.51, -1.45);
        } else {
          await walk(-1.22, 3.04);
          await walk(-3.43, 3.02);
          await step(8);
          await snap("casa-quadro");
        }
        await use("Margaret");
        await snap("fotografia");
        if (!alt) await press("e");
        await check("grafia");
        await close();
        if (!legacy) {
          await walk(-1.18, 3.05);
          await walk(0, 1.4);
        }
      }
      await walk(0, -1.72);
      await use("distintivo");
      await close();
      await walk(1.87, -1.63);
      if (!legacy) {
        await step(2);
        assert(!(await page.locator("main").innerText()).includes("Due caffè"));
        await walk(0, -1.43);
        if (!mini) await walk(-2.51, -1.45);
        await step(8);
        await snap("casa-conto");
      }
      if (!mini) {
        await use("Due caffè");
        if (!alt) await press("e");
        await snap("esame");
        await close();
        if (!legacy) await walk(0, -1.43);
      }
      await walk(1.82, 1.4);
      await use(legacy ? "pagamenti" : "vaglia");
      await close();
      if (!alt) {
        await press("Tab");
        await check(legacy ? "da approfondire" : "dettaglio facoltativo");
        if (!legacy)
          assert.doesNotMatch(
            await page.locator("main").innerText(),
            /NON LETTO/,
          );
        assert.match(
          await page.locator("main").innerText(),
          legacy ? /Jim e Margaret\s+LETTO/i : /Jim e Margaret\s+ACQUISITO/i,
        );
        await snap("taccuino");
        await press("2");
        await check("grafia");
        await close();
        await press("Tab");
      }
      await walk(0, 3.13);
      await use("strada");
      await walk(0, 3.96);
      await walk(12, 3.98);
      if (!mini) {
        await walk(12, 1.35);
        await use("Entra");
        await walk(0, 1.62);
        await step(6);
        await snap("diner");
        await walk(-1.66, 0.68);
        await walk(-3.62, 0.24);
        if (!alt) {
          await use("blocchetto");
          await close();
        }
        if (!alt) {
          await press("Tab");
          await press("5");
          await check("La matrice conferma");
          await close();
          await press("Tab");
        }
        await walk(1.66, 0.8);
        await walk(1.78, 1.98);
        await use("Tavolo");
        await close();
        await press("Tab");
        await check(legacy ? "sinistra" : "cameriera");
        await page.locator('[data-act="table"]').click();
        await check("orario invernale");
        await close();
        await press("Tab");
        await walk(-1.72, 1.96);
        await use("matrice");
        await close();
        await press("Tab");
        await check(legacy ? "bussare" : "chiamate");
        await press("Tab");
        await walk(0, 3.14);
        await use("strada");
      }
      await walk(12, 4);
      await walk(24, 4);
      await walk(24, 1.4);
      await step(5);
      await snap("distretto");
      await use("Distretto");
      await check("Distretto di polizia");
      await walk(0, 1.35);
      await room("polizia");
      await inspect(-1.28, 1.91, "chiamate");
      await walk(0, 0.01);
      await walk(1.86, -0.59);
      await inspect(2.93, -1.34, "verbale");
      if (alt) await inspect(2.93, -1.34, "impronta");
      await walk(2, 0);
      await leave();
      await walk(24, 4.24);
      await walk(35, 4.24);
      await room("incrocio");
      await press("m");
      await check("posizione attuale");
      await snap("mappa");
      await press("m");
      await walk(35, 9.95);
      await room("parcheggio");
      await walk(35, 4.24);
      await walk(35, -3);
      await room("north");
      await walk(35, 4.24);
      await walk(46, 4.24);
      await walk(46, 1.4);
      await use("Roosevelt");
      await walk(0, 1.43);
      await room("hotel");
      if (!alt) await inspect(-2.16, -0.37, "registro");
      await walk(0, -1.14);
      await inspect(1.82, -1.86, "chiave");
      await walk(1.62, 2.4);
      await walk(3, 2.38);
      await use("Scale");
      await walk(0, -2.16);
      await walk(3, -2.25);
      await use("207");
      await walk(0, 1.3);
      await room("camera207");
      await inspect(-1.42, -1.51, "taccuino di Robert");
      if (process.env.RESUME || !legacy) {
        await reload();
        await check("camera 207");
        console.log("RESUMED in 207");
      }
      await walk(0, 3.25);
      await use("corridoio");
      await walk(0, -2.23);
      await walk(0, 3.23);
      await use("scendi");
      await leave();
      await walk(46, 4.24);
      await walk(54, 4.24);
      await walk(54, -3.74);
      await room("vicolo");
      if (!legacy && !alt) await blackwell();
      await walk(54, 4.24);
      await walk(62, 4.24);
      await walk(62, 1.41);
      await use("Herald");
      await walk(0, 1.4);
      await room("redazione");
      if (!alt) await inspect(-1.27, 1.65, "spese");
      await walk(0, 0);
      await walk(2.32, -0.61);
      await inspect(3, -1.34, "bozza");
      if (!legacy) {
        if (!alt) {
          await walk(2, 0);
          await leave();
          for (const x of [62, 50, 37, 24]) await walk(x, 4.24);
          await walk(24, 1.4);
          await use("Distretto");
          await walk(0, 0);
          await walk(1.86, -0.59);
          await inspect(2.93, -1.34, "impronta");
          await walk(2, 0);
          await leave();
          for (const x of [24, 12, 6.45]) await walk(x, 4.12);
          await walk(6, 3.57);
          await walk(0, 3.63);
          await walk(0, 1.3);
          await use("Sullivan");
          await inspect(1.82, 1.4, "sotto i vaglia");
        }
        await step(24);
        assert((await saved()).history.includes("shipment"));
        await press("Tab");
        await press("c");
        await check("Quattro casse");
        await snap("sigilli");
        await wrong("1");
        await wrong("2");
        await check("perseguitava");
        await press("3");
        await scene();
      }
      await press("Tab");
      await check(legacy ? "confrontare" : "a chi andavano");
      await press("c");
      await snap("confronto");
      if (!legacy) await wrong("3");
      await press("1");
      await check(legacy ? "pernottamenti" : "per le camere");
      await check("simboli");
      await press("2");
      await check("affezionato");
      await close();
      if (legacy || alt) {
        await walk(2, 0);
        await leave();
        await road(62, 46, "Roosevelt");
        await leave();
        await walk(46, 4.24);
        await walk(35, 4.24);
        await road(35, 24, "Distretto");
      } else {
        await leave();
        await walk(0, 3.74);
        await walk(6.6, 3.66);
        await walk(12, 4.24);
        await road(12, 24, "Distretto");
      }
      await walk(0, -1.64);
      await inspect(-2.76, -1.75, "trasferimento");
      await check(legacy ? "fine della fase 2" : "North Avenue");
      await close();
      if (legacy) {
        await page.unroute(server.resolvedUrls.local[0]);
        assert.equal(
          await page.evaluate(
            () => JSON.parse(localStorage["snow-case-v2"]).version,
          ),
          undefined,
        );
      }
      if (process.env.RESUME) await reload();
      await press("Tab");
      await check("archivi");
      await press("ArrowLeft");
      await check("smentita");
      await snap("cronologia");
      await press("Tab");
    }
    await leave();
    await walk(24, 4);
    await walk(35, 4);
    await walk(35, -9.6);
    await use("Prosegui");
    await walk(0, 1.3);
    await room("banchina");
    await press("m");
    await snap("mappa-nord");
    await press("m");
    await walk(9, 1.3);
    await walk(9, -6.69);
    await use("Archivi");
    await walk(0, 1.4);
    await room("archivi");
    if (!alt) await inspect(1.3, 1.8, "matita");
    await walk(0, 0);
    if (!alt) await inspect(1.32, -2.46, "stanza in più");
    await walk(0, -1.7);
    await inspect(-1.32, -2.46, "registro delle copie");
    if (alt) {
      await walk(0, 0);
      await inspect(1.3, 1.8, "disciplinare");
      await walk(0, 0);
      await walk(0, -1.7);
      await inspect(1.32, -2.46, "quadretti");
      await inspect(-1.32, -2.46, "obiezione");
    } else {
      await inspect(-1.32, -2.46, "obiezione");
      await inspect(1.32, -2.46, "quadretti");
      await walk(0, 0);
      await inspect(1.3, 1.8, "disciplinare");
    }
    await press("Tab");
    await press("c");
    await check("doppia copia");
    await snap("firme");
    await wrong("3");
    await wrong("2");
    await check("allievi");
    await press("1");
    await scene();

    await walk(0, 0);
    await walk(0, -1.8);
    await walk(0, 3.2);
    await use("Torna");
    await walk(9, 1);
    await walk(0, 1);
    const platform = async () => {
      await walk(-5, 1);
      await walk(-5, -4.29);
      await use("turno di sera");
      await close();
      await walk(-5, 1);
      await walk(0, 1);
    };
    if (process.env.RESUME || alt) await platform();
    await walk(0, -4.32);
    await room("stazione");
    await walk(0, -6.6);
    await use("Sala");
    await walk(0, 1.4);
    await room("attesa");
    if (!alt) await inspect(-1.13, 1.9, "auguri");
    if (!alt) await inspect(1.31, 1.89, "telegramma");
    await walk(0, -1.19);
    for (const i of process.env.RESUME || alt ? [1, -1] : [-1, 1]) {
      await inspect(2 * i, -1.39, i === 1 ? "partenze" : "biglietto");
      await walk(0, -1.19);
    }
    if (alt) await inspect(1.31, 1.89, "telegramma");
    await walk(0, 3.16);
    await use("Banchina");
    await walk(0, 1);
    if (!process.env.RESUME && !alt) await platform();
    await press("Tab");
    await press("c");
    await snap("riscontri");
    await wrong("1");
    await wrong("2");
    await check("a bordo non ne vendettero");
    await press("3");
    await check("Lei no");
    await scene();
    await walk(-6, 2.4);
    await walk(-12, 2.4);
    await walk(-16, 2.4);
    await walk(-16, -4);
    await room("cancello");
    await walk(-16, -6.6);
    await use("Cancello");
    await walk(0, 2);
    await room("cimitero");
    await walk(0, 0);
    await walk(-6, 0);
    await walk(-6, -5.34);
    await use("custode");
    await walk(0, 1.35);
    await room("custode");
    if (process.env.RESUME || alt) await inspect(1.31, 1.86, "impronte");
    await walk(0, -1.44);
    await inspect(-2.87, -1.65, "registro");
    await walk(0, -1.5);
    if (!mini) await inspect(2.86, -1.36, "infermiera");
    await walk(0, -1.5);
    await walk(0, 1.4);
    if (!process.env.RESUME && !alt) await inspect(1.31, 1.86, "impronte");
    await walk(0, 3.14);
    await use("Torna");
    await walk(-6, 0);
    await walk(0, 0);
    await walk(4.35, 0);
    await walk(4.35, -4.5);
    await walk(5, -4.5);
    await use("C–14");
    const start = await pos();
    await page.keyboard.down("w");
    await step(15);
    await page.keyboard.up("w");
    assert.deepEqual(await pos(), start);
    await check("Omicidio");
    await press("e");
    await step();
    await check("cinque anni");
    await press("ArrowLeft");
    await step();
    await check("Omicidio");
    await step(85);
    await press("e");
    await step();
    await press("e");
    await step();
    await snap("tomba");
    for (let j = 0; j < 8; j++) {
      await press("e");
      await step();
      if ((await page.locator("main").innerText()).includes("Riprendi")) break;
    }
    await check("andare avanti");
    await press("e");
    await step(35);
    await check("cimitero");
    if (process.env.RESUME) await reload();
    await press("Tab");
    await page.locator("nav button").nth(2).click();
    await check("uccisa");
    await check("non salì");
    await snap("rettifiche");
    if (!alt) {
      await press("ArrowRight");
      await press("1");
      await check("dormire");
      await close();
    }
    await press("Tab");
    await walk(4.35, -4.5);
    await walk(4.35, 0);
    await walk(-6, 0);
    await walk(-6, -5.34);
    await use("custode");
    await inspect(-1.34, 1.83, "duplicato");
    await walk(0, 3.14);
    await use("Torna");
    await walk(-6, 0);
    await walk(0, 0);
    await walk(0, 6.6);
    await use("Esci");
    await walk(-16, 2.4);
    await walk(-10, 2.4);
    await walk(0, 2.4);
    await walk(9, 2.4);
    await walk(19, 2.4);
    await walk(19, -3.24);
    await room("deposito");
    await walk(19, -6.6);
  }
  await use("Deposito");
  await check("paura di trovare Jim");
  await snap("soglia");
  await close();
  await walk(0, 1.85);
  await room("magazzino");
  await inspect(-1.29, 1.86, "copia agli atti");
  await inspect(1.29, 1.86, "ordine di servizio");
  await walk(0, 1.8);
  await walk(0, -1.62);
  await inspect(-1.27, -2.31, "garage");
  await inspect(1.29, -2.31, "linea privata");
  await walk(0, -2.95);
  await use("Stanza di Jim");
  await walk(0, 1.3);
  await room("stanza-jim");
  await walk(0, -1.35);
  await walk(-1.05, -2.26);
  await use("personale");
  await snap("firma");
  await close();
  if (process.env.FINAL) await reload();
  await step(15);
  await check("Conoscevo");
  await step(374);
  await press("Tab");
  await press("c");
  await snap("confronto-finale");
  await wrong("3");
  await wrong("2");
  await check("ricovero");
  await press("1");
  await step(30);
  await check("nessun uomo");
  await reload();
  await check("nessun uomo");
  await step(105);
  await check("Margaret");
  await snap("alla-curva");
  await step(108);
  await walk(1.04, -2.22);
  await use("quaderno");
  if (!alt) await press("e");
  await close();
  await walk(0, -2.76);
  await use("Locale di servizio");
  await walk(0, 1.4);
  await room("servizio");
  await walk(-1.32, -1.55);
  await use("Jim");
  await reload();
  await check("per cinque anni");
  await snap("lettera");
  await close();
  if (process.env.FINAL) await reload();
  await step(130);
  await check("salvare me");
  await snap("perdono");
  await step(157);
  await check("PORTA LA VERITÀ");
  await reload();
  await walk(1.36, -1.87);
  await use("Raccogli");
  await snap("cartella");
  await close();
  for (const label of ["Stanza di Jim", "Magazzino", "Esci dal deposito"]) {
    await walk(0, 3.2);
    await use(label);
  }
  await walk(19, 2.4);
  await room("ritorno");
  await walk(9, 2.4);
  if (process.env.FINAL) {
    await reload();
    assert((await saved()).history.includes("carry"));
    await check("PORTA LA VERITÀ");
  }
  await walk(0, 2.4);
  await walk(0, 5);
  await use("Main Street");
  await walk(35, 4.24);
  await walk(24, 4.24);
  await walk(12, 4.24);
  await walk(6.35, 4.22);
  await walk(6.05, 5.25);
  await use("Parti");
  if (process.env.FINAL) await reload();
  await step(60);
  await snap("fari");
  await reload();
  assert((await saved()).ride >= 4);
  await step(25);
  await snap("partenza");
  await step(94);
  await check("La neve copre");
  await snap("neve-finale");
  await step(85);
  await check("the snow");
  await step(36);
  await check("Personaggi");
  if (begin && !process.env.RESUME)
    console.log(
      "COMPLETE wall seconds",
      (performance.now() - begin) / 1000,
      "RAF seconds",
      await page.evaluate(() => (window.count - 2) * 0.08),
    );
  if (alt) {
    const data = await saved();
    assert.deepEqual(data.read, ["letter"]);
    const { clues } = await import("./src/story.ts");
    assert.equal(
      clues.filter((c) => data.history.includes(c.id)).length,
      mini ? 33 : 39,
    );
    assert(!data.said.includes("cut:3"));
    console.log("Alternate, no details OK", data.read);
  }
  await snap("crediti");
  if (process.env.FINAL) {
    const finished = await saved();
    assert.equal(new Set(finished.history).size, finished.history.length);
    await page.reload();
    await step(2);
    await check("nuova partita");
    await press("t");
    await check("Taccuino");
    await close();
    await press("c");
    await check("Personaggi");
    assert.deepEqual((await saved()).history, finished.history);
  }
  assert(
    await page.evaluate(
      () => JSON.parse(localStorage["snow-case-v2"]).completed,
    ),
  );
  await press("Enter");
  await step();
  await check("nuova partita");
  await press("t");
  await check("Taccuino");
  await close();
  await press("c");
  await check("Personaggi");
  await press("Enter");
  await press("n");
  await check("sostituito");
  await press("s");
  await step(3);
  await press("Space");
  await step(36);
  await press("F2");
  const before = await page.evaluate(() => localStorage["snow-case-v2"]);
  await page.locator("select").nth(1).selectOption("3");
  await step(2);
  await check("F2");
  await page.locator("select").first().selectOption("4");
  await step(2);
  await check("Roosevelt");
  assert.equal(await page.evaluate(() => localStorage["snow-case-v2"]), before);
  await press("F2");
  await reload();

  await press("F2");
  await page.locator("input[type=checkbox]").uncheck();
  await step();
  await page.getByText("Salva", { exact: true }).click();
  assert.equal(
    await page.evaluate(() => JSON.parse(localStorage["noir-v1"]).ascii),
    false,
  );
  await page.getByText("Reset", { exact: true }).click();
  await step();
  await press("F2");
  await close();
  await check("in pausa");
  await page.reload();
  await step();
  await press("n");
  await check("sostituito");
  await press("Escape");
  await check("riprendi");
  await press("n");
  await press("s");
  await step(4);
  await press("Space");
  await step(2);
  await press("Tab");
  await check("nessuna annotazione");
  const offline = await browser.newPage();
  offline.on("pageerror", (e) => errors.push(e));
  offline.on("request", (req) => {
    if (req.url().startsWith("http")) errors.push(req.url());
  });
  await offline.context().setOffline(true);
  await offline.goto(pathToFileURL("The Snow Remembers.html").href);
  await offline.locator(".start").click({ timeout: 4000 });
  await offline.waitForFunction(
    () =>
      document.querySelector("article")?.textContent.includes("Jim Sullivan"),
    null,
    { timeout: 4000 },
  );
  await offline.keyboard.press("Space");
  await offline.waitForSelector(".hint", { timeout: 4000 });
  await offline.keyboard.press("F2");
  const download = offline.waitForEvent("download", { timeout: 4000 });
  await offline.getByText("JSON", { exact: true }).click();
  assert.equal(
    JSON.parse(readFileSync(await (await download).path(), "utf8")).ascii,
    true,
  );
  console.log("Offline HTML + JSON OK");
  assert.equal(errors.length, 0);
  console.log("OK");
} finally {
  await browser?.close();
  await server.close();
}
