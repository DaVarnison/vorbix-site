// Builds the catalogue of everything in the game: node scripts/catalogue/build.mjs <folder> [private folder]. The lore book, how to play, the making notes and the plans are private and live outside this repository. The catalogue gives away the story, so it isn't part of the website.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = fileURLToPath(new URL('.', import.meta.url)), root = fileURLToPath(new URL('../../', import.meta.url)), out = process.argv[2], GAME = 'src/games/stickfront'; if (!out) throw new Error('Say which folder to build into'); mkdirSync(out, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright'), js = (await build({ entryPoints: [`${here}draw.js`], bundle: true, write: false, format: 'iife', loader: { '.woff2': 'dataurl', '.woff': 'empty' } })).outputFiles[0].text;
const browser = await chromium.launch(), page = await browser.newPage(); page.on('pageerror', (e) => console.log(String(e))); page.on('console', (m) => m.text().startsWith('no picture') && console.log(m.text())); await page.setContent('<!doctype html><body>'); await page.addScriptTag({ content: js }); const { list, sheets, lines, isles, ...grid } = await page.evaluate(() => globalThis.gather()); await browser.close();
const save = (f, s) => writeFileSync(`${out}/${f}.webp`, Buffer.from(s.split(',')[1], 'base64')); sheets.forEach((s, i) => save(`pictures-${i}`, s)); lines.forEach((s, i) => save(`lines-${i}`, s)); for (const [k, v] of Object.entries(isles)) { save(`isle-${k}`, v.art); save(`isle-${k}-lines`, v.line); delete v.art; delete v.line; } delete isles.mark;

