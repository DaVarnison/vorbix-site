// Builds the catalogue of everything in the game: node scripts/catalogue/build.mjs <folder>. It gives away the story, so it isn't part of the website.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../../', import.meta.url)), out = process.argv[2], GAME = 'src/games/stickfront'; if (!out) throw new Error('Say which folder to build into'); mkdirSync(out, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright'), js = (await build({ entryPoints: [`${here}draw.js`], bundle: true, write: false, format: 'iife', loader: { '.woff2': 'dataurl', '.woff': 'empty' } })).outputFiles[0].text;
const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', (e) => console.log(String(e))); page.on('console', (m) => m.text().startsWith('no picture') && console.log(m.text())); await page.setContent('<!doctype html><body>'); await page.addScriptTag({ content: js }); const { list, sheets, ...grid } = await page.evaluate(() => globalThis.gather()); await browser.close();
sheets.forEach((s, i) => writeFileSync(`${out}/pictures-${i}.webp`, Buffer.from(s.split(',')[1], 'base64')));

// when each thing first turned up, from the history
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }), text = (ref) => { try { const files = git('ls-tree', '-r', '--name-only', ref, GAME).split('\n').filter((f) => f.endsWith('.js')); return files.map((f) => git('show', `${ref}:${f}`)).join('\n'); } catch { return ''; } };
const log = git('log', '--reverse', '--format=%h|%cI|%s', '--', GAME).trim().split('\n').map((l) => { const [id, date, ...s] = l.split('|'); return { id, date, name: s.join('|') }; }), live = text('origin/main'), seen = new Set(), updates = [];
const has = (all, e) => ["'", '"', '`'].some((q) => all.includes(q + (q === "'" ? e.name.replaceAll("'", "\\'") : e.name) + q)) || (e.tab === 'letters' && e.about && all.includes(e.about.split('\n')[0].slice(0, 40))) || (e.tab === 'animals' && all.includes(e.id)) || all.includes(`${e.name}: {`);
for (const u of log) { const all = text(u.id); let n = 0; list.forEach((e, i) => { if (!seen.has(i) && has(all, e)) { seen.add(i); e.up = updates.length; n++; } }); updates.push({ ...u, n }); }
for (const e of list) if (has(live, e)) e.live = 1;
writeFileSync(`${out}/data.json`, JSON.stringify({ ...grid, sheets: sheets.length, updates, list })); copyFileSync(`${here}page.html`, `${out}/index.html`);
for (const f of ['grenze-gotisch/files/grenze-gotisch-latin-700-normal', 'alegreya-sans/files/alegreya-sans-latin-500-normal', 'alegreya-sans/files/alegreya-sans-latin-700-normal']) copyFileSync(`${root}node_modules/@fontsource/${f}.woff2`, `${out}/${f.split('/').pop()}.woff2`);
const count = {}; for (const e of list) count[e.tab] = (count[e.tab] ?? 0) + 1; console.log(count, `${list.length} things, ${sheets.length} sheets, ${list.filter((e) => e.up == null).length} with no date`, list.filter((e) => e.pic == null && !e.icon && !['places', 'quests', 'rewards', 'letters'].includes(e.tab)).map((e) => e.id).join(' ')); console.log(updates.filter((u) => u.n).map((u) => `${u.date.slice(0, 16)} +${u.n} ${u.name.slice(0, 70)}`).join('\n')); console.log(readdirSync(out).join(' '));
