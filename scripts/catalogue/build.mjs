// Builds the catalogue of everything in the game: node scripts/catalogue/build.mjs <folder> [lore.md]. The lore book is private and lives outside this repository. It gives away the story, so it isn't part of the website.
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
// the lore book, cut into its sections. Everything is escaped first, so only the marks below turn into tags
const id = (t) => t.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-'), inline = (t) => t.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\[([^\]]+)\]\(#([\w-]+)\)/g, '<a href="#lore/$2">$1</a>');
function markup(md) {
  const out = [], open = []; let row = 0, para = []; const flush = () => { if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`); para = []; }, shut = (n = 0) => { while (open.length > n) out.push(`</li></${open.pop()}>`); };
  for (const l of md.split('\n')) {
    const li = l.match(/^(\s*)(-|\d+\.) (.*)/), cells = /^\|/.test(l); if (row && !cells) { out.push('</tbody></table></div>'); row = 0; }
    if (li) { flush(); const deep = Math.floor(li[1].length / 2) + 1; if (deep > open.length) { const t = li[2] === '-' ? 'ul' : 'ol'; open.push(t); out.push(`<${t}><li>`); } else { shut(deep); out.push('</li><li>'); } out.push(inline(li[3])); }
    else if (cells) { flush(); shut(); if (/^\|[\s|:-]+$/.test(l)) continue; const c = l.replace(/^\||\|\s*$/g, '').split('|').map((v) => inline(v.trim())); out.push(row++ ? `<tr>${c.map((v) => `<td>${v}</td>`).join('')}</tr>` : `<div class="wide"><table><thead><tr>${c.map((v) => `<th>${v}</th>`).join('')}</tr></thead><tbody>`); }
    else if (/^#+ /.test(l)) { flush(); shut(); const t = l.replace(/^#+ /, ''); out.push(`<h3 id="${id(t)}">${inline(t)}</h3>`); } else if (!l.trim()) { flush(); if (!/^\s/.test(l)) shut(); } else para.push(l.trim());
  }
  flush(); shut(); if (row) out.push('</tbody></table></div>'); return out.join('');
}
const lore = []; if (process.argv[3]) { let part = ''; for (const bit of readFileSync(process.argv[3], 'utf8').split(/^(?=##? )/m)) { const [head, ...rest] = bit.split('\n'), t = head.replace(/^#+ /, ''); if (/^# Part/.test(head)) { part = t.replace(/^Part \d+: /, ''); if (!rest.join('').trim()) continue; } else if (/^# /.test(head)) continue; lore.push({ id: id(t), title: t.replace(/^Part \d+: /, ''), part, html: markup(rest.join('\n')) }); } console.log(`${lore.length} sections of lore`); }
writeFileSync(`${out}/lore.json`, JSON.stringify(lore));
const count = {}; for (const e of list) count[e.tab] = (count[e.tab] ?? 0) + 1; console.log(count, `${list.length} things, ${sheets.length} sheets, ${list.filter((e) => e.up == null).length} with no date`, list.filter((e) => e.pic == null && !e.icon && !['places', 'quests', 'rewards', 'letters'].includes(e.tab)).map((e) => e.id).join(' ')); console.log(updates.filter((u) => u.n).map((u) => `${u.date.slice(0, 16)} +${u.n} ${u.name.slice(0, 70)}`).join('\n')); console.log(readdirSync(out).join(' '));
