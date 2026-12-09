// Builds the GitHub Pages site into build/site/.
// The latest release is looked up in the browser (GitHub API), with the version
// from package.json as the fallback, so the page stays current between deploys.
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { build } from './build.mjs';
import { render, sheet } from './render.mjs';
import { items } from '../src/items.mjs';
import { blockName, itemName, LANGUAGES, NAMES, STRINGS } from '../src/i18n.mjs';
import { SHIPS } from '../src/vessels.mjs';
import { PEOPLE } from '../src/creatures/people.mjs';
import { HERD } from '../src/creatures/cattle.mjs';
import { GAME } from '../src/creatures/game.mjs';
import { PREDATORS } from '../src/creatures/predators.mjs';
import { WILD } from '../src/creatures/wild.mjs';
import { buildHats } from './build.mjs';
import { blocks, TEXTURES } from '../src/blocks.mjs';
import { SHIELDS, shieldPicture } from '../src/shields.mjs';
import { FILE_NAME as F, NS } from '../src/lib/constants.mjs';
import { SWARM } from '../src/swarm.mjs';

const OUT = 'build/site';
const RP = 'build/resource_pack';
const repo = process.env.GITHUB_REPOSITORY ?? process.env.SITE_REPO ?? 'ulfendk/minecraft-africa';
const [owner, name] = repo.split('/');

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function upscale(buf, k) {
  const src = PNG.sync.read(buf);
  const out = new PNG({ width: src.width * k, height: src.height * k });
  for (let y = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++) {
      const s = ((Math.floor(y / k) * src.width) + Math.floor(x / k)) * 4;
      out.data.set(src.data.subarray(s, s + 4), (y * out.width + x) * 4);
    }
  return PNG.sync.write(out);
}

const { creatures, models, version } = await build({ quiet: true });

/** Screen pixels per model pixel so a being fits its picture: `max` for small folk, smaller for giants and serpents. */
function fit(id, max, room) {
  const { min, max: hi } = models[id].geo.bounds;
  // Beings drawn bigger in game (`scale`) are drawn bigger here too, at the same scale.
  const k = creatures.find((m) => m.id === id)?.scale ?? 1;
  const extent = Math.max(hi[1] - Math.min(0, min[1]), (hi[2] - min[2]) * 0.6, (hi[0] - min[0]) * 0.8);
  return Math.min(max * k, room / extent);
}
await mkdir(join(OUT, 'img', 'beings'), { recursive: true });
await mkdir(join(OUT, 'img', 'items'), { recursive: true });

// Every being at the same scale, standing on the ground, plus the boats, the shields, the headwear and the ox cart.
for (const m of creatures) {
  const { geo, texture } = models[m.id];
  await writeFile(join(OUT, 'img', 'beings', `${m.id}.png`), render(geo.geometry, texture, { yaw: 35, size: 320, scale: fit(m.id, 7, 230), floor: true }));
}
await mkdir(join(OUT, 'img', 'ships'), { recursive: true });
for (const s of SHIPS) await writeFile(join(OUT, 'img', 'ships', `${s.id}.png`), render(models[s.id].geo.geometry, models[s.id].texture, { yaw: 130, pitch: 18, size: 480 }));
await writeFile(join(OUT, 'img', 'shields.png'), sheet(SHIELDS.map((s) => upscale(shieldPicture(s.design, { size: 32 }), 4)), { cols: SHIELDS.length, cell: 128 }));
await writeFile(join(OUT, 'img', 'helmets.png'), sheet(Object.values(buildHats()).map((h) => render(h.geo.geometry, h.texture, { yaw: 35, pitch: 20, size: 200 })), { cols: 3, cell: 200 }));
for (const b of blocks) await writeFile(join(OUT, 'img', 'items', `${b.id}.png`), upscale(TEXTURES[b.tex], 4));
// The building blocks side by side.
const BUILDING = blocks.filter((b) => b.kind !== 'wall');
await writeFile(join(OUT, 'img', 'blocks.png'), sheet(BUILDING.map((b) => upscale(TEXTURES[b.tex], 6)), { cols: 4, cell: 96 }));
// All of them side by side, for the README.
const lineupCell = 240;
await writeFile(join(OUT, 'img', 'lineup.png'), sheet(creatures.map((m) => render(models[m.id].geo.geometry, models[m.id].texture, { yaw: 35, size: lineupCell, scale: fit(m.id, 4.2, 190), floor: true })), { cols: 5, cell: lineupCell, background: [168, 64, 42, 255] }));
await writeFile(join(OUT, 'img', 'chariot.png'), render(models.ox_cart.geo.geometry, models.ox_cart.texture, { yaw: 140, pitch: 18, size: 400 }));
await writeFile(join(OUT, 'img', 'locust_swarm.png'), swarmScene());

