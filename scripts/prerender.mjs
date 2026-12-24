// Збірка сайту для GitHub Pages: копіює файли в _site і записує в HTML те, що раніше малював лише браузер.
// Навіщо: пошуковики й ШІ-роботи бачать назву закладу, бали й заяви одразу, а не заготовку з «—».
//   npx playwright install chromium && npm run build   → _site (або CHROMIUM_PATH=/шлях/до/chrome npm run build)
// Сторінки відкриваються у справжньому Chromium з тими самими js/*.js, тож текст і цифри ті самі, що й на сайті.
import { createServer } from "node:http";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "_site");
const SITE = "https://ratings.promedia.report";
const LANGS = [["uk", ""], ["en", "/en"], ["crh", "/crh"]];
const SKIP = new Set([".git", ".github", ".claude", "node_modules", "_site", "diagnostics"]);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".xml": "application/xml" };
const PIXEL = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT);
for (const name of readdirSync(ROOT)) if (!SKIP.has(name)) cpSync(join(ROOT, name), join(OUT, name), { recursive: true });

// Лише заклади, які є у справжніх даних ЄДЕБО (не з демо-списку js/data.js).
const ids = new Set();
for (const file of readdirSync(join(ROOT, "data")).filter((f) => /^(202[1-5]-08-05|2026-current)\.json$/.test(f))) {
  const snap = JSON.parse(readFileSync(join(ROOT, "data", file), "utf8"));
  for (const degree of ["bachelor", "master"]) for (const row of snap[degree] || []) ids.add(row.id);
}
const bad = [...ids].filter((id) => !/^[a-z0-9-]+$/.test(id));
if (!ids.size || bad.length) throw new Error(`Некоректні id закладів: ${bad.join(", ") || "порожній список"}`);

const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (path.endsWith("/")) path += "index.html";
  const file = join(ROOT, path);
  if (!file.startsWith(ROOT) || !existsSync(file)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "uk-UA", timezoneId: "Europe/Kyiv" });
// Зовнішнє під час збірки не вантажимо: логотипи підмінюємо пікселем, щоб не спрацював запасний варіант з ініціалами.
await context.route((url) => url.origin !== base, (route) =>
  route.request().resourceType() === "image" ? route.fulfill({ contentType: "image/png", body: PIXEL }) : route.abort());

async function snapshot(path) {
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + path, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.documentElement.dataset.ready, null, { timeout: 30000 });
  const ready = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => setTimeout(() => ok(document.documentElement.dataset.ready), 0))));
  if (ready !== "real" || errors.length) throw new Error(`${path}: ${ready}; ${errors.join("; ")}`);
  await page.evaluate(() => document.documentElement.removeAttribute("data-ready"));
  return page;
}
const html = async (page) => { const out = "<!doctype html>\n" + (await page.evaluate(() => document.documentElement.outerHTML)) + "\n"; await page.close(); return out; };
const save = (path, text) => { mkdirSync(dirname(join(OUT, path)), { recursive: true }); writeFileSync(join(OUT, path), text); };

const titles = new Map();
for (const [lang, prefix] of LANGS) {
  const home = await snapshot(`${prefix}/index.html`);
  save(`${prefix}/index.html`, await html(home));

  for (const id of [...ids].sort()) {
    const page = await snapshot(`${prefix}/university.html?id=${id}`);
    const name = await page.evaluate(({ id, lang, prefix, SITE, LANGS }) => {
      document.body.dataset.uniId = id;
      document.getElementById("legacy-profile").remove();
      // Прихований текст «не знайдено» пошуковик може сприйняти за помилкову сторінку (soft 404).
      document.getElementById("uni-not-found").replaceChildren();
      // Заголовок і опис уже з назвою закладу: не даємо i18n.js повернути загальний текст.
      document.querySelectorAll("head [data-i18n], head [data-i18n-content]").forEach((el) => { el.removeAttribute("data-i18n"); el.removeAttribute("data-i18n-content"); });
      const url = `${SITE}${prefix}/university/${id}/`;
      document.querySelector('meta[property="og:url"]').content = url;
      const add = (attrs) => { const l = document.createElement("link"); for (const [k, v] of Object.entries(attrs)) l.setAttribute(k, v); document.head.append(l, "\n"); };
      add({ rel: "canonical", href: url });
      for (const [code, p] of [...LANGS, ["x-default", ""]]) add({ rel: "alternate", hreflang: code, href: `${SITE}${p}/university/${id}/` });
      return document.getElementById("uni-name").textContent.trim();
    }, { id, lang, prefix, SITE, LANGS });
    if (!name || name === "—") throw new Error(`${lang}/${id}: немає назви`);
    const text = await html(page);
    const title = `${lang}|${text.match(/<title[^>]*>([^<]*)/)[1]}`;
    if (titles.has(title)) console.warn(`Однаковий заголовок: ${titles.get(title)} і ${id} — ${title}`);
    titles.set(title, id);
    save(`${prefix}/university/${id}/index.html`, text);
  }

  const legacy = join(OUT, prefix, "university.html");
  const source = readFileSync(legacy, "utf8");
  if (!source.includes("/*PRERENDERED*/[]")) throw new Error(`${legacy}: немає мітки PRERENDERED`);
  writeFileSync(legacy, source.replace("/*PRERENDERED*/[]", JSON.stringify([...ids].sort())));
}
await browser.close();
server.close();

// Sitemap: ті самі заклади, що й у sitemap.xml репозиторію, але з новими адресами й мовними версіями.
const sitemap = readFileSync(join(ROOT, "sitemap.xml"), "utf8");
const listed = [...new Set([...sitemap.matchAll(/university\.html\?id=([a-z0-9-]+)/g)].map((m) => m[1]))].filter((id) => ids.has(id));
const entries = listed.flatMap((id) => {
  const alternates = [...LANGS, ["x-default", ""]].map(([code, p]) => `\n    <xhtml:link rel="alternate" hreflang="${code}" href="${SITE}${p}/university/${id}/" />`).join("");
  return LANGS.map(([, p]) => `  <url>\n    <loc>${SITE}${p}/university/${id}/</loc>${alternates}\n  </url>`);
});
writeFileSync(join(OUT, "sitemap.xml"), sitemap.replace(/^\s*<url><loc>[^<]*university\.html\?id=[^<]*<\/loc><\/url>\n/gm, "").replace("</urlset>", `${entries.join("\n")}\n</urlset>`));
console.log(`Готово: ${ids.size} закладів × ${LANGS.length} мови → _site, у sitemap ${listed.length} закладів`);
