// The name on the front page. It leans with the wind, a letter at a time, and never goes anywhere.
import { WORLD_NAME } from './quest.js';
import { windy } from './mark.js';
import { h } from './ui.js';

/** The name of the world, in letters the breeze can move (sf-breeze in the stylesheet). over: our mark goes above the name, not under it. */
export function looseLogo(over) { return windy(`b.sf-logo.loose${over ? '.over' : ''}`, { 'aria-label': WORLD_NAME, role: 'img' }, h('span', {}, [...WORLD_NAME].map((c, i) => h('span', { 'aria-hidden': 'true', 'data-c': c, style: `--i:${i}` }, c)))); }