/**
 * The locust banner: a dusty, darkening sky over a field of wheat and grass, with the swarm
 * (several frames of its buzz, side by side) rolling across it and the crops gone beneath.
 */
function swarmScene(W = 1200, H = 440) {
  const out = new PNG({ width: W, height: H });
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const put = (x, y, c, a = 1) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const d = (y * W + x) * 4;
    out.data.set([...mix([out.data[d], out.data[d + 1], out.data[d + 2]], c, a), 255], d);
  };
  const horizon = 330;
  const top = hex('#4a2614'), low = hex('#e6b46a');
  // The sky in pixel bands, the sun a pale disc through the dust.
  for (let y = 0; y < horizon; y++) {
    const band = Math.floor((y / horizon) * 14) / 13;
    for (let x = 0; x < W; x++) put(x, y, mix(top, low, band));
  }
  for (let y = 0; y < horizon; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - 1010, y - 110);
    if (d < 44) put(x, y, hex('#f6dca0'), 0.8); else if (d < 70) put(x, y, hex('#f0c880'), 0.25);
  }
  // A far line of acacias on the horizon.
  for (const [ax, w] of [[90, 70], [300, 50], [760, 60], [1120, 80]]) {
    for (let x = ax - 6; x < ax - 2; x++) for (let y = horizon - 34; y < horizon; y++) put(x, y, hex('#3a2416'));
    for (let x = ax - w / 2; x < ax + w / 2; x++) for (let y = horizon - 44; y < horizon - 32; y++) if (rnd() > 0.15) put(Math.round(x), y, hex('#3a2a18'));
  }
  // The ground: rows of wheat, eaten bare to the dirt under the swarm (x 180-860).
  const wheat = [hex('#d8b850'), hex('#b8962e')], grass = hex('#9a8a34'), dirt = hex('#7a5430');
  const cell = 10;
  for (let cy = horizon; cy < H; cy += cell) for (let cx = 0; cx < W; cx += cell) {
    // Bare in the middle, ragged at the edges, a few stalks left standing.
    const bare = rnd() < 1.25 - Math.abs(cx + cell / 2 - 520) / 300;
    const c = bare ? mix(dirt, hex('#5e3e22'), rnd() * 0.5) : cy < horizon + cell ? grass : mix(wheat[(cx / cell) % 2], grass, rnd() * 0.3);
    for (let y = cy; y < cy + cell; y++) for (let x = cx; x < cx + cell; x++) put(x, y, c);
  }
  // The swarm: frames of the buzz side by side, a smaller one further off, and stragglers.
  const g = models.locust_swarm.geo.geometry, tex = models.locust_swarm.texture;
  const buzz = models.locust_swarm.animations.animations[`animation.${NS}.locust_swarm.buzz`];
  const paste = (buf, ox, oy) => {
    const img = PNG.sync.read(buf);
    for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) {
      const s = (y * img.width + x) * 4;
      if (img.data[s + 3] > 10) put(ox + x, oy + y, [img.data[s], img.data[s + 1], img.data[s + 2]]);
    }
  };
  paste(render(g, tex, { yaw: 70, pitch: 12, size: 260, anim: buzz, time: 4.4 }), 860, 40);
  for (const [k, ox] of [[0, 120], [1, 360], [2, 600]]) paste(render(g, tex, { yaw: 30 + k * 40, pitch: 18, size: 480, anim: buzz, time: k * 1.7 }), ox, -10);
  for (let k = 0; k < 900; k++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd());
    const x = Math.round(560 + Math.cos(a) * r * 520), y = Math.round(200 + Math.sin(a) * r * 130);
    const c = rnd() > 0.5 ? hex('#4e4a1e') : hex('#8a7a3e');
    put(x, y, c); put(x + 1, y, c);
  }
  return PNG.sync.write(out);
}
for (const item of items) await writeFile(join(OUT, 'img', 'items', `${item.id}.png`), upscale(item.icon, 4));
await copyFile(join(RP, 'pack_icon.png'), join(OUT, 'img', 'icon.png'));
await copyFile(join(RP, 'pack_icon.png'), join(OUT, 'favicon.png'));

