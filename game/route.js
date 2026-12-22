// The convoy's road. On Karst: four kinds of ground, open desert, the dunes, the canyon floor, and the climb out the far side.
// In Harrowgate: from the south dock round all three islands, over two bridges and back over two more. Harrowgate's runs backwards when the teams swap
import { TRAILS, mid, wide, water } from './desert.js';
let pk = 'karst'; try { pk = localStorage.getItem('foldframe.map') || 'karst'; } catch { } const CITY = pk === 'harrow';
const T_ = (i, a = 0, b = 12) => TRAILS[i].slice(a, b + 1).map(([x, z]) => [x, z]);
const floorPt = z => { const m = mid(z), w = water(z); return [w < m ? Math.min(m + wide(z) - 16, w + 34) : Math.max(m - wide(z) + 16, w - 34), z]; };
// before the start, then each leg up to its checkpoint. A leg's name is the stretch of road; its end is where the checkpoint is
const K_PRE = [[60, -600], [78, -500], [130, -420], [140, -372]];
const K_LEGS = () => [
  { n: 'The desert road', end: 'Old town', pts: [[138, -330], [130, -270], [108, -190], [118, -110], [140, -60], [140, 0], [136, 44]] },
  { n: 'The dunes', end: 'The canyon rim', pts: [[118, 120], [60, 190], [-20, 250], [-86, 300], T_(1, 0, 0)[0]] },
  { n: 'The canyon', end: 'The narrows', pts: [...T_(1, 1, 11), floorPt(84), [-272, 40], [-275, 4]] },
  { n: 'The climb', end: 'The far gate', pts: [[-302, -17], [-338, -33], [-372, -56], [-394, -94], [-408, -142], [-411, -176], [-418, -214], [-428, -247], [-442, -279], [-460, -312], [-475, -346], [-484, -380]] }];