// when each thing first turned up, from the history
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 }), text = (ref) => { try { const files = git('ls-tree', '-r', '--name-only', ref, GAME).split('\n').filter((f) => f.endsWith('.js')); return files.map((f) => git('show', `${ref}:${f}`)).join('\n'); } catch { return ''; } };
const log = git('log', '--reverse', '--format=%h|%cI|%s', '--', GAME).trim().split('\n').map((l) => { const [id, date, ...s] = l.split('|'); return { id, date, name: s.join('|') }; }), live = text('origin/main'), seen = new Set(), updates = [];
const has = (all, e) => ["'", '"', '`'].some((q) => all.includes(q + (q === "'" ? (e.find ?? e.name).replaceAll("'", "\\'") : e.find ?? e.name) + q)) || (e.tab === 'letters' && e.about && all.includes(e.about.split('\n')[0].slice(0, 40))) || (e.tab === 'quests' && e.id.startsWith('open-') && all.includes({ 'open-fall': 'born(', 'open-make': 'designer(', 'open-yard': 'The training yard' }[e.id])) || (e.tab === 'animals' && all.includes(e.id)) || all.includes(`${e.find ?? e.name}: {`);
for (const u of log) { const all = text(u.id); let n = 0; list.forEach((e, i) => { if (!seen.has(i) && has(all, e)) { seen.add(i); e.up = updates.length; n++; } }); updates.push({ ...u, n }); }
for (const e of list) { if (has(live, e)) e.live = 1; delete e.find; }
// what we mean to build next, from the private folder: more rows for the end of the story
const home = process.argv[3], own = (f) => { try { return readFileSync(`${home}/${f}`, 'utf8'); } catch { return ''; } }, later = grid.chapters.findIndex((c) => c.later); for (const p of JSON.parse((home && own('plans.json')) || '[]')) { const was = list.find((e) => e.later && e.name === p.name); if (was) Object.assign(was, { facts: p.facts ?? [], about: p.about ?? was.about }); else list.push({ tab: 'quests', id: `plan-${p.id}`, name: p.name, group: 'Not built yet', about: p.about, facts: p.facts ?? [], ch: later, later: 1 }); }
for (const p of JSON.parse((home && own('puzzles.json')) || '[]')) list.push({ tab: 'puzzles', id: p.id, name: p.name, group: p.kind, isle: p.isle, about: p.ask, facts: [['Island', p.isle], ['The clue', p.clue], ['The answer', p.answer], ['You get', p.gives], ['Story step', p.step]].filter(([, v]) => v), live: 1, own: 1 });
// screens and animations, filmed from the game and kept in the private folder with their words
/** The update that first had it: git says when the word came in. */
function since(word) { const id = git('log', '--reverse', '--format=%h', `-S${word}`, '--', GAME).split('\n')[0], i = updates.findIndex((u) => u.id === id); return i < 0 ? updates.length - 1 : i; }
for (const m of JSON.parse((home && own('moves/moves.json')) || '[]')) { copyFileSync(`${home}/moves/${m.id}.webp`, `${out}/move-${m.id}.webp`); list.push({ tab: 'moves', id: m.id, name: m.name, group: m.kind, about: m.about, shot: `move-${m.id}.webp`, facts: m.facts ?? [], ...(live.includes(m.mark) ? { live: 1 } : null), up: since(m.mark) }); }
writeFileSync(`${out}/data.json`, JSON.stringify({ ...grid, isles, sheets: sheets.length, updates, list })); for (const [a, b] of [['secrets.html', 'index.html'], ['secrets.css', 'secrets.css'], ['secrets.js', 'secrets.js']]) copyFileSync(`${here}${a}`, `${out}/${b}`);
for (const f of ['grenze-gotisch/files/grenze-gotisch-latin-700-normal', 'alegreya-sans/files/alegreya-sans-latin-500-normal', 'alegreya-sans/files/alegreya-sans-latin-700-normal', 'patrick-hand/files/patrick-hand-latin-400-normal']) copyFileSync(`${root}node_modules/@fontsource/${f}.woff2`, `${out}/${f.split('/').pop()}.woff2`);
// the lore book, cut into its sections. Everything is escaped first, so only the marks below turn into tags
const TABS = ['outfits', 'weapons', 'items', 'people', 'faces', 'enemies', 'animals', 'skills', 'places', 'quests', 'rewards', 'letters']; let book = 'lore';
const id = (t) => t.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'), inline = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, (_, t, to) => `<a href="#${TABS.includes(to) ? to : `${book}/${to}`}">${t}</a>`);
function markup(md) {
  const out = [], open = []; let row = 0, para = []; const flush = () => { if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`); para = []; }, shut = (n = 0) => { while (open.length > n) out.push(`</li></${open.pop()}>`); };
  for (const l of md.split('\n')) {
    const li = l.match(/^(\s*)(-|\d+\.) (.*)/), cells = /^\|/.test(l); if (row && !cells) { out.push('</tbody></table></div>'); row = 0; }
    const cast = l.match(/^\{\{(\w+): (.+)\}\}$/); if (cast) { flush(); shut(); out.push(`<div class="cast" data-tab="${cast[1]}" data-names="${inline(cast[2])}"></div>`); continue; }
    if (li) { flush(); const deep = Math.floor(li[1].length / 2) + 1; if (deep > open.length) { const t = li[2] === '-' ? 'ul' : 'ol'; open.push(t); out.push(`<${t}><li>`); } else { shut(deep); out.push('</li><li>'); } out.push(inline(li[3])); }
    else if (cells) { flush(); shut(); if (/^\|[\s|:-]+$/.test(l)) continue; const c = l.replace(/^\||\|\s*$/g, '').split('|').map((v) => inline(v.trim())); out.push(row++ ? `<tr>${c.map((v) => `<td>${v}</td>`).join('')}</tr>` : `<div class="wide"><table><thead><tr>${c.map((v) => `<th>${v}</th>`).join('')}</tr></thead><tbody>`); }
    else if (/^#+ /.test(l)) { flush(); shut(); const t = l.replace(/^#+ /, ''); out.push(`<h3 id="${id(t)}">${inline(t)}</h3>`); } else if (!l.trim()) { flush(); if (!/^\s/.test(l)) shut(); } else para.push(l.trim());
  }
  flush(); shut(); if (row) out.push('</tbody></table></div>'); return out.join('');
}
// each book: a title, a line or two under it, then "# part" and "## section"
const books = {}; for (const [k, f] of [['lore', 'windloft-lore.md'], ['play', 'how-to-play.md'], ['notes', 'making-notes.md']]) { const md = home ? own(f) : ''; if (!md) continue; book = k; let part = ''; const [top, ...bits] = md.split(/^(?=##? )/m), all = [top, ...bits].filter((b) => b.trim()), sections = []; for (const bit of all.slice(1)) { const [head, ...rest] = bit.split('\n'), t = head.replace(/^#+ /, ''); if (/^# /.test(head)) part = t; else sections.push({ id: id(t), title: t, part, html: markup(rest.join('\n')) }); } books[k] = { intro: all[0].split('\n').slice(1).join(' ').trim().replaceAll('*', ''), sections }; console.log(`${k}: ${sections.length} sections`); }
writeFileSync(`${out}/lore.json`, JSON.stringify(books));
const count = {}; for (const e of list) count[e.tab] = (count[e.tab] ?? 0) + 1; console.log(count, `${list.length} things, ${sheets.length} sheets, ${list.filter((e) => e.up == null).length} with no date`, list.filter((e) => e.pic == null && !e.icon && !['places', 'quests', 'rewards', 'letters'].includes(e.tab)).map((e) => e.id).join(' ')); console.log(updates.filter((u) => u.n).map((u) => `${u.date.slice(0, 16)} +${u.n} ${u.name.slice(0, 70)}`).join('\n')); console.log(readdirSync(out).join(' '));