const releases = `https://github.com/${repo}/releases`;
const dl = (file) => `${releases}/latest/download/${file}`;

const ROOT_URL = `https://${owner}.github.io/${name}/`;
// The index of all our mods, which every mod's site links back to.
const INDEX_URL = `https://${owner}.github.io/minecraft-index/`;

/** Builds the page for one language. Pages for other languages live in a subfolder. */
function page(lang) {
  const L = LANGUAGES[lang];
  const t = STRINGS[lang];
  const up = L.dir ? '../' : '';
  const link = (href) => (text) => `<a href="${href}">${esc(text)}</a>`;
  const home = `${INDEX_URL}${L.dir ? L.dir + '/' : ''}`;
  const names = NAMES[L.locale];

  const beingCard = (m) => {
    const kind = m.god ? 'god' : m.wild === 'hostile' ? 'bound' : m.herd ? 'herd' : m.shoulder ? 'tame' : m.mount ? 'mount' : m.kind;
    const [where, what] = t.beings[m.id];
    return `
      <article class="card ${m.id}">
        <div class="portrait"><img src="${up}img/beings/${m.id}.png" alt="${esc(names[m.id])}" loading="lazy" width="320" height="320"></div>
        <div class="card-body">
          <h3>${esc(names[m.id])} <span class="kind ${kind}">${esc(t.kinds[kind])}</span></h3>
          <p>${esc(what)}</p>
          <p class="meta"><b>${esc(t.whereLabel)}:</b> ${esc(where)}</p>
        </div>
      </article>`;
  };
  const peopleHtml = [...PEOPLE, ...HERD].map(beingCard).join('');
  const gameHtml = GAME.map(beingCard).join('');
  const predatorHtml = PREDATORS.map(beingCard).join('');
  const wildHtml = WILD.map(beingCard).join('');
  // The swarm's numbers, straight from src/swarm.mjs; {cmd} is set as code.
  const swarmNumbers = {
    every: SWARM.every, chance: SWARM.chance, cooldown: SWARM.cooldown, life: SWARM.life, radius: SWARM.radius,
    hunger: SWARM.hunger, minutes: Math.round((SWARM.every * SWARM.chance) / 60),
  };
  const fill = (text) => esc(text).replace(/\{(\w+)\}/g, (_, k) => (k === 'cmd' ? `<code>/scriptevent ${NS}:swarm</code>` : String(swarmNumbers[k])));

  const shipHtml = SHIPS.map((sh) => `
      <article class="card">
        <div class="ship"><img src="${up}img/ships/${sh.id}.png" alt="${esc(names[sh.id])}" loading="lazy" width="480" height="480"></div>
        <div class="card-body"><h3>${esc(names[sh.id])}</h3><p>${esc(t.ships[sh.id])}</p></div>
      </article>`).join('');

  const itemHtml = [
    ...items.filter((i) => !i.hidden).map((i) => [i.id, itemName(L.locale, i)]),
    ...blocks.map((b) => [b.id, blockName(L.locale, b)]),
  ].map(([id, n]) => `
        <li><img src="${up}img/items/${id}.png" alt="" width="48" height="48"><span>${esc(n)}</span></li>`).join('');

  const switcher = Object.entries(LANGUAGES)
    .filter(([code]) => code !== lang)
    .map(([code, other]) => `<a class="lang" href="${up}${other.dir ? other.dir + '/' : ''}" hreflang="${other.htmlLang}" lang="${other.htmlLang}">${esc(other.label)}</a>`)
    .join('');
  const alternates = Object.values(LANGUAGES)
    .map((other) => `<link rel="alternate" hreflang="${other.htmlLang}" href="${ROOT_URL}${other.dir ? other.dir + '/' : ''}">`)
    .join('\n');

const html = `<!doctype html>
<html lang="${L.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
${alternates}
<link rel="icon" href="${up}favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500&display=swap" rel="stylesheet">
<style>
:root {
  --bg: #f0eee8; --surface: #ffffff; --ink: #1a1a22; --muted: #5e5a58; --line: #ddd6cc;
  --bg: #f6eedf; --accent: #a8402a; --accent-ink: #fff; --accent-2: #e8b04a; --chip: #ecdcc4; --hero-from: #5a1a2a; --hero-to: #e0802a;
}
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0e1016; --surface: #181b24; --ink: #ece8e0; --muted: #a8a29a; --line: #2e2c30;
    --accent: #f0a050; --accent-ink: #1a1008; --accent-2: #e8b04a; --chip: #2a2420; --hero-from: #2a0a14; --hero-to: #7a3a12;
  }
}
:root[data-theme="dark"] {
  --bg: #0e1016; --surface: #181b24; --ink: #ece8e0; --muted: #a8a29a; --line: #2e2c30;
  --accent: #e8b830; --accent-ink: #1a1008; --accent-2: #6a9ae8; --chip: #26242a; --hero-from: #0a1430; --hero-to: #6a4a12;
}
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; }
img { image-rendering: pixelated; max-width: 100%; }
a { color: var(--accent); }
h1, h2, h3 { font-family: "Pixelify Sans", system-ui, sans-serif; font-weight: 500; line-height: 1.15; letter-spacing: .01em; }
.wrap { max-width: 1100px; margin: 0 auto; padding: 0 16px; }
header.hero { color: #fff8ec; background: linear-gradient(180deg, var(--hero-from), var(--hero-to)); padding: 48px 0 56px; }
.hero .wrap { display: grid; grid-template-columns: auto 1fr; gap: 32px; align-items: center; }
.hero img.icon { width: 160px; height: 160px; border-radius: 12px; box-shadow: 0 8px 30px rgb(0 0 0 / .35); }
.hero h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); margin: 0 0 8px; }
.hero p { margin: 0 0 20px; font-size: 1.15rem; max-width: 52ch; color: #dfe3f7; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.btn { display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; border-radius: 10px; font-weight: 700; text-decoration: none; background: #ffd36b; color: #2b1d0e; box-shadow: 0 3px 0 #b8862c; }
.btn:hover { transform: translateY(-1px); }
.btn.ghost { background: transparent; color: #fff3df; box-shadow: inset 0 0 0 2px rgb(255 243 223 / .6); }
.version { font-size: .95rem; color: #dfe3f7; }
.which { margin: 16px 0 6px; background: rgb(0 0 0 / .22); border: 1px solid rgb(255 243 223 / .35); border-radius: 10px; padding: 10px 14px; max-width: 62ch; font-size: .95rem; color: #fff3df; }
.which b { color: #fff; }
.hero .langs { display: flex; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-top: -28px; margin-bottom: 8px; }
.hero .langs a { color: #fff3df; font-weight: 600; text-decoration: none; padding: 4px 12px; border-radius: 999px; box-shadow: inset 0 0 0 1.5px rgb(255 243 223 / .55); font-size: .9rem; }
.hero .langs a:hover { background: rgb(255 255 255 / .12); }
.version strong { color: #fff; }
main section { padding: 48px 0 8px; }
h2 { font-size: 2rem; margin: 0 0 8px; }
.lede { color: var(--muted); margin: 0 0 24px; max-width: 70ch; }
.steps { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; padding: 0; list-style: none; counter-reset: s; }
.steps li { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 16px 16px 16px 56px; position: relative; }
.steps li::before { counter-increment: s; content: counter(s); position: absolute; left: 16px; top: 14px; width: 28px; height: 28px; border-radius: 50%; background: var(--accent); color: var(--accent-ink); display: grid; place-items: center; font-weight: 700; }
.note { color: var(--muted); font-size: .92rem; }
h3.edition { margin: 18px 0 10px; font: 700 1.15rem/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 18px; }
.card { background: var(--surface); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; display: flex; flex-direction: column; }
.portrait { aspect-ratio: 1; display: grid; place-items: center; }
/* Each being in its own place: savanna sky above, golden grass below. */
.portrait { background: linear-gradient(180deg, #6aa8d8 0, #f0d8a8 70%, #c8a050 70%); }
.lion .portrait, .leopard .portrait, .hyena .portrait, .poacher .portrait { background: linear-gradient(180deg, #2a1a3a 0, #c85a2a 70%, #8a6a30 70%); }
.hippo .portrait, .crocodile .portrait { background: linear-gradient(180deg, #6aa8d8 0, #bcdcf0 70%, #4a7a6a 70%); }
.maasai_elder .portrait, .maasai_warrior .portrait { background: linear-gradient(180deg, #e8903a 0, #f8d8a0 70%, #a8402a 70%); }
.ship { background: linear-gradient(180deg, #5a9ad8 0, #bcdcf0 62%, #2a5a8a 62%); }
.ship img { width: 100%; height: auto; display: block; }
.kind { font: 600 .75rem/1 system-ui, sans-serif; padding: 3px 8px; border-radius: 999px; vertical-align: middle; background: var(--chip); color: var(--muted); }
.kind.hostile { background: #c0392b; color: #fff; }
.kind.companion, .kind.tame { background: #2f9a5a; color: #fff; }
.kind.god { background: #c8962a; color: #fff; }
.kind.bound { background: #7a2a8a; color: #fff; }
.kind.mount { background: #b8862a; color: #fff; }
.kind.herd { background: #8a5a24; color: #fff; }
.showcase { display: block; margin: 0 auto 16px; max-width: 720px; width: 100%; height: auto; }
.card .meta { color: var(--muted); font-size: .95rem; }
.card .drop { display: flex; align-items: center; gap: 8px; margin-bottom: 0; }
.portrait img { width: 100%; height: auto; }
.card-body { padding: 14px 16px 16px; }
.card h3 { margin: 0; font: 700 1.3rem/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; }
.card p { margin: 0 0 10px; }
.banner { margin: 0 0 20px; }
.banner img { display: block; width: 100%; height: auto; border-radius: 14px; image-rendering: pixelated; }
#locusts code { background: var(--chip); padding: 1px 6px; border-radius: 6px; font-size: .9em; }
.features { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; }
.feature { background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 18px; }
.feature h3 { margin: 0 0 6px; font: 700 1.1rem/1.2 system-ui, -apple-system, "Segoe UI", sans-serif; }
.feature p { margin: 0; color: var(--muted); }
.items { display: flex; flex-wrap: wrap; gap: 12px; list-style: none; padding: 0; }
.items li { display: flex; align-items: center; gap: 10px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; padding: 8px 14px 8px 8px; }
footer { margin-top: 56px; padding: 28px 0 40px; border-top: 1px solid var(--line); color: var(--muted); font-size: .9rem; }
@media (max-width: 640px) {
  .hero .wrap { grid-template-columns: 1fr; text-align: center; justify-items: center; }
  .hero img.icon { width: 112px; height: 112px; }
  .actions { justify-content: center; }
}
.reload { display: inline-grid; place-items: center; width: 30px; height: 30px; padding: 0; border: 0; border-radius: 50%; background: transparent; color: inherit; box-shadow: inset 0 0 0 1.5px currentColor; cursor: pointer; vertical-align: middle; }
.reload:hover, .reload:focus-visible { background: rgb(255 255 255 / .12); }
.reload svg { width: 16px; height: 16px; }
.langs span, .langs { align-items: center; }
.langs span { display: inline-flex; gap: 8px; }
.langs { gap: 8px; }
</style>
</head>
<body>
<header class="hero">
  <nav class="langs wrap"><a class="home" href="${home}">← ${esc(t.allMods)}</a><span>${switcher}<button class="reload" type="button" aria-label="${lang === 'da' ? 'Genindlæs' : 'Reload'}" title="${lang === 'da' ? 'Genindlæs' : 'Reload'}" onclick="location.replace(location.pathname + '?r=' + Date.now() + location.hash)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg></button></span></nav>
  <div class="wrap">
    <img class="icon" src="${up}img/icon.png" alt="" width="160" height="160">
    <div>
      <h1>${esc(t.name)}</h1>
      <p>${esc(t.tagline)}</p>
      <div class="actions">
        <a class="btn" id="download" href="${dl(`${F}.mcaddon`)}">⬇ ${esc(t.download)}</a>
        <a class="btn" href="${dl(`${F}-fabric.jar`)}">⬇ ${esc(t.downloadJava)}</a>
        <a class="btn ghost" href="${releases}">${esc(t.allVersions)}</a>
      </div>
      <p class="which">${t.which}</p>
      <p class="version" id="version">${esc(t.latestVersion)}: <strong>${esc(version)}</strong></p>
    </div>
  </div>
</header>
<main class="wrap">
  <section id="install">
    <h2>${esc(t.install)}</h2>
    <h3 class="edition">${esc(t.bedrockTitle)}</h3>
    <ol class="steps">
${t.steps(`<a href="${dl(`${F}.mcaddon`)}">${F}.mcaddon</a>`).map((step) => `      <li>${step}</li>`).join('\n')}
    </ol>
    <p class="note">${t.serverNote(link(dl(`${F}_BP.mcpack`)), link(dl(`${F}_RP.mcpack`)))}</p>
    <h3 class="edition">${esc(t.javaTitle)}</h3>
    <ol class="steps">
${t.javaSteps(
    `<a href="${dl(`${F}-fabric.jar`)}">${F}-fabric.jar</a>`,
    '<a href="https://fabricmc.net/use/installer/">Fabric Loader</a>',
    '<a href="https://modrinth.com/mod/fabric-api">Fabric API</a>',
    '<a href="https://modrinth.com/mod/geckolib">GeckoLib</a>',
  ).map((step) => `      <li>${step}</li>`).join('\n')}
    </ol>
    <h3 class="edition">${esc(t.upgradeTitle)}</h3>
    <ol class="steps">
${t.upgradeSteps.map((step) => `      <li>${step}</li>`).join('\n')}
    </ol>
    <p class="note">${t.upgradeServer}</p>
    <p>${t.upgradeJava}</p>
  </section>

  <section id="people">
    <h2>${esc(t.peopleTitle)}</h2>
    <p class="lede">${esc(t.peopleLede)}</p>
    <div class="grid">${peopleHtml}
    </div>
  </section>

  <section id="village">
    <h2>${esc(t.villageTitle)}</h2>
    <p class="lede">${esc(t.village)}</p>
  </section>

  <section id="game">
    <h2>${esc(t.gameTitle)}</h2>
    <p class="lede">${esc(t.gameLede)}</p>
    <div class="grid">${gameHtml}
    </div>
  </section>

  <section id="predators">
    <h2>${esc(t.predatorsTitle)}</h2>
    <p class="lede">${esc(t.predatorsLede)}</p>
    <div class="grid">${predatorHtml}
    </div>
  </section>

  <section id="wild">
    <h2>${esc(t.wildTitle)}</h2>
    <p class="lede">${esc(t.wildLede)}</p>
    <div class="grid">${wildHtml}
    </div>
  </section>

  <section id="locusts">
    <h2>${esc(names.locust_swarm)} <span class="kind hostile">${esc(t.locusts.badge)}</span></h2>
    <p class="lede">${esc(t.locusts.lede)}</p>
    <figure class="banner"><img src="${up}img/locust_swarm.png" alt="${esc(t.locusts.alt)}" loading="lazy" width="1200" height="440"></figure>
    <div class="features">
${t.locusts.facts.map(([title, text]) => `      <div class="feature"><h3>${esc(title)}</h3><p>${fill(text)}</p></div>`).join('\n')}
    </div>
  </section>

  <section id="ships">
    <h2>${esc(t.shipsTitle)}</h2>
    <p class="lede">${esc(t.shipsLede)}</p>
    <div class="grid">${shipHtml}
    </div>
  </section>

  <section id="places">
    <h2>${esc(t.placesTitle)}</h2>
    <div class="features">
${t.places.map(([title, text]) => `      <div class="feature"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('\n')}
    </div>
  </section>

  <section id="gear">
    <h2>${esc(t.gearTitle)}</h2>
    <p class="lede">${esc(t.gearLede)}</p>
    <img class="showcase" style="max-width:384px" src="${up}img/blocks.png" alt="" width="384" height="192" loading="lazy">
    <img class="showcase" style="max-width:${SHIELDS.length * 128}px" src="${up}img/shields.png" alt="" width="${SHIELDS.length * 128}" height="128" loading="lazy">
    <img class="showcase" style="max-width:600px" src="${up}img/helmets.png" alt="" width="600" height="400" loading="lazy">
    <img class="showcase" style="max-width:400px" src="${up}img/chariot.png" alt="${esc(names.ox_cart)}" width="400" height="400" loading="lazy">
    <div class="features">
