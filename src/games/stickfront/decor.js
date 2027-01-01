// What makes each room its own place: the walls, the shape of the ceiling, the lamps, what you can see through the back wall, and what's close to you.
// paper: what's on the walls.  low: the bottom of the walls.  roof: the shape of the top.  light: the lamps.  posts: the timbers up the wall, or none.
// nook: a hole in the back wall with another room behind it: [middle, how wide, how high, what's in it, { wall, view }].  near: things between you and the room: [what, x, o]. x under 0 counts from the far end.
// add: more furniture.
const V = 'view';
export const DECOR = {
  // ---------- Highcrown ----------
  home: { paper: 'patch', roof: 'gable', light: 'basket', add: [['bunting', 5.4, { w: 9 }], ['coats', 14.9, { n: 4 }], ['hangplants', 1.2, { up: 1, n: 1 }]], near: [['barrel', -1], ['basket', 1]] },
  school: { paper: 'rule', low: 'tile', roof: 'beams', light: 'globe', add: [['coats', 10.8, { n: 2 }], ['bunting', 9.4, { w: 15, letters: 1 }]], near: [['satchels', -1.4], ['bookpile', 1.2]] },
  pigeons: { paper: 'plank', low: 'none', roof: 'gable', light: 'lantern', posts: 'none', nook: [6.6, 2.6, 3.2, [], { [V]: 1, sill: 1.5 }], add: [['perch', 4.8, {}]], near: [['sack', -1], ['basket', .8]] },
  smith: { paper: 'soot', roof: 'vault', light: 'lantern', nook: [13, 5.6, 3.9, [['oven', 1.6, {}], ['toolwall', 4, {}]], { wall: '#5f5650' }], near: [['anvils', -1.3], ['bucket', 1]] },
  armour: { paper: 'check', roof: 'arches', light: 'candles', posts: 'none', add: [['tapestry', 6.9, { c: '#4a5f9a', w: 1.3 }], ['spears', 16.2, {}]], near: [['helmet', 1], ['crate', -1]] },
  potion: { paper: 'drip', low: 'drawers', roof: 'round', light: 'bulbs', posts: 'none', add: [['apothecary', 9, {}], ['hangplants', 5.2, { n: 2 }]], near: [['bottle', -1], ['plant', .8]] },
  tailor: { cloth: '#c9607f', paper: 'stripe', low: 'rail', roof: 'tent', light: 'globe', posts: 'none', nook: [6.7, 2.2, 3.4, [], { wall: '#b8748f' }], add: [['loom', 15.8, {}]], near: [['spools', 1.1], ['cloth', -1.2]] },
  inn: { paper: 'brick', low: 'plank', roof: 'gable', light: 'wheel', nook: [20, 3.4, 3.2, [['barrels', 1.7, {}]], { wall: '#8a6a4a' }], add: [['hams', 5.6, {}]], near: [['mug', 1.2], ['chairback', -1.4]] },
  throne: { paper: 'none', roof: 'arches', light: 'wheel', add: [['stained', 10.95, { c: '#6d63a8' }], ['tapestry', 14.9, { c: '#7a3f4f', w: 1.2 }]], near: [['column', .9], ['column', -.9]] },
  anchor: { paper: 'none', roof: 'arches', light: 'lantern', add: [['stained', 19.3, { c: '#2f8fb4' }], ['stained', 8.7, { c: '#2f8fb4' }], ['chains', 14, {}]], near: [['column', .9], ['column', -.9]] },
  library: { paper: 'damask', roof: 'round', light: 'globe', posts: 'none', add: [['ladder', 4.4, {}], ['gallery', 17, { w: 6 }], ['roundwin', 9, { y: 4.1 }]], near: [['bookpile', -1.3], ['bookpile', 1.1]] },
  guardhall: { paper: 'shield', roof: 'beams', light: 'wheel', nook: [28.6, 4.4, 3.8, [['barrels', 1.4, {}], ['weapons', 3.2, {}]], { wall: '#8c7a9a' }], add: [['hams', 20.4, {}], ['bunting', 14.4, { w: 10 }]], near: [['mug', 12.4], ['chairback', -1.4], ['barrel', .9]] },
  lodge: { paper: 'sprig', roof: 'gable', light: 'basket', add: [['coats', 11.9, { n: 2 }]], near: [['plant', .8]] },
  drillhall: { paper: 'mat', low: 'rope', roof: 'beams', light: 'lantern', nook: [19, 4, 3.8, [['weapons', 1, {}], ['weapons', 2.9, {}]], { wall: '#8f6a48' }], near: [['tyre', -1.2], ['bucket', 1]] },
  baths: { paper: 'tile', low: 'tile', roof: 'round', light: 'globe', posts: 'none', add: [['hangplants', 17.4, { n: 2 }], ['hangplants', 1.6, { n: 2 }]], near: [['fern', 1], ['duck', -1.2]] },
  boiler: { roof: 'rock', light: 'bulbs', near: [['rock', -1], ['rock', .8]] },
  under: { light: 'lantern', near: [['rock', 9.6], ['rock', -.8]] }, toothcave: { light: 'lantern', near: [['rock', .8], ['rock', -4]] }, nest: { roof: 'rock', light: 'lantern', near: [['twigs', 1], ['twigs', -1]] }, goatway: { light: 'lantern', near: [['hay', -1]] },
  goatcourt: { paper: 'hoof', roof: 'arches', light: 'candles', add: [['tapestry', 11.6, { c: '#7a3f8f', w: 1.6 }], ['tapestry', 20, { c: '#7a3f8f', w: 1.6 }]], near: [['hay', 1], ['hay', -1.2], ['column', 21.5]] },
  postloft: { paper: 'stamp', roof: 'gable', light: 'bulbs', posts: 'none', add: [['perch', 7, {}]], near: [['parcel', -1.3], ['parcel', .8]] },
  clockwork: { paper: 'none', roof: 'vault', light: 'lantern', add: [['gears', 1.3, { y: 5.2, k: 1 }], ['gears', 7.9, { y: 5.6, k: .7 }]], near: [['cog', -1], ['cog', .6]] },
  roomtwo: { paper: 'stripe', low: 'none', roof: 'gable', light: 'candles', posts: 'none', near: [['candle', -.9]] },
  kitchens: { paper: 'check', low: 'tile', roof: 'vault', light: 'lantern', add: [['pans', 9.6, { y: 4 }], ['hams', 15.4, {}]], near: [['pumpkin', .9], ['barrel', -1]] },
  nursery: { cloth: '#7f8fd0', paper: 'star', roof: 'tent', light: 'moon', posts: 'none', add: [['mobile', 8.4, {}]], near: [['blocks', -1.3], ['blocks', .9]] },
  belfry: { paper: 'none', roof: 'gable', light: 'lantern', nook: [4.9, 2.2, 3.6, [], { [V]: 1, sill: .9 }], near: [['rope', 7], ['barrel', -1]] },
  museum: { paper: 'damask', low: 'rail', roof: 'round', light: 'globe', posts: 'none', add: [['tapestry', 11.2, { c: '#3f6f6a', w: 1.1 }]], near: [['rail', 4], ['rail', 9]] },
  // ---------- Rootholm ----------
  juno: { paper: 'leaf', low: 'none', roof: 'round', light: 'basket', posts: 'bent', add: [['hangplants', 3.5, { n: 3 }]], near: [['fern', -1], ['plant', .8]] },
  kitchen: { paper: 'weave', low: 'plank', roof: 'round', light: 'basket', posts: 'bent', add: [['pans', 7.4, { y: 4.6 }], ['hangplants', 15.4, { n: 1 }]], near: [['pumpkin', 1], ['fern', -1]] },
  council: { cloth: '#5f9a5a', paper: 'weave', low: 'none', roof: 'tent', light: 'basket', posts: 'bent', nook: [8.2, 2.8, 3.6, [], { [V]: 1, sill: 1.5 }], near: [['fern', 1], ['fern', -1]] },
  mosshut: { paper: 'rule', roof: 'round', light: 'bulbs', posts: 'bent', near: [['bookpile', -1.1], ['fern', .8]] },
  underroots: { light: 'bulbs', near: [['roots', 1], ['roots', -1]] },
  lookout: { paper: 'plank', low: 'none', roof: 'gable', light: 'lantern', posts: 'bent', near: [['rope', .8], ['fern', -1]] },
  den: { cloth: '#b5453a', paper: 'none', roof: 'tent', light: 'lantern', add: [['hammock', 15, { y: 1.5 }]], near: [['roots', -1], ['crate', .8]] },
  rootshome: { paper: 'leaf', roof: 'round', light: 'basket', posts: 'bent', near: [['fern', .8]] },
  // ---------- Sandspire ----------
  bazaar: { paper: 'mosaic', roof: 'tent', light: 'glass', posts: 'none', add: [['baskets', 6.6, {}]], near: [['urn', 1], ['cloth', -1.2]] },
  bronze: { paper: 'mosaic', roof: 'arches', light: 'glass', posts: 'none', add: [['pans', 8.6, { y: 4.2, gold: 1 }]], near: [['urn', -1], ['bucket', .9]] },
  palace: { paper: 'lotus', roof: 'arches', light: 'glass', posts: 'none', near: [['column', .9], ['column', -.9]] },
  sunhome: { paper: 'lotus', roof: 'round', light: 'glass', posts: 'none', near: [['urn', .8]] },
  tiahouse: { paper: 'paws', roof: 'round', light: 'glass', posts: 'none', near: [['urn', -1]] },
  senaoffice: { paper: 'rule', roof: 'beams', light: 'glass', posts: 'none', add: [['plansrolls', 10.3, {}]], near: [['scrolls', -1.1], ['scrolls', .8]] },
  backroom: { paper: 'mosaic', roof: 'tent', light: 'glass', posts: 'none', add: [['baskets', 7.3, {}]], near: [['cloth', 1], ['urn', -1]] },
  pumproom: { light: 'bulbs', near: [['pipe', 1], ['rock', -1]] }, smalltomb: { paper: 'eyes', light: 'candles', near: [['urn', 1], ['column', -1]] }, sunanchor: { roof: 'rock', light: 'glass', near: [['rock', 1], ['rock', -1]] },
  queensroom: { cloth: '#7a5fa0', paper: 'star', roof: 'tent', light: 'glass', posts: 'none', add: [['candlerow', 6.4, {}]], near: [['urn', .9], ['plant', -1]] },
  // ---------- Emberfell ----------
  emberhome: { roof: 'gable', light: 'candles', near: [['logs', -1]] },
  berakitchen: { roof: 'gable', light: 'lantern', add: [['hams', 8.8, {}]], near: [['pumpkin', .9], ['barrel', -1]] },
  trade: { paper: 'knot', roof: 'beams', light: 'wheel', add: [['pelts', 15.4, {}]], near: [['crate', -1], ['horn', 1]] },
  hall: { paper: 'knot', roof: 'gable', light: 'wheel', near: [['mug', 6], ['mug', 10.4], ['barrel', -1]] },
  smokehouse: { light: 'lantern', near: [['barrel', -1], ['logs', 1]] }, skaldhouse: { paper: 'verse', roof: 'gable', light: 'candles', posts: 'none', near: [['drum', -1.1]] },
  skeghouse: { roof: 'gable', light: 'candles', add: [['cobweb', .8, {}], ['cobweb', -.8, {}]], near: [['crate', .9]] }, torvaldhouse: { paper: 'knot', light: 'wheel', near: [['mug', 1], ['logs', -1]] },
  mushcave: { light: 'bulbs', near: [['caps', 1], ['caps', -1]] }, emberanchor: { roof: 'rock', light: 'lantern', near: [['rock', 1], ['rock', -1]] },
  // ---------- the Lost Isle ----------
  lonehouse: { paper: 'sprig', roof: 'gable', light: 'globe', add: [['coats', 13.9, { n: 2 }]], near: [['chairback', -1.4], ['plant', .8]] },
  smallroom: { paper: 'star', roof: 'gable', light: 'moon', posts: 'none', near: [['blocks', -1.2]] },
  oakroom: { roof: 'round', light: 'basket', near: [['roots', .8], ['fern', -.9]] },
  longtable: { paper: 'stripe', roof: 'arches', light: 'wheel', near: [['chairback', 6], ['chairback', 13], ['chairback', -6]] },
  chalkroom: { paper: 'rule', low: 'rail', roof: 'beams', light: 'bulbs', posts: 'none', near: [['bookpile', -1]] },
  watchroom: { paper: 'none', roof: 'vault', light: 'candles', nook: [4.9, 1.8, 3.2, [], { [V]: 1, sill: 1.4 }], near: [['crate', -1]] },
  labroom: { paper: 'panel', light: 'bulbs', posts: 'none', near: [['pipe', 1], ['bottle', -1]] },
  podhouse: { paper: 'hex', roof: 'round', light: 'ring', posts: 'none', near: [['plant', -.9]] }, skyhome: { paper: 'hex', roof: 'round', light: 'ring', posts: 'none', near: [['plant', .8]] },
  diner: { paper: 'check', low: 'tile', roof: 'round', light: 'ring', posts: 'none', near: [['mug', -1.3], ['mug', 1.1]] },
};
/** A room with its own look put on it. */
export function dressed(key, R) { const D = DECOR[key]; if (!D) return R; return { ...R, ...D, set: [...(D.add ?? []).map(([k, x, o]) => [k, x < 0 ? R.w + x : x, o]), ...R.set] }; }
