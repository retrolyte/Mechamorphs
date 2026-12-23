// The sky carriers over Greywater: each side gets one partway through Attrition. Each is a giant mech folded up and lying face down,
// with the flight deck on its back: its arms folded along its sides, the fists out front as the bow, the head tucked between them,
// the legs running back and climbing like a tail, with the soles of its feet as the engines, and its backpack standing up as the bridge.
// Its six lift fans are in its shoulders, elbows and hips. You can come in on your side's deck, man its guns, or step off and drop
// into the city. Break the fans and it comes down, and what comes down stays down: the wreck lies where it fell, burning
import { NET } from './net.js';
import * as T from 'three';
import { loft, box, cyl, lathe, build } from './parts.js';
import { HULLS, SEA, floor, ground, sight, rz } from './city.js';
import { G, damp, wrap, rand } from './unit.js';
import { armour, Part } from './titan.js';
const V = T.Vector3, clamp = T.MathUtils.clamp, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, t1 = new V(), t2 = new V(), t3 = new V();
const H1 = '#4b5358', H2 = '#3a4146', H3 = '#687177', DK = '#2a3034', INK = '#14191d', CHALK = '#b9b5a6', HAZ = '#b98a24', SIDE_ = ['#4fb4ff', '#ff5a4a'];
export const ALT = 150, SKY_TICKETS = 40;
// solid, in the carrier's own space: x across (left positive), z toward the bow, y up from the deck
const BOXES = [[-32, 32, -96, 96, -3, 0], [-32, 32, -96, 96, -38, -3], [32, 48, -8, 152, -16, 0], [-48, -32, -8, 152, -16, 0], [32, 48, -4, 82, -34, -16], [-48, -32, -4, 82, -34, -16], [11, 29, -124, -96, -24, -1], [-29, -11, -124, -96, -24, -1], [11, 29, -150, -124, -14, 4], [-29, -11, -150, -124, -14, 4], [11, 29, -178, -150, -8, 10], [-29, -11, -178, -150, -8, 10], [9, 31, -196, -176, -6, 28], [-31, -9, -196, -176, -6, 28], [-11, 11, -84, -44, 0, 22], [-9, 9, -80, -58, 22, 32], [-11, 11, 96, 130, -24, 12], [33, 55, 64, 96, 0, 8], [-55, -33, 64, 96, 0, 8]].map(([x0, x1, z0, z1, y0, y1]) => ({ x0, x1, z0, z1, y0, y1 }));
const FANS = [[62, -64], [62, 0], [62, 64], [-62, -64], [-62, 0], [-62, 64]], FN = ['Left aft fan', 'Left middle fan', 'Left fore fan', 'Right aft fan', 'Right middle fan', 'Right fore fan'];
const GUNS = [[40, 104, 0], [-40, 104, 0], [24, -88, Math.PI], [-24, -88, Math.PI]], GN = ['Left fist gun', 'Right fist gun', 'Left hip gun', 'Right hip gun'];
const CANNONS = [[49.5, 32, Math.PI / 2], [-49.5, 32, -Math.PI / 2]], CNN = ['Left broadside', 'Right broadside'];
// artillery on its shoulders: it lobs heavy shells down onto the city
const ARTY = [[45, 80, 0], [-45, 80, 0]], ARN = ['Left shoulder cannon', 'Right shoulder cannon'], AY = 10.6, AGR = 9;

