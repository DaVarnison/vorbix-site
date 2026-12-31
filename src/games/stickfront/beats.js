// The painted night, as numbers: when everything in it happens and where. The painting is in midnight.js.
export const LEFT = 496, RIGHT = 1128, TOP = 480, SIZE = 375, DROP = 412, OUT = 8.15, CRACK = 10.6, LET = 11.5, HELD = 14, LAMP = [RIGHT - 139, TOP - 17];
export const cl = (v) => Math.max(0, Math.min(1, v)), ease = (v) => { const e = cl(v); return e * e * (3 - 2 * e); }, during = (t, a, b) => ease((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
/** Where it can be stopped and started: each part is one beat of the scene, in seconds. */
export const BEATS = [[0, 5.2], [5.2, 10.2], [10.2, 15.4], [15.4, 20], [20, 25]];
/** Where the camera is: time, across, down, how close. */
const EYE = [[0, 812, 484, .6], [2.4, 850, 484, .67], [5.2, RIGHT - 12, 482, 1.5], [8.3, RIGHT - 22, 480, 1.68], [10.2, RIGHT - 12, 500, 1.5], [11.6, RIGHT - 12, 515, 1.35], [14.2, RIGHT - 2, TOP + DROP - 30, 1.2], [16.8, RIGHT - 4, TOP + DROP - 35, 1.26], [20.2, 830, 670, .62], [24.4, LEFT + 6, TOP - 20, 1.42], [25, LEFT + 6, TOP - 20, 1.44]];
export const eyeAt = (t) => { const i = Math.max(0, EYE.findLastIndex((k) => k[0] <= t)), a = EYE[i], b = EYE[i + 1] ?? a, k = b === a ? 0 : ease((t - a[0]) / (b[0] - a[0])); return [1, 2, 3].map((j) => lerp(a[j], b[j], k)); };
/** How far it has fallen, t seconds in. It's caught with a bump. */
export const fallen = (t) => { if (t < LET) return 0; if (t < HELD) return DROP * ((t - LET) / (HELD - LET)) ** 2; const q = t - HELD; return DROP + Math.exp(-3.4 * q) * Math.sin(9 * q) * 26; };
/** Where it breaks, as parts of the picture, and how far each piece ends up from where it was: across, down, turned. */
export const CUTS = [[[0, 0], [.35, 0], [.35, .58], [.3, .64], [.375, .72], [.33, .8], [.4, 1], [0, 1]], [[.35, 0], [.74, 0], [.74, .58], [.69, .65], [.73, .72], [.65, .8], [.67, 1], [.4, 1], [.33, .8], [.375, .72], [.3, .64], [.35, .58]], [[.74, 0], [1, 0], [1, 1], [.67, 1], [.65, .8], [.73, .72], [.69, .65], [.74, .58]]], APART = [[-38, 26, -.14], [2, 9, .03], [42, 0, .14]];