${t.gear.map(([title, text]) => `      <div class="feature"><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`).join('\n')}
    </div>
  </section>

  <section id="items">
    <h2>${esc(t.itemsTitle)}</h2>
    <p class="lede">${esc(t.itemsLede)}</p>
    <ul class="items">${itemHtml}
    </ul>
  </section>
</main>
<footer>
  <div class="wrap">
    <p>${t.footerSource(link(`https://github.com/${repo}`), link(`https://github.com/${repo}/issues`))}</p>
    <p>${esc(t.footerLegal)}</p>
    <p>${lang === 'da' ? 'Kan du lide vores mods? Støt os på' : 'Enjoy our mods? Support us on'} ${link('https://github.com/sponsors/ulfendk')('GitHub Sponsors')} · ${link('https://buymeacoffee.com/ulfendk')('Buy Me a Coffee')}</p>
    <p>${link(home)(`← ${t.allMods}`)}</p>
  </div>
</footer>
<script>
// Latest release from GitHub
fetch('https://api.github.com/repos/${owner}/${name}/releases/latest')
  .then((r) => (r.ok ? r.json() : null))
  .then((rel) => {
    if (!rel || !rel.tag_name) return;
    const date = new Date(rel.published_at).toLocaleDateString('${L.dateLocale}', { year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('version').innerHTML = '${t.latestVersion}: <strong>' + rel.tag_name.replace(/^v/, '') + '</strong> · ${t.released} ' + date;
  })
  .catch(() => {});

// Reload when a new release has been published. The site is redeployed with every release
// and writes version.json; compare it with the version this page was built with.
const PAGE_VERSION = '${version}';
let reloading = false;
function checkForUpdate() {
  if (reloading || document.hidden) return;
  fetch('${up}version.json?t=' + Date.now(), { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((v) => {
      if (!v || !v.version || v.version === PAGE_VERSION) return;
      // Reload once per new version: if the cached page is still the old one, don't loop.
      let tried = null;
      try { tried = sessionStorage.getItem('africa-reloaded-for'); } catch {}
      if (tried === v.version) return;
      try { sessionStorage.setItem('africa-reloaded-for', v.version); } catch {}
      reloading = true;
      location.reload();
    })
    .catch(() => {});
}
setInterval(checkForUpdate, 10 * 60 * 1000);
checkForUpdate();
document.addEventListener('visibilitychange', checkForUpdate);
</script>
</body>
</html>
`;
  return html;
}

for (const [lang, L] of Object.entries(LANGUAGES)) {
  const dir = join(OUT, L.dir);
  await mkdir(dir, { recursive: true });
  await writeFile(join(dir, 'index.html'), page(lang));
}
await writeFile(join(OUT, '.nojekyll'), '');
await writeFile(join(OUT, 'version.json'), JSON.stringify({ version }) + '\n');
console.log(`Site written to ${OUT}/ (${Object.keys(LANGUAGES).join(' + ')}, repo ${repo})`);