// found by walking the streets: the widest way between the flags, never closer than ten metres to a wall or the water
const C_PRE = [[2.5, -742], [2.5, -722], [2.5, -705]], C_AT = ['The south dock', 'Exchange plaza', 'Container yard', 'Ironside terminal', 'The Great Lawn', 'Eastmere stadium', 'Rowhouse commons'], C_ROAD = ['Exchange row', 'The container bridge', 'The terminal road', 'The Ironside bridge', 'The stadium bridge', 'Rowhouse row'];
const C_PTS = [[[-2.5,-682.5],[-2.5,-654.2],[-2.5,-625.8],[-2.5,-597.5],[-27.5,-572.5],[-52.5,-547.5],[-52.5,-518.8],[-52.5,-490.0],[-52.5,-461.2],[-52.5,-432.5],[-37.5,-417.5],[-12.5,-417.5],[2.5,-402.5],[2.5,-382.5]],[[27.5,-382.5],[57.5,-352.5],[86.7,-352.5],[115.8,-352.5],[145.0,-352.5],[174.2,-352.5],[203.3,-352.5],[232.5,-352.5],[267.5,-317.5],[270.0,-280.0],[272.5,-242.5],[302.5,-212.5],[332.5,-212.5],[362.5,-212.5],[392.5,-212.5],[422.5,-212.5],[452.5,-212.5],[482.5,-212.5],[512.5,-212.5],[542.5,-212.5],[572.5,-212.5],[602.5,-212.5],[632.5,-212.5],[657.5,-237.5],[702.5,-242.5]],[[732.5,-237.5],[747.5,-222.5],[747.5,-192.9],[747.5,-163.2],[747.5,-133.6],[747.5,-103.9],[747.5,-74.3],[747.5,-44.6],[747.5,-15.0],[747.5,14.6],[747.5,44.3],[747.5,73.9],[747.5,103.6],[747.5,133.2],[747.5,162.9],[747.5,192.5],[737.5,202.5],[717.5,202.5],[702.5,217.5],[702.5,247.5]],[[697.5,252.5],[662.5,252.5],[632.5,212.5],[597.5,212.5],[562.5,212.5],[527.5,212.5],[522.5,207.5],[494.0,207.9],[465.6,208.3],[437.1,208.7],[408.7,209.0],[380.2,209.4],[351.7,209.8],[323.3,210.2],[294.8,210.6],[266.3,211.0],[237.9,211.3],[209.4,211.7],[181.0,212.1],[152.5,212.5],[127.5,237.5],[102.5,262.5],[77.5,287.5],[67.5,312.5],[37.5,342.5],[2.5,352.5]],[[-2.5,347.5],[-37.5,347.5],[-72.5,347.5],[-95.8,324.2],[-119.2,300.8],[-142.5,277.5],[-177.5,277.5],[-212.5,277.5],[-247.5,277.5],[-267.5,254.2],[-287.5,230.8],[-307.5,207.5],[-337.5,208.0],[-367.5,208.4],[-397.5,208.9],[-427.5,209.3],[-457.5,209.8],[-487.5,210.2],[-517.5,210.7],[-547.5,211.1],[-577.5,211.6],[-607.5,212.0],[-637.5,212.5],[-647.5,222.5],[-647.5,242.5],[-652.5,247.5]],[[-652.5,217.8],[-652.5,188.2],[-652.5,158.5],[-652.5,128.8],[-652.5,99.2],[-652.5,69.5],[-652.5,39.8],[-652.5,10.2],[-652.5,-19.5],[-652.5,-49.2],[-652.5,-78.8],[-652.5,-108.5],[-652.5,-138.2],[-652.5,-167.8],[-652.5,-197.5],[-672.5,-217.5],[-682.5,-217.5],[-697.5,-232.5],[-697.5,-242.5]]];
const C_LEGS = () => C_PTS.map((pts, i) => ({ n: C_ROAD[i], end: C_AT[i + 1], from: C_AT[i], pts }));
const PRE = CITY ? C_PRE : K_PRE, F_LEGS = CITY ? C_LEGS() : K_LEGS();
const raw = [...PRE, ...F_LEGS.flatMap(l => l.pts)];
// smooth it, then measure it: everything after this works in metres along the road
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), P = [], marks = []; let n = PRE.length;
const ends = F_LEGS.map(l => (n += l.pts.length) - 1);
for (let i = 0; i < raw.length - 1; i++) { if (i === PRE.length || ends.includes(i)) marks.push(P.length); const g = k => raw[Math.max(0, Math.min(raw.length - 1, k))], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for (let k = 0; k < 10; k++) P.push([cat(a[0], b[0], c[0], d[0], k / 10), cat(a[1], b[1], c[1], d[1], k / 10)]); } marks.push(P.length); P.push(raw[raw.length - 1]);
const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
export const START = D[marks[0]], F_STOPS = marks.slice(1).map(i => D[i] - START), LONG = F_STOPS[F_STOPS.length - 1];
// which way round: 0 as laid, 1 backwards (Harrowgate's second round). Everything reads these, so they change for everyone at once
export let REV = 0, STOPS = F_STOPS, LEGS = F_LEGS;
const R_LEGS = F_LEGS.map(l => ({ ...l, end: l.from, from: l.end })).reverse(), R_STOPS = [...F_STOPS.slice(0, -1).reverse().map(s => LONG - s), LONG];
// what fits under a checkpoint on the progress bar
export const SHORT = { 'The south dock': 'South dock', 'Exchange plaza': 'Exchange', 'Container yard': 'Containers', 'Ironside terminal': 'Ironside', 'The Great Lawn': 'Great Lawn', 'Eastmere stadium': 'Eastmere', 'Rowhouse commons': 'Rowhouse' };
export function flip(r) { REV = CITY && r ? 1 : 0; STOPS = REV ? R_STOPS : F_STOPS; LEGS = REV ? R_LEGS : F_LEGS; }
// where the road is, s metres from the start. It goes on a little way before and after
export function road(s, out = {}) { if (REV) s = LONG - s; s = Math.max(0, Math.min(D[D.length - 1], s + START)); let a = 0, b = D.length - 1; while (b - a > 1) { const m = (a + b) >> 1; D[m] <= s ? a = m : b = m; } const k = (s - D[a]) / (D[b] - D[a] || 1); out.x = P[a][0] + (P[b][0] - P[a][0]) * k; out.z = P[a][1] + (P[b][1] - P[a][1]) * k; out.yaw = Math.atan2(P[b][0] - P[a][0], P[b][1] - P[a][1]) + (REV ? Math.PI : 0); return out; }
export const legAt = s => { const i = STOPS.findIndex(e => s < e - .01); return i < 0 ? STOPS.length - 1 : i; };
