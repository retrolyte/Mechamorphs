// The convoy's road across Karst. Four kinds of ground: open desert, the dunes, the canyon floor, and the climb out the far side
import { TRAILS, mid, wide, water } from './desert.js';
const T_ = (i, a = 0, b = 12) => TRAILS[i].slice(a, b + 1).map(([x, z]) => [x, z]);
const floorPt = z => { const m = mid(z), w = water(z); return [w < m ? Math.min(m + wide(z) - 16, w + 34) : Math.max(m - wide(z) + 16, w - 34), z]; };
// before the start, then each leg up to its checkpoint
const PRE = [[60, -600], [78, -500], [130, -420], [140, -372]];
export const LEGS = [
  { n: 'The desert road', end: 'Old town', pts: [[138, -330], [130, -270], [108, -190], [118, -110], [140, -60], [140, 0], [136, 44]] },
  { n: 'The dunes', end: 'The canyon rim', pts: [[118, 120], [60, 190], [-20, 250], [-86, 300], T_(1, 0, 0)[0]] },
  { n: 'The canyon', end: 'The narrows', pts: [...T_(1, 1, 11), floorPt(84), [-272, 40], [-275, 4]] },
  { n: 'The climb', end: 'The far gate', pts: [[-302, -17], [-338, -33], [-372, -56], [-394, -94], [-408, -142], [-411, -176], [-418, -214], [-428, -247], [-442, -279], [-460, -312], [-475, -346], [-484, -380]] }];
const raw = [...PRE, ...LEGS.flatMap(l => l.pts)];
// smooth it, then measure it: everything after this works in metres along the road
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), P = [], marks = []; let n = PRE.length;
const ends = LEGS.map(l => (n += l.pts.length) - 1);
for (let i = 0; i < raw.length - 1; i++) { if (i === PRE.length || ends.includes(i)) marks.push(P.length); const g = k => raw[Math.max(0, Math.min(raw.length - 1, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < 10; k++) P.push([cat(a[0], b[0], c[0], d[0], k / 10), cat(a[1], b[1], c[1], d[1], k / 10)]); } marks.push(P.length); P.push(raw[raw.length - 1]);
const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
export const START = D[marks[0]], STOPS = marks.slice(1).map(i => D[i] - START), LONG = STOPS[STOPS.length - 1];
// where the road is, s metres from the start. It goes on a little way before and after
export function road(s, out = {}) { s = Math.max(0, Math.min(D[D.length - 1], s + START)); let a = 0, b = D.length - 1; while (b - a > 1) { const m = (a + b) >> 1; D[m] <= s ? a = m : b = m; } const k = (s - D[a]) / (D[b] - D[a] || 1); out.x = P[a][0] + (P[b][0] - P[a][0]) * k; out.z = P[a][1] + (P[b][1] - P[a][1]) * k; out.yaw = Math.atan2(P[b][0] - P[a][0], P[b][1] - P[a][1]); return out; }
export const legAt = s => { const i = STOPS.findIndex(e => s < e - .01); return i < 0 ? STOPS.length - 1 : i; };