export class SkyCarrier {
  constructor(scene, team) {
    this.scene = scene; this.team = team; this.on = {}; this.p = new V(); this.yaw = 0; this.y = ALT; this.sp = 0; this.w = 0; this.phase = ''; this.t = 0; this.open = 0; this.k = 0; this.kz = 0; this.hitT = 0; this.small = 0; this.sky = 1;
    this.g = new T.Group(); this.g.visible = false; scene.add(this.g); this.tm = armour(); this.cm = armour({ color: SIDE_[team] }); this.cm.fin.value = 2; this.glow = new T.MeshBasicMaterial({ color: SIDE_[team] }); this.jet = new T.MeshBasicMaterial({ color: '#000' });
    this.hull = { on: 0, x: 0, y: 0, z: 0, s: 0, c: 1, k: 0, kz: 0, r2: 200 * 200, hull: 1, sky: this, boxes: BOXES.map(b => ({ ...b })) }; HULLS.push(this.hull);
    this.fans = FANS.map((q, i) => Object.assign(new Part(this, FN[i], 'fan', 5200, 18), { at: q, side: q[0] > 0 ? 0 : 1 }));
    this.guns = GUNS.map((q, i) => Object.assign(new Part(this, GN[i], 'gun', 2600, 5), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 2, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.cannons = CANNONS.map((q, i) => Object.assign(new Part(this, CNN[i], 'cannon', 3600, 6), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 4, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.arty = ARTY.map((q, i) => Object.assign(new Part(this, ARN[i], 'arty', 3600, 6), { at: q, rest: q[2], ty: q[2], tp: .5, cd: 6, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.parts = [...this.fans, ...this.guns, ...this.cannons, ...this.arty];
    this.crew = { hp: 1, max: 1, dead: 1, name: team ? 'Their sky carrier' : 'Our sky carrier', team, p: new V(), hits: new Map(), ship: 1, charge() { }, w: { gun: 'deck guns', n: 'Sky carrier' } };
    this.model();
  }
  mesh(list, mat, at = this.g) { const g = build(list, {}, mat), m = g.children[0]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; at.add(m); return m; }
  model() {
    const a = [], c = [], L = [], HOSE = '#22282b', deckM = (w, d, x, z, k = CHALK) => a.push(box(w, .1, d, k, [x, .06, z], 0, .02));
    // a solid run along the body: slices of [z, width, height, corner, middle height, middle across]
    const run = (rings, col) => loft(rings.map(([z, w, h, ch, y, x = 0]) => [z, w, h, ch, -y, x]), col, { r: [90, 0, 0] });
    const drum = (x, y, z, r, w, col = H3) => { a.push(cyl(r, r, w, col, [x, y, z], [0, 0, 90], 22), cyl(r * .55, r * .55, w + 1, 'G', [x, y, z], [0, 0, 90], 14)); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4; a.push(cyl(r * .1, r * .1, w + .6, 'G', [x, y + Math.sin(q) * r * .78, z + Math.cos(q) * r * .78], [0, 0, 90], 6)); } };
    // a straight piece between two points: hoses, rods
    const rod = (p, q, r, col, seg = 10) => { const A = new V(...p), B = new V(...q), d = B.clone().sub(A), n = d.length(), g = new T.CylinderGeometry(r, r, n, seg); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return { g: g.toNonIndexed(), c: col }; };
    // a hydraulic ram: a sleeve, a bright rod sliding out of it, and a pin at each end
    const ram = (p, q, r = 1.6) => { const m = p.map((v, i) => v + (q[i] - v) * .55), m2 = p.map((v, i) => v + (q[i] - v) * .5); a.push(rod(p, m, r, H3, 12), rod(m2, q, r * .55, 'G', 10), rod(m.map((v, i) => v - (q[i] - p[i]) * .02), m.map((v, i) => v + (q[i] - p[i]) * .02), r * 1.25, H2, 12)); for (const e of [p, q]) a.push(cyl(r * 1.2, r * 1.2, r * 2.6, 'G', e, [0, 0, 90], 10)); };
    const hose = (pts, r = .9) => { for (let i = 0; i < pts.length - 1; i++) a.push(rod(pts[i], pts[i + 1], r, HOSE, 8)); for (const p of pts.slice(1, -1)) a.push(cyl(r * 1.5, r * 1.5, r * 2, 'G', p, [0, 0, 90], 8)); };
    // ---- the flight deck, plated over its back ----
    a.push(box(64, 3, 192, DK, [0, -1.5, 0], 0, .4)); for (let z = -88; z <= 88; z += 16) a.push(box(62, .5, .8, '#2b3134', [0, -.5, z], 0, .05));
    for (let z = -84; z < 90; z += 12) deckM(.8, 6, 0, z); for (const x of [-14, 14]) deckM(.5, 176, x, -4); for (const x of [-15.2, 15.2]) deckM(.25, 176, x, -4, HAZ);
    for (let i = 0; i < 9; i++) deckM(1.2, 3.2, -9.6 + i * 2.4, 92, i % 2 ? HAZ : INK); for (const [x, z] of [[-24, 30], [24, -20], [-24, -10], [24, 60]]) for (const s of [-1, 1]) { deckM(9, .35, x, z + s * 6, HAZ); deckM(.35, 12, x + s * 4.5, z, HAZ); }
    for (const z of [-30, 36]) a.push(box(64.2, .16, .5, INK, [0, .04, z], 0, .02)); for (let z = -92; z <= 92; z += 8) for (const s of [-1, 1]) L.push(box(.5, .3, .9, 'L', [s * 31.6, .15, z], 0, .05));
    // ---- the torso, face down under the deck: a deep chest, ribbed belly and pelvis, with its core glowing through the chest ----
    a.push(run([[16, 60, 30, 5, -17], [60, 64, 36, 6, -19], [90, 60, 30, 6, -17], [97, 46, 22, 5, -14]], H1), run([[-24, 42, 26, 4, -16], [18, 46, 28, 4, -17]], H2), run([[-66, 46, 24, 4, -15], [-52, 56, 30, 5, -17], [-22, 50, 28, 4, -17]], H1));
    for (const s of [-1, 1]) a.push(box(27, 3, 36, H3, [s * 15, -37.4, 62], [0, 0, s * 7], .8), box(10, 2.4, 24, H2, [s * 27.4, -31, 30], [0, 0, s * 26], .5), box(16, 3, 20, H3, [s * 13, -32.6, -44], [0, 0, s * 10], .6), box(3, 14, 30, H2, [s * 30.6, -22, 62], [0, 0, s * -10], .6), box(.3, 3, 8, HAZ, [s * 32.2, -22, 52], [0, 0, s * -10], .1));
    for (let z = -18; z <= 14; z += 8) a.push(box(38, 2.6, 5, H3, [0, -31.4, z], 0, .6)); a.push(box(16, 5, 16, H3, [0, -33, -62], 0, 1), box(6, 3, 60, H2, [0, -38.6, 56], 0, .8));
    L.push(box(4, .5, 14, 'L', [0, -40.2, 62], 0, .1)); for (const s of [-1, 1]) L.push(box(.5, .5, 18, 'L', [s * 4.6, -39.4, 62], 0, .05));
    for (let z = -12; z <= 12; z += 12) c.push(box(15, .25, .5, '#fff', [0, -32.9, z], 0, .05));
    // its sides: hoses along the flanks and rams to the shoulders
    for (const s of [-1, 1]) { hose([[s * 32, -24, -60], [s * 32.6, -27, 0], [s * 32.4, -28, 60], [s * 31, -22, 92]], 1.1); hose([[s * 32.2, -16, -58], [s * 32.8, -18, 0], [s * 32.6, -19, 56]], .8); ram([s * 30, -26, 44], [s * 38, -18, 72], 1.8); }
    // ---- the head, between the fists, looking out over the bow ----
    a.push(box(14, 16, 12, 'G', [0, -6, 98], [-20, 0, 0], .8)); for (const s of [-1, 1]) { ram([s * 8, -16, 90], [s * 6, -3, 104], 1.3); hose([[s * 3, -14, 92], [s * 3.4, -9, 98], [s * 3, -4, 103]], .8); hose([[s * 10.5, -18, 92], [s * 11, -12, 100], [s * 10, -8, 104]], .7); }
    a.push(loft([[-18, 18, 22, 4, 112], [-4, 22, 26, 5, 112], [6, 22, 25, 5, 111.5], [11, 17, 20, 4, 110.5], [13, 11, 13, 3, 110]], H1)); // the helmet, chin down near the deck line, crown up above it
    a.push(box(20, 7, 3, H3, [0, -7.5, 124], [12, 0, 0], .8), box(18, 3, 6, H3, [0, 5.6, 122.6], [-22, 0, 0], .6), box(10, 2.4, 2.6, INK, [0, -13, 125], 0, .3), box(2.4, 6, 24, H3, [0, 13.4, 108], [6, 0, 0], .5));
    for (const s of [-1, 1]) a.push(box(5, 15, 16, H3, [s * 12.4, -1, 110], [0, 0, s * -6], 1), box(.4, 3, 7, HAZ, [s * 15.1, 1, 110], [0, 0, s * -6], .1), box(2, 2, 14, H2, [s * 8, 12, 114], [-10, s * 14, 0], .3), cyl(.5, .5, 14, 'G', [s * 13, 9, 100], [-30, 0, 0], 6), cyl(2.4, 2.4, 2, 'G', [s * 15.2, -1, 110], [0, 0, 90], 12));
    for (const s of [-1, 1]) { const x = s * 40, X = s * 20;
      // ---- an arm, folded at its side: shoulder, upper arm tucked under, elbow at the waist, forearm along the top, tapering to a point out front ----
      drum(s * 36, -11, 80, 9, 9); a.push(loft([[-2, 26, 34, 5, 80, s * 44], [5, 26, 33, 6, 80, s * 45], [9, 20, 28, 5, 80.5, s * 46], [10.4, 12, 20, 3, 81, s * 46.5]], H3), box(3, 12, 32, H2, [s * 58, 1, 80], [0, 0, s * -24], .8), box(.4, 6, 20, HAZ, [s * 59.8, 2, 80], [0, 0, s * -24], .1), box(16, 1.6, 2.4, H2, [s * 45, 9.8, 92], [20, 0, 0], .3)); L.push(box(.5, .5, 10, 'L', [s * 56.6, 6.4, 80], [0, 0, s * -24], .05));
      a.push(run([[0, 16, 16, 3.5, -24, x], [80, 17, 17, 3.5, -24, x]], H2), box(3, 12, 54, H3, [x + s * 9.2, -24, 40], 0, .6), box(14, 3, 50, H3, [x, -33, 40], 0, .6));
      drum(x, -15, 0, 9.5, 20); a.push(box(15, 12, 9, H2, [x, -27, -4], [24, 0, 0], .8));
      ram([x + s * 9.6, -13, 42], [x + s * 10, -26, 6], 1.9); ram([x - s * 9, -28, 50], [x - s * 8.6, -16, 8], 1.5);
      a.push(run([[-6, 15, 15, 3.5, -8, x], [100, 16, 16, 3.5, -8, x], [110, 15, 15, 3.5, -8, x]], H1));
      hose([[x - s * 7.6, -14.6, -2], [x - s * 8, -15.6, 50], [x - s * 7.6, -15, 108]], 1); hose([[x - s * 4.6, -16.2, 2], [x - s * 5, -16.8, 50], [x - s * 4.6, -16.4, 106]], .8);
      for (let z = 2; z < 104; z += 14) { a.push(box(2, 11, 13, (z / 14 | 0) % 2 ? H1 : H3, [x + s * 8.6, -7, z + 6], [0, 0, s * -5], .5)); if ((z / 14 | 0) % 3 === 1) a.push(box(.3, 2.4, 3.6, HAZ, [x + s * 9.8, -6, z + 8], [0, 0, s * -5], .1)); }
      a.push(box(19, 18, 7, H3, [x, -8, 111], 0, 1.2), cyl(2.2, 2.2, 20, 'G', [x, -12, 111], [0, 0, 90], 12)); L.push(box(.4, 1, 14, 'L', [x + s * 9.7, -8, 111], 0, .1));
      // the hand: fingers curled under, and an armoured prong over them coming to a point
      a.push(run([[113, 16, 16, 3.5, -8, x], [128, 14.5, 14, 3.5, -8.5, x], [142, 9, 9, 2.6, -9.5, x], [152, 3.4, 3.6, 1.1, -10.6, x], [157, .8, 1, .35, -11.2, x]], H2), run([[114, 8, 2.6, .9, -.3, x], [148, 2.4, 1.6, .5, -6.2, x]], H3));
      for (const q of [-1, 1]) a.push(box(1.2, 9, 30, H1, [x + q * 6.8, -8.6, 131], [0, q * 11, 0], .4)); L.push(box(.4, .7, 14, 'L', [x + s * 5.4, -7, 140], [0, s * 16, 0], .05), box(.4, .7, 14, 'L', [x - s * 5.4, -7, 140], [0, -s * 16, 0], .05));
      for (let k = 0; k < 3; k++) a.push(box(3, 3, 15, H1, [x + (k - 1) * 4.4, -17.6, 124], [-10, 0, 0], .5), cyl(1.8, 1.8, 3.6, 'G', [x + (k - 1) * 4.4, -16.4, 116.4], [0, 0, 90], 10));
      a.push(box(4.6, 6, 14, H1, [x - s * 8.8, -11, 122], [0, s * 14, 0], .8), cyl(2, 2, 6, 'G', [x - s * 8.8, -11, 115], [0, 0, 90], 10));
      // ---- a leg, running back and climbing like a tail: hip, thigh, knee, shin, and the foot swept up with its sole as the engine ----
      drum(X, -16, -56, 9, 12); a.push(run([[-56, 19, 19, 4, -15, X], [-90, 18, 18, 4, -11, X], [-121, 17, 17, 4, -7, X]], H1), box(14, 3, 54, H3, [X, -22.4, -90], [8.4, 0, 0], .8), box(2, 12, 40, H3, [X + s * 10, -12, -92], [8.4, 0, 0], .6));
      ram([X * .6, -28, -42], [X, -16, -116], 2); ram([X + s * 9.4, -5, -60], [X + s * 9.6, 0, -114], 1.5); hose([[X - s * 9.4, -14, -60], [X - s * 10, -11, -90], [X - s * 9.6, -6, -118]], 1);
      drum(X, -6, -124, 9.5, 20); a.push(box(16, 5, 15, H3, [X, -15, -126], [-14, 0, 0], .8));
      a.push(run([[-124, 16, 16, 4, -5, X], [-150, 17, 17, 4, 1, X], [-174, 18, 18, 4, 7, X]], H2), box(15, 3, 50, H3, [X, -8.6, -150], [15, 0, 0], .8));
      for (let z = -170; z < -128; z += 12) a.push(box(2, 12, 10, H3, [X + s * 9.6, -5 + (-124 - z) * .24, z], [15, 0, s * -4], .5));
      ram([X, 4, -130], [X, 16, -170], 1.8); ram([X - s * 6, -14, -138], [X - s * 6, -4, -178], 1.4); hose([[X + s * 9.6, -14, -128], [X + s * 10, -8, -150], [X + s * 9.6, 0, -172]], .9);
      a.push(cyl(6.4, 6.4, 16, 'G', [X, 8, -178], [0, 0, 90], 14), cyl(7.4, 7.4, 3, H3, [X + s * 8, 8, -178], [0, 0, 90], 16));
      { const th = -18 * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th), F = (dx, dy, dz) => [X + dx, 13 + dy * cs - dz * sn, -187 + dy * sn + dz * cs], fr = [-18, 0, 0];
        a.push(box(22, 32, 14, H1, F(0, 0, 0), fr, 2), box(20, 9, 12, H3, F(0, -17, 4), fr, 1), box(24, 6, 16, H3, F(0, 16.5, -.5), fr, 1.4), box(17, 24, 1.4, INK, F(0, 0, -7.4), fr, .4), box(2.4, 26, 3, HAZ, F(s * 10.2, 0, -6), fr, .3), box(1.8, 26, 18, H3, F(s * 12, 3, 1), fr, .6), box(1.4, 20, 12, H2, F(-s * 11.6, 1, 0), fr, .5));
        for (let i = 0; i < 6; i++) L.push(box(13, .9, .4, 'L', F(0, -10 + i * 4, -8.2), fr, .1)); }
      // the hip armour out to the hip fan
      a.push(box(24, 4, 30, H3, [s * 40, -5, -64], [0, 0, s * -8], 1), box(.4, 5, 20, HAZ, [s * 52, -6.5, -64], [0, 0, s * -8], .1)); ram([s * 31, -20, -50], [s * 44, -9, -60], 1.6);
      // ---- the lift fans: in its shoulders, elbows and hips, each in a heavy armoured pod on a hinge drum ----
      for (const [fx, fz] of FANS.filter(f => Math.sign(f[0]) === s)) {
        for (let i = 0; i < 8; i++) { const an = (i + .5) * 45, r = an * Math.PI / 180, sn = Math.sin(r), cs = Math.cos(r), out = Math.abs(sn * s - 1) < .2; a.push(box(16, 15, 5.6, i % 2 ? H1 : H2, [fx + sn * 19.6, -6.5, fz + cs * 19.6], [0, an, 0], 1)); a.push(box(11, i % 2 ? 9 : 11, 1.6, i % 2 ? H2 : H3, [fx + sn * 23, -7, fz + cs * 23], [0, an, 0], .5), box(14, 1.6, 6.4, H3, [fx + sn * 19.6, .9, fz + cs * 19.6], [0, an, 0], .4)); if (out || i % 4 === 1) a.push(box(4.4, 4, .4, HAZ, [fx + sn * 24, -5, fz + cs * 24], [0, an, 0], .1)); }
        a.push(lathe([[17.2, -14], [17.6, -10], [17.4, 1.4], [16.4, 2], [16.2, -10], [16.6, -14]], H3, { p: [fx, 0, fz] }, 48), lathe([[0, -.5], [3.6, -.4], [4.2, 1], [2.8, 2.6], [0, 3]], H1, { p: [fx, -9, fz] }, 18), ...[0, 45, 90, 135].map(r => box(34, 1.2, 1.4, H2, [fx, -12.6, fz], [0, r, 0], .3)));
        a.push(cyl(4.6, 4.6, 30, H3, [s * 47, -4, fz], [90, 0, 0], 18), cyl(2.6, 2.6, 31, 'G', [s * 47, -4, fz], [90, 0, 0], 12)); ram([s * 44, -14, fz - 12], [fx - s * 10, -13, fz - 6], 1.3); ram([s * 44, -14, fz + 12], [fx - s * 10, -13, fz + 6], 1.3);
        c.push(box(.5, .6, 3, '#fff', [fx + s * 24.6, -1, fz], 0, .1)); }
      for (const [gx, gz] of GUNS.filter(q => Math.sign(q[0]) === s)) a.push(cyl(4.6, 5.2, 1.6, H3, [gx, .8, gz], 0, 18)); }
    // ---- the backpack, standing up off its back: twin thrusters, and the bridge on top ----
    a.push(box(22, 6, 40, H2, [0, 3, -64], 0, 1.2)); for (const s of [-1, 1]) { a.push(cyl(6, 7, 34, H1, [s * 6.6, 11, -66], [90, 0, 0], 18), cyl(4.6, 5.6, 2, 'G', [s * 6.6, 11, -83.4], [90, 0, 0], 16), box(.4, 6, 20, HAZ, [s * 11, 6, -60], 0, .1)); L.push(cyl(4.2, 4.2, .4, 'L', [s * 6.6, 11, -84.5], [90, 0, 0], 16)); hose([[s * 11.4, 1, -48], [s * 12.4, 6, -56], [s * 12.6, 11, -70], [s * 11.8, 12, -80]], .9); }
    a.push(loft([[17, 18, 22, 3, -67], [24, 17, 21, 3, -67], [30, 13, 17, 2.5, -68], [32, 8, 10, 2, -69]], H1), box(14, 1.6, 3, H3, [0, 28.6, -59.4], [-28, 0, 0], .4), box(1.4, 6, 12, H3, [0, 34, -70], [8, 0, 0], .4), cyl(.45, .45, 14, 'G', [5, 38, -72], 0, 6), cyl(.3, .3, 10, 'G', [-5, 36, -72], 0, 6), box(6, 1.4, .3, 'G', [5, 42, -72], [0, 30, 0], .05));
    for (let i = 0; i < 4; i++) c.push(box(1.6, .4, .4, '#fff', [-4.8 + i * 3.2, 18, -56.4], 0, .05)); L.push(box(13, 1.2, .3, 'L', [0, 25.6, -56.6], 0, .05));
    const eye = new T.Mesh(new T.BoxGeometry(16, 2.2, .6), this.glow); eye.position.set(0, -.4, 125.4); eye.rotation.x = -.15; this.g.add(eye); for (const x of [-5.5, 5.5]) { const e2 = new T.Mesh(new T.BoxGeometry(3.4, 2.8, .7), this.glow); e2.position.set(x, -.2, 125.6); this.g.add(e2); }
    this.lights = this.mesh(L, this.glow);
    this.body = this.mesh(a, this.tm); this.trim = this.mesh(c, this.cm);
    // rotors: one spinning group per fan, so a broken one can stop where it is
    for (const q of this.fans) { const [fx, fz] = q.at, r = new T.Group(); r.position.set(fx, -3.2, fz); r.scale.set(1.45, 1, 1.45); this.g.add(r); this.mesh([cyl(2.2, 2.2, 1.4, H3, [0, .6, 0], 0, 16), ...[0, 1, 2, 3, 4, 5, 6].map(i => box(1.8, .3, 11.2, i % 2 ? H2 : H1, [Math.sin(i * .9) * 6.2, .4, Math.cos(i * .9) * 6.2], [0, i * 51.4, 12], .1))], this.tm, r); q.rotor = r; q.spin = 0; }
    // shoulder cannons: a heavy armoured turret, two long barrels with muzzle brakes, rams to lift them and a feed from below
    for (const q of this.arty) { const [x, z] = q.at, g = new T.Group(); g.position.set(x, AY, z); this.g.add(g); const s = Math.sign(x);
      this.mesh([cyl(6.2, 7, 2.2, H3, [0, 1.1, 0], 0, 22), loft([[2, 11, 13, 2.4, -1], [6.5, 11.6, 14, 2.6, -.6], [8.6, 9, 11, 2, -1.2]], H1), box(10, 3, 2, H2, [0, 5.6, 6.2], [-24, 0, 0], .5), box(2, 5, 10, H2, [s * 5.9, 4.4, -1], 0, .5), box(.4, 2.6, 6, HAZ, [s * 6.95, 4.6, -1], 0, .1), cyl(.7, .7, 10, 'G', [-s * 3, 9.6, -4], [0, 0, 0], 6)], this.tm, g);
      const b = new T.Group(); b.position.set(0, 5.4, 4.4); g.add(b); this.mesh([...[-1, 1].flatMap(k => [cyl(1, 1.2, 22, 'G', [k * 2.3, 0, 11], [90, 0, 0], 12), cyl(1.6, 1.6, 3, H3, [k * 2.3, 0, 21.4], [90, 0, 0], 12), box(4.2, .6, 1.4, H2, [k * 2.3, 0, 22.4], 0, .1), cyl(1.5, 1.5, 6, H3, [k * 2.3, 0, 2], [90, 0, 0], 12)]), box(8, 3.4, 7, H2, [0, 0, 1.6], 0, .6)], this.tm, b);
      q.g = g; q.b = b; }
    // guns: a turret that turns and a pair of barrels that lift
    for (const q of [...this.guns, ...this.cannons]) { const [x, z] = q.at, big = q.k === 'cannon', g = new T.Group(); g.position.set(x, big ? -6 : 1.6, z); this.g.add(g); this.mesh(big ? [box(7, 6, 9, H1, [0, 0, 0], 0, 1), box(7.6, 1, 9.6, H3, [0, 3.1, 0], 0, .3)] : [cyl(3.6, 4, 2.6, H1, [0, 1.3, 0], 0, 16), box(5.4, 2.4, 5, H3, [0, 3, -.6], 0, .6)], this.tm, g); const b = new T.Group(); b.position.set(0, big ? 0 : 3, big ? 2.6 : 1.4); g.add(b); this.mesh([-1, 1].map(s => cyl(big ? .7 : .4, big ? .9 : .5, big ? 13 : 8, 'G', [s * (big ? 1.6 : 1), 0, big ? 6.5 : 4], [90, 0, 0], 10)), this.tm, b); q.g = g; q.b = b; }
  }
  // the carrier's own space to the world: tilt included
  world(x, y, z, out) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw); return out.set(this.p.x + x * c + z * s, this.y + y + x * this.k + z * this.kz, this.p.z - x * s + z * c); }
  local(p, out = { u: 0, w: 0, h: 0 }) { const dx = p.x - this.p.x, dz = p.z - this.p.z, s = Math.sin(this.yaw), c = Math.cos(this.yaw); out.u = dx * c - dz * s; out.w = dx * s + dz * c; out.h = p.y - this.y - out.u * this.k - out.w * this.kz; return out; }
  // standing on it: how far above the deck, or false
  over(p, m = 0) { if (!this.hull.on) return false; const l = this.local(p); return BOXES.some(b => l.u > b.x0 - m && l.u < b.x1 + m && l.w > b.z0 - m && l.w < b.z1 + m) && l.h > -30 ? l.h : false; }
  get alive() { return this.phase === 'in' || this.phase === 'fly'; }
  get ready() { return this.open && this.alive; }
  deckY() { return this.y + 8; }
  launch() { const d = this.team ? -1 : 1; this.dir = d; this.phase = 'in'; this.t = 0; this.open = 0; this.sp = 30; this.k = this.kz = 0; this.y = 60; this.lean = 0; this.drift = Math.random() * 6.28; this.p.set(rand(-900, 900), 0, -d * 3350); this.yaw = d > 0 ? 0 : Math.PI;
    for (const q of this.parts) { q.hp = q.max; q.dead = 0; q.team = this.team; q.man = null; q.foe = null; q.smokeT = 0; } for (const q of [...this.guns, ...this.cannons, ...this.arty]) { q.ty = q.rest; q.tp = 0; q.cd = rand(1, 4); } for (const q of this.fans) q.spin = 1;
    this.g.visible = true; this.hull.on = 1; this.place(); this.pose(0); }
  hide() { this.phase = ''; this.open = 0; this.hull.on = 0; this.g.visible = false; for (const q of this.guns) q.man = null; }
  // a clear place on deck for somebody coming in
  spot() { const L = [[-20, -30], [20, 10], [-8, 50], [8, -20], [-22, 60], [20, 70], [0, 20], [-22, -50]], [x, z] = L[Math.random() * L.length | 0]; return this.world(x + rand(-3, 3), 0, z + rand(-3, 3), new V()); }
  // where the drop pods leave: under the keel
  belly(out = new V()) { return this.world(rand(-6, 6), -42, rand(-50, 50), out); }
  targets() { return this.open ? this.parts.filter(q => !q.dead) : []; }
  lost(side) { return this.dead(side); }
  dead(side) { return this.fans.filter(q => q.dead && (side == null || q.side === side)).length; }
  broke(q, by) { G.fx.boom(q.c, 3.4); G.fx.ring(q.c, 34, '#ffd9a0', .7, 0); G.snd('boom', q.c, .7, 1); G.snd('crack', q.c, .6, 1); for (let i = 0; i < 3; i++) G.fx.spark(q.c, 24, '#ffb45a', 46); q.man = null; q.smokeT = 0; this.on.broke?.(this, q, by);
    if (q.k === 'fan' && (this.dead() >= 4 || this.dead(0) >= 3 || this.dead(1) >= 3) && this.alive) { this.phase = 'fall'; this.t = 0; this.by = by; this.open = 0; for (const g of this.guns) g.man = null; this.on.down?.(this, by); } }
  // where it wants to be: sweeping over its own half, then pushing up to the river to trade broadsides, then back
  goal() { const d = this.dir, push = sm(Math.sin(this.t * .012 - .5) * 2.2 + .3), x = Math.sin(this.t * .018 + this.drift) * 1500, home = d > 0 ? -1500 : 1950, front = rz(x) + (d > 0 ? -300 : 130); return [x, home + (front - home) * push]; }
  steer(dt, x, z, top) { const want = Math.atan2(x - this.p.x, z - this.p.z), e = wrap(want - this.yaw), k = clamp(1 - Math.abs(e) * .9, .25, 1); this.w = damp(this.w, clamp(e * .5, -.11, .11), 1, dt); this.yaw = wrap(this.yaw + this.w * dt); this.sp = damp(this.sp, top * k, .4, dt); }
  step(dt, units) {
    if (!this.phase) return; this.t += dt; this.hitT -= dt; const p = this.p, ox = p.x, oz = p.z, oy = this.y, oa = this.yaw, ok = this.k, okz = this.kz, lost = this.dead(), L0 = this.dead(0), L1 = this.dead(1);
    if (this.phase === 'in') { this.y = damp(this.y, ALT, .25, dt); this.steer(dt, 0, this.dir > 0 ? -1600 : 1900, 30); if (p.z * this.dir > -2500) { this.open = 1; } if (p.z * this.dir > -2100) { this.phase = 'fly'; this.t = 0; this.on.here?.(this); } }
    else if (this.phase === 'fly') { const [gx, gz] = this.goal(); this.steer(dt, gx, gz, 14 - lost * 1.5); this.y = damp(this.y, ALT - lost * 16 + Math.sin(this.t * .4) * 1.2, .3, dt); this.k = damp(this.k, (L1 - L0) * .045, .5, dt); this.kz = damp(this.kz, 0, .5, dt); }
    else if (this.phase === 'fall') { // the dead side drops first, then all of it, still moving forward
      const roll = L0 >= L1 ? -1 : 1; this.sp = damp(this.sp, 7, .3, dt); this.yaw = wrap(this.yaw + this.w * dt); this.vy = Math.min((this.vy || 0) + dt * 6, 30); this.y -= this.vy * dt; this.k = damp(this.k, roll * .32, .35, dt); this.kz = damp(this.kz, .08, .3, dt);
      if ((this.bT = (this.bT || 0) - dt) < 0) { this.bT = rand(.2, .5); this.world(rand(-48, 48), rand(-12, 2), rand(-100, 100), t1); G.fx.boom(t1.clone(), rand(1.4, 3)); G.snd('boom', t1, rand(.6, 1), .7); }
      // it comes down when its low side touches: the ground, a roof, or the river
      // buildings don't hold it up: it smashes down through whatever is under it until it reaches the ground or the riverbed
      if (this.y < ALT - 40 && (this.sT = (this.sT || 0) - dt) < 0) { this.sT = .15; for (let i = 0; i < 3; i++) { this.world(rand(-50, 50), -20, rand(-150, 120), t1); if (floor(t1.x, t1.y + 6, t1.z) > ground(t1.x, t1.z) + 1) G.blast?.(t1.clone(), 22, 300, this.by || null, 1); } }
      let hit = 0; for (const [u, w] of [[-48, -100], [48, -100], [-48, 100], [48, 100], [0, 0], [-60, 0], [60, 0], [-40, 146], [40, 146], [-20, -130], [20, -130], [0, 60]]) { this.world(u, w === 60 && !u ? -38 : -18, w, t1); const g = Math.max(ground(t1.x, t1.z), SEA - 6); if (t1.y < g) { hit = Math.max(hit, g - t1.y); } } if (hit > 0) { this.y += hit; this.crash(); } }
    else if (this.phase === 'wreck') { this.sp = 0; this.w = 0; if (this.t < 5) { const sg = Math.sign(this.k) || 1; this.k = damp(this.k, sg * .06, 1.1, dt); this.kz = damp(this.kz, .025, 1.1, dt); let m = -1e9; for (const [u, w, y] of [[-48, -100, -16], [48, -100, -16], [-48, 100, -16], [48, 100, -16], [-40, 0, -28], [40, 0, -28], [-62, 0, -14], [62, 0, -14], [-62, -64, -14], [62, 64, -14], [0, 0, -31], [0, 60, -40], [-40, 0, -34], [40, 0, -34], [-40, 146, -16], [40, 146, -16], [-20, -100, -30], [20, -100, -30], [-20, -186, -8], [20, -186, -8], [0, 112, -24]]) { this.world(u, y, w, t1); m = Math.max(m, Math.max(ground(t1.x, t1.z), SEA - 6) - t1.y); } this.y += m; } if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = rand(.3, .9); this.world(rand(-48, 48), rand(-4, 6), rand(-100, 100), t1); G.fx.smoke(t1, 6, 4, '#3a3632', 26, 16); if (Math.random() < .3) G.fx.light(t1, '#ff9a4a', 8, .5); } }
    p.x += Math.sin(this.yaw) * this.sp * dt; p.z += Math.cos(this.yaw) * this.sp * dt; const h = this.hull, s = h.s = Math.sin(this.yaw), c = h.c = Math.cos(this.yaw); h.x = p.x; h.z = p.z; h.y = this.y; h.k = this.k; h.kz = this.kz;
    // everybody standing on it goes where it goes
    const s0 = Math.sin(oa), c0 = Math.cos(oa), da = wrap(this.yaw - oa); if (p.x !== ox || p.z !== oz || da || this.y !== oy || this.k !== ok || this.kz !== okz) for (const u of units) { if (u.dead) continue; const dx = u.p.x - ox, dz = u.p.z - oz; if (Math.abs(dx) > 210 || Math.abs(dz) > 210) continue; const a = dx * c0 - dz * s0, b = dx * s0 + dz * c0, hh = u.p.y - oy - a * ok - b * okz; if (!BOXES.some(q => a > q.x0 - 3 && a < q.x1 + 3 && b > q.z0 - 3 && b < q.z1 + 3) || hh < -3.5 || hh > (u.heli ? 8 : 42)) continue; if (!u.on && !u.climb && hh > 4) continue; const nx = p.x + a * c + b * s - u.p.x, nz = p.z - a * s + b * c - u.p.z, ny = this.y + a * this.k + b * this.kz + hh - u.p.y; u.p.x += nx; u.p.z += nz; u.p.y += ny; u.yaw += da; u.m.g.position.x += nx; u.m.g.position.z += nz; u.m.g.position.y += ny; for (const f of u.m.worn?.feet || []) if (f.w) { f.w.x += nx; f.w.z += nz; f.w.y += ny; } }
    this.place(); if (this.open) { for (const q of this.guns) this.gun(q, dt, 470, 1.1); for (const q of this.cannons) this.gun(q, dt, 1500, 4.2); for (const q of this.arty) this.gun(q, dt, 1300, 9); } this.pose(dt);
  }
  // the crash: what it lands on is broken, then it lies there
  crash() { this.phase = 'wreck'; this.t = 0; this.sp = 0; this.vy = 0; for (const u of [-44, 0, 44]) for (let w = -100; w <= 100; w += 25) { this.world(u, -14, w, t1); G.blast?.(t1.clone(), 28, u ? 600 : 900, this.by || null, 1); if (!u) G.fx.boom(t1.clone(), 4); } G.snd('boom', this.p, .4, 1); G.snd('crack', this.p, .5, 1); G.quakeNear?.(t1.set(this.p.x, this.y, this.p.z), 2); for (const q of this.fans) q.spin = 0; this.on.crash?.(this); }
  place() { this.crew.p.copy(this.p).setY(this.y + 30); for (const q of this.fans) { const [x, z] = q.at; this.world(x, -6, z, q.c); q.m.copy(q.c); q.p.copy(q.c); } for (const q of [...this.guns, ...this.cannons]) { const [x, z] = q.at, big = q.k === 'cannon'; this.world(x, big ? -6 : 0, z, q.p); this.world(x, big ? -6 : 3.4, z, q.c); this.world(x, big ? -6 : 5, z, q.m); } for (const q of this.arty) { const [x, z] = q.at; this.world(x, AY - 1.4, z, q.p); this.world(x, AY + 5, z, q.c); this.world(x, AY + 10, z, q.m); } const v = t3.set(Math.sin(this.yaw) * this.sp, this.phase === 'fall' ? -(this.vy || 0) : 0, Math.cos(this.yaw) * this.sp); for (const q of this.parts) q.v.copy(v); }
  // a gun nobody is holding looks after itself. Broadsides go for the other carrier first
  gun(q, dt, range, every) { q.cd -= dt; q.kick = damp(q.kick, 0, 5, dt); if (q.dead) return; if (q.man && (q.man.dead || q.man.team !== this.team)) q.man = null; const bot = !!q.man && q.man !== G.player; let aim = q.man && !bot ? q.aim : null;
    if (!q.man || bot) { if ((q.lookT -= dt) < 0) { q.lookT = rand(.8, 1.5); let b = null, bs = range * (bot ? 1.2 : 1); const foes = G.targets(this.team); for (const o of foes) { if (o.under > .5 || o.ship || q.k === 'arty' && (o.cls === 'carrier' || o.p.y > this.y - 40 || o.p.distanceTo(q.p) < 120)) continue; const d = o.p.distanceTo(q.p) * (o.cls === 'carrier' && q.k === 'cannon' ? .35 : 1); const w = bot && q.k === 'arty' ? d / (1 + foes.filter(f => f !== o && !f.ship && f.p.distanceToSquared(o.p) < 900).length) : d; if (w < bs && d < range * (bot ? 1.2 : 1) && d > 16 && (q.k === 'arty' || sight(q.m, o.mid(t2), 6))) { bs = w; b = o; } } q.foe = b; } if (q.foe && !q.foe.dead) { const D = q.foe.p.distanceTo(q.p), T_ = D / 300; aim = q.foe.mid(t1).addScaledVector(q.foe.v, T_ * .9); } }
    let ty = q.rest, tp = 0; if (aim) { t2.copy(aim).sub(q.m); const D = Math.hypot(t2.x, t2.z); ty = wrap(Math.atan2(t2.x, t2.z) - this.yaw); tp = q.k === 'arty' ? (() => { const T_ = this.lob(D); return clamp(Math.atan2(t2.y / T_ + AGR * T_ / 2, D / T_), -.2, 1.25); })() : clamp(Math.atan2(t2.y, D) + (q.man && !bot ? 0 : 4 * D / 300 / 300), -1.2, .9); } const r = q.man && !bot ? 9 : bot ? 3 : q.k === 'arty' ? .9 : 1.4; q.ty = wrap(q.ty + clamp(wrap(ty - q.ty) * (1 - Math.exp(-r * dt)), -1.4 * dt, 1.4 * dt)); q.tp = damp(q.tp, tp, r, dt);
    if ((!q.man || bot) && aim && q.cd <= 0 && Math.abs(wrap(ty - q.ty)) < .06) { const by = bot ? q.man : this.crew, e = bot ? .4 : 1; if (bot && q.k === 'arty') { aim = t1.copy(aim); aim.y = floor(aim.x, aim.y + 4, aim.z); } q.cd = (bot ? (q.k === 'arty' ? 7.5 : q.k === 'cannon' ? 3.2 : 1.2) : every) * rand(.9, 1.3); const D = aim.distanceTo(q.m); if (q.k === 'arty') this.shoot(q, aim, by, bot ? 700 : 520, bot ? 20 : 18, (10 + D * .02) * e); else this.shoot(q, aim, by, q.k === 'cannon' ? (bot ? 520 : 420) : bot ? 300 : 170, q.k === 'cannon' ? 16 : bot ? 9 : 8, (q.k === 'cannon' ? D * .02 : 4 + D * .015) * e); } }
  muzzle(q, out) { q.g.updateWorldMatrix(true, true); return q.b.localToWorld(out.set(q.bar * (q.k === 'cannon' ? 1.6 : q.k === 'arty' ? 2.3 : 1), 0, q.k === 'cannon' ? 13 : q.k === 'arty' ? 23 : 8.4)); }
  // how long a shoulder cannon's shell is in the air: it goes up in a high arc and comes down on the place
  lob(D) { return clamp(2.4 + D / 260, 2.4, 7.5); }
  shoot(q, aim, by, dmg, splash, miss = 0) { q.bar *= -1; q.kick = 1; const A = q.k === 'arty', m = this.muzzle(q, new V()), D = A ? Math.hypot(aim.x - m.x, aim.z - m.z) : m.distanceTo(aim), T_ = A ? this.lob(D) : Math.max(.3, D / 300), gr = A ? AGR : 8, v = new V((aim.x + rand(-miss, miss) - m.x) / T_, (aim.y + rand(-miss, miss) * .3 - m.y) / T_ + gr * T_ / 2, (aim.z + rand(-miss, miss) - m.z) / T_); G.shoot({ rocket: 1, shell: 1, gr, p: m, v, dmg, splash, wall: A ? 14 : 4, by, life: T_ + (A ? 2 : .8), T: A ? T_ : undefined, at: A ? aim.clone() : null }); G.fx.light(m, '#ffd9a0', q.k === 'cannon' || A ? 10 : 6, .2); G.fx.boom(m, q.k === 'cannon' || A ? 1.4 : .7); if (A) G.fx.ring(m, 14, '#ffe4b0', .35, 0); G.fx.smoke(m, 5, 1.8, '#fff', 8, 4); G.snd('howitzer', m, q.k === 'cannon' ? .9 : 1.25, .7); }
  pose(dt) { const time = G.time || 0, g = this.g; g.position.set(this.p.x, this.y, this.p.z); g.rotation.set(-Math.atan(this.kz), this.yaw, Math.atan(this.k), 'YXZ');
    for (const q of [...this.guns, ...this.cannons, ...this.arty]) { q.g.rotation.y = q.ty; q.b.rotation.x = q.dead ? damp(q.b.rotation.x, .3, 2, dt) : -q.tp; q.b.position.z = (q.k === 'cannon' ? 2.6 : q.k === 'arty' ? 4.4 : 1.4) - q.kick * (q.k === 'arty' ? 2.6 : 1.6); }
    for (const q of this.fans) { const on = !q.dead && q.spin; q.rpm = damp(q.rpm || 0, on ? 9 : 0, on ? 1 : .35, dt); q.rotor.rotation.y += q.rpm * dt; if (q.dead && (q.smokeT -= dt) < 0) { q.smokeT = .25; G.fx.smoke(q.c, 3, 3, '#2a2622', 20, 10); if (Math.random() < .4) G.fx.spark(q.c, 6, '#ffb45a', 20); } }
    const live = this.alive, e = live ? .8 + .3 * Math.sin(time * 2) : Math.max(0, (this.glowK ?? 1) - dt * .3); this.glowK = e; const col = this.team ? [4, .7, .4] : [.8, 2.2, 4.2]; this.glow.color.setRGB(col[0] * e, col[1] * e, col[2] * e); const j = live ? .8 + .2 * Math.sin(time * 17) : 0; this.jet.color.setRGB(2.4 * j, 1.5 * j, .7 * j); }
}
