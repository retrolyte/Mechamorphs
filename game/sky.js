// The sky carriers over Greywater: each side gets one partway through Attrition. It is built like a giant lying folded up: two armoured
// limbs for hulls, running out past the bow into prongs, with the flight deck slung between them; six lift fans in heavy pods on hinge drums
// at its shoulders and hips; a heavy block on the stern end of each limb; and the bridge on top of a gantry like a head on shoulders.
// You can come in on your side's deck, man its guns, or step off the edge and drop into the city. Break the fans and it comes down,
// and what comes down stays down: the wreck lies where it fell, burning, and you can fight across it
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
const BOXES = [[-32, 32, -96, 96, -3, 0], [32, 48, -128, 122, -16, 0], [-48, -32, -128, 122, -16, 0], [-12, 12, -62, 62, -24, -3], [33, 47, -71, -55, 0, 30], [-47, -33, -71, -55, 0, 30], [-44, 44, -68, -58, 21, 29], [-12, 12, -72, -54, 29, 47]].map(([x0, x1, z0, z1, y0, y1]) => ({ x0, x1, z0, z1, y0, y1 }));
const FANS = [[62, -64], [62, 0], [62, 64], [-62, -64], [-62, 0], [-62, 64]], FN = ['Left aft fan', 'Left middle fan', 'Left fore fan', 'Right aft fan', 'Right middle fan', 'Right fore fan'];
const GUNS = [[40, 84, 0], [-40, 84, 0], [40, -84, Math.PI], [-40, -84, Math.PI]], GN = ['Left bow gun', 'Right bow gun', 'Left stern gun', 'Right stern gun'];
const CANNONS = [[49.5, 32, Math.PI / 2], [-49.5, 32, -Math.PI / 2]], CNN = ['Left broadside', 'Right broadside'];

export class SkyCarrier {
  constructor(scene, team) {
    this.scene = scene; this.team = team; this.on = {}; this.p = new V(); this.yaw = 0; this.y = ALT; this.sp = 0; this.w = 0; this.phase = ''; this.t = 0; this.open = 0; this.k = 0; this.kz = 0; this.hitT = 0; this.small = 0; this.sky = 1;
    this.g = new T.Group(); this.g.visible = false; scene.add(this.g); this.tm = armour(); this.cm = armour({ color: SIDE_[team] }); this.cm.fin.value = 2; this.glow = new T.MeshBasicMaterial({ color: SIDE_[team] }); this.jet = new T.MeshBasicMaterial({ color: '#000' });
    this.hull = { on: 0, x: 0, y: 0, z: 0, s: 0, c: 1, k: 0, kz: 0, r2: 135 * 135, hull: 1, sky: this, boxes: BOXES.map(b => ({ ...b })) }; HULLS.push(this.hull);
    this.fans = FANS.map((q, i) => Object.assign(new Part(this, FN[i], 'fan', 5200, 18), { at: q, side: q[0] > 0 ? 0 : 1 }));
    this.guns = GUNS.map((q, i) => Object.assign(new Part(this, GN[i], 'gun', 2600, 5), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 2, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.cannons = CANNONS.map((q, i) => Object.assign(new Part(this, CNN[i], 'cannon', 3600, 6), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 4, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.parts = [...this.fans, ...this.guns, ...this.cannons];
    this.crew = { hp: 1, max: 1, dead: 1, name: team ? 'Their sky carrier' : 'Our sky carrier', team, p: new V(), hits: new Map(), ship: 1, charge() { }, w: { gun: 'deck guns', n: 'Sky carrier' } };
    this.model();
  }
  mesh(list, mat, at = this.g) { const g = build(list, {}, mat), m = g.children[0]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; at.add(m); return m; }
  model() {
    const a = [], c = [], L = [], deckM = (w, d, x, z, k = CHALK) => a.push(box(w, .1, d, k, [x, .06, z], 0, .02));
    // a solid run along the carrier's length: slices of [z, width, height, corner, middle height, middle across]
    const run = (rings, col) => loft(rings.map(([z, w, h, ch, y, x]) => [z, w, h, ch, -y, x]), col, { r: [90, 0, 0] });
    // ---- the flight deck: runway lines, lifts, and the seams where it would split down the middle and fold away ----
    a.push(box(64, 3, 192, DK, [0, -1.5, 0], 0, .4)); for (let z = -88; z <= 88; z += 16) a.push(box(62, .5, .8, '#2b3134', [0, -.5, z], 0, .05));
    for (let z = -84; z < 90; z += 12) deckM(.8, 6, 0, z); for (const x of [-14, 14]) deckM(.5, 176, x, -4); for (const x of [-15.2, 15.2]) deckM(.25, 176, x, -4, HAZ);
    for (let i = 0; i < 9; i++) deckM(1.2, 3.2, -9.6 + i * 2.4, 92, i % 2 ? HAZ : INK); for (const [x, z] of [[-24, 30], [24, -20], [-24, -36], [24, 60]]) for (const s of [-1, 1]) { deckM(9, .35, x, z + s * 6, HAZ); deckM(.35, 12, x + s * 4.5, z, HAZ); }
    for (const [x, z] of [[-24, 72], [24, 22]]) { a.push(box(12, .2, 14, '#22282b', [x, .05, z], 0, .05)); deckM(12.4, .3, x, z + 7.2, HAZ); deckM(12.4, .3, x, z - 7.2, HAZ); }
    for (const z of [-30, 36]) { a.push(box(64.2, .16, .5, INK, [0, .04, z], 0, .02)); for (const s of [-1, 1]) a.push(cyl(1.4, 1.4, 3, H3, [s * 32.4, -1.5, z], [90, 0, 0], 10)); } a.push(box(.5, .16, 190, INK, [-24, .04, 0], 0, .02), box(.5, .16, 190, INK, [24, .04, 0], 0, .02));
    for (let z = -92; z <= 92; z += 8) for (const s of [-1, 1]) L.push(box(.5, .3, .9, 'L', [s * 31.6, .15, z], 0, .05));
    // under the deck: armour plates in rows, and the keel the drop pods leave from, ribbed like a spine
    for (let z = -84; z <= 84; z += 24) for (const x of [-14, 14]) a.push(box(26, 1.2, 22, (z / 24 + (x > 0)) % 2 ? H2 : H1, [x, -3.4, z], 0, .4));
    a.push(loft([[-26, 12, 104, 3, 0], [-14, 22, 124, 4, 0], [-3, 24, 130, 4, 0]], H2)); for (let z = -56; z <= 56; z += 8) a.push(box(26, 2, 2.6, H3, [0, -13 + Math.abs(z) * .04, z], 0, .5));
    for (let z = -50; z <= 50; z += 20) { a.push(box(14, .4, 8, '#1a1f22', [0, -26.1, z], 0, .1)); c.push(box(15, .25, .5, '#fff', [0, -26.2, z + 4.2], 0, .05), box(15, .25, .5, '#fff', [0, -26.2, z - 4.2], 0, .05)); }
    // a great drum across the stern under the deck: the hips, if it ever stood up
    a.push(cyl(6, 6, 66, H3, [0, -12, -100], [0, 0, 90], 20), cyl(3.2, 3.2, 67, 'G', [0, -12, -100], [0, 0, 90], 14), box(30, 12, 18, H2, [0, -8, -104], 0, 1.5));
    for (const s of [-1, 1]) { const x = s * 40;
      // ---- each hull: a long armoured limb, folded under the deck, running out past the bow into a prong ----
      a.push(run([[-124, 13, 12, 3, -8, x], [-114, 16, 16, 3.5, -8, x], [100, 16, 16, 3.5, -8, x], [118, 15, 14, 3.5, -7, x], [128, 12, 9, 3, -5, x], [137, 5, 3, 1.4, -3.2, x]], H1));
      a.push(run([[96, 15.4, 1.2, .5, -.3, x], [124, 11, 1.2, .5, -1.4, x], [132, 6, 1, .4, -2.6, x]], H3)); // the top of the prong, stepping down to the nose
      a.push(run([[-110, 12, 8, 3, -18, x], [96, 12, 8, 3, -18, x], [120, 8, 6, 2.5, -13, x]], H2)); // the belly under it
      // overlapping armour slabs down the outside, tilted, with angled plates under them
      for (let z = -104; z < 112; z += 14) { a.push(box(2, 9.5, 16, (z / 14 | 0) % 2 ? H1 : H3, [x + s * 8.7, -5.6, z], [0, 0, s * -5], .5), box(1.6, 6, 15, H2, [x + s * 7.4, -13.4, z + 2], [0, 0, s * 28], .5)); if ((z / 14 | 0) % 3 === 0) a.push(box(.3, 2.2, 3.4, HAZ, [x + s * 9.9, -4.6, z + 3], [0, 0, s * -5], .1)); }
      a.push(box(1.6, 1.8, 222, H3, [x + s * 8.6, -.9, -2], 0, .4)); c.push(box(.3, .5, 200, '#fff', [x + s * 9.5, -1.4, -4], 0, .05));
      // the joints: knees and elbows, drums on the outside of each limb
      for (const z of [-40, 40, 106]) { a.push(cyl(6, 6, 3.6, H3, [x + s * 10.2, -9, z], [0, 0, 90], 22), cyl(3.6, 3.6, 4.4, 'G', [x + s * 10.4, -9, z], [0, 0, 90], 14), box(3, 14, 3, H2, [x + s * 10.6, -9, z], 0, .5)); }
      // the nose: running lights and a lit seam where the prong would open into a hand
      L.push(box(.4, .7, 9, 'L', [x + s * 5.4, -3.4, 128], [0, s * 26, 0], .1), box(.4, .7, 9, 'L', [x - s * 5.4, -3.4, 128], [0, -s * 26, 0], .1)); a.push(box(.6, 7, 22, INK, [x, -6, 120], 0, .1));
      // ---- the stern: a heavy block on the end of each limb, a foot, with its engine grille ----
      a.push(box(20, 19, 16, H1, [x, -8.5, -120], 0, 2), box(22, 3, 17, H3, [x, 1.4, -120], 0, .8), box(15, 11, 1.4, INK, [x, -8.5, -128.4], 0, .4));
      for (let i = 0; i < 3; i++) L.push(box(11.5, .9, .4, 'L', [x, -12 + i * 3.4, -129], 0, .1)); for (const dx of [-9, 9]) a.push(box(2.4, 15, 4, HAZ, [x + dx, -8.5, -126.6], 0, .4));
      // ---- the lift fans: each in a heavy armoured pod, bolted on with a hinge drum, a shoulder or a hip ----
      for (const [fx, fz] of FANS.filter(f => Math.sign(f[0]) === s)) {
        for (let i = 0; i < 8; i++) { const an = (i + .5) * 45, r = an * Math.PI / 180, sn = Math.sin(r), cs = Math.cos(r), out = Math.abs(sn * s - 1) < .2; a.push(box(16, 15, 5.6, i % 2 ? H1 : H2, [fx + sn * 19.6, -6.5, fz + cs * 19.6], [0, an, 0], 1)); a.push(box(11, i % 2 ? 9 : 11, 1.6, i % 2 ? H2 : H3, [fx + sn * 23, -7, fz + cs * 23], [0, an, 0], .5), box(14, 1.6, 6.4, H3, [fx + sn * 19.6, .9, fz + cs * 19.6], [0, an, 0], .4)); if (out || i % 4 === 1) a.push(box(4.4, 4, .4, HAZ, [fx + sn * 24, -5, fz + cs * 24], [0, an, 0], .1)); }
        a.push(lathe([[17.2, -14], [17.6, -10], [17.4, 1.4], [16.4, 2], [16.2, -10], [16.6, -14]], H3, { p: [fx, 0, fz] }, 48), lathe([[0, -.5], [3.6, -.4], [4.2, 1], [2.8, 2.6], [0, 3]], H1, { p: [fx, -9, fz] }, 18), ...[0, 45, 90, 135].map(r => box(34, 1.2, 1.4, H2, [fx, -12.6, fz], [0, r, 0], .3)));
        a.push(cyl(4.6, 4.6, 30, H3, [s * 47, -4, fz], [90, 0, 0], 18), cyl(2.6, 2.6, 31, 'G', [s * 47, -4, fz], [90, 0, 0], 12), box(10, 10, 20, H2, [s * 48, -11, fz], 0, 1.4));
        c.push(box(.5, .6, 3, '#fff', [fx + s * 24.6, -1, fz], 0, .1)); }
      // the deck guns' rings
      for (const [gx, gz] of GUNS.filter(q => Math.sign(q[0]) === s)) a.push(cyl(4.6, 5.2, 1.6, H3, [gx, .8, gz], 0, 18));
      // ---- the shoulders: the gantry's legs, with a slab of armour on top of each ----
      a.push(loft([[0, 16, 18, 2.5, -63, x], [16, 14, 16, 2.5, -63, x], [26, 13, 15, 2, -63, x]], H1), box(17, 4, 19, H3, [x, 2, -63], 0, .6), box(2, 18, 1.6, INK, [x + s * 3, 13, -54.2], 0, .2), box(2, 18, 1.6, INK, [x - s * 3, 13, -54.2], 0, .2));
      a.push(loft([[22, 22, 22, 4, -63, x + s * 2], [29, 27, 25, 5, -63, x + s * 3.5], [34, 22, 21, 5, -63.5, x + s * 4], [36, 14, 15, 3, -64, x + s * 3.5]], H3), box(3, 10, 22, H2, [x + s * 16, 27, -63], [0, 0, s * -18], .8), box(.4, 6, 14, HAZ, [x + s * 17.6, 27.5, -63], [0, 0, s * -18], .1));
      for (const dz of [-6, 6]) L.push(box(.5, .5, 4, 'L', [x + s * 15.4, 31, -63 + dz], 0, .05)); }
    // ---- the head: the bridge on its collar between the shoulders, a helmet with a lit visor looking down the deck ----
    a.push(loft([[22, 66, 10, 3, -63], [25.5, 68, 11, 3, -63], [28, 64, 10, 2, -63]], H1), box(22, 3, 4, H3, [0, 30, -57], 0, .5), box(12, 5, 12, H2, [0, 30, -63], 0, 1));
    a.push(loft([[29, 18, 16, 3, -63], [34, 24, 18, 4, -62.5], [40, 23, 18, 4, -63], [42, 18, 15, 3, -63.5], [47, 16, 13, 3, -64], [49, 10, 9, 2, -64.5]], H1), box(26, 2.4, 5, H3, [0, 41.2, -55.6], [-26, 0, 0], .6), box(20, 1.6, 3, H3, [0, 47.8, -58.2], [-30, 0, 0], .4));
    for (const s of [-1, 1]) a.push(box(4.4, 12, 15, H3, [s * 12.8, 37, -63], [0, 0, s * -12], .9), box(.3, 2.4, 7, HAZ, [s * 15.3, 36, -63], [0, 0, s * -12], .1), box(3, 6, 6, H2, [s * 9, 51, -66], 0, .5));
    a.push(box(1.6, 9, 15, H3, [0, 53, -65], [10, 0, 0], .4), cyl(.5, .5, 18, 'G', [7, 58, -67], 0, 6), cyl(.35, .35, 12, 'G', [-7, 56, -67], 0, 6), box(8, 1.6, .4, 'G', [7, 63, -67], [0, 30, 0], .05), box(5, .4, 2, 'G', [-7, 60, -67], 0, .05), box(3, .4, 3, 'G', [7, 60, -67], 0, .05));
    const eye = new T.Mesh(new T.BoxGeometry(19, 1.7, .4), this.glow); eye.position.set(0, 37.4, -53.9); this.g.add(eye); L.push(box(13, .7, .3, 'L', [0, 45, -56.6], 0, .05));
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) c.push(box(1.6, .4, .4, '#fff', [s * (26 + i * 3), 28.3, -57.5], 0, .05));
    this.lights = this.mesh(L, this.glow);
    this.body = this.mesh(a, this.tm); this.trim = this.mesh(c, this.cm);
    // rotors: one spinning group per fan, so a broken one can stop where it is
    for (const q of this.fans) { const [fx, fz] = q.at, r = new T.Group(); r.position.set(fx, -3.2, fz); r.scale.set(1.45, 1, 1.45); this.g.add(r); this.mesh([cyl(2.2, 2.2, 1.4, H3, [0, .6, 0], 0, 16), ...[0, 1, 2, 3, 4, 5, 6].map(i => box(1.8, .3, 11.2, i % 2 ? H2 : H1, [Math.sin(i * .9) * 6.2, .4, Math.cos(i * .9) * 6.2], [0, i * 51.4, 12], .1))], this.tm, r); q.rotor = r; q.spin = 0; }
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
    for (const q of this.parts) { q.hp = q.max; q.dead = 0; q.team = this.team; q.man = null; q.foe = null; q.smokeT = 0; } for (const q of [...this.guns, ...this.cannons]) { q.ty = q.rest; q.tp = 0; q.cd = rand(1, 4); } for (const q of this.fans) q.spin = 1;
    this.g.visible = true; this.hull.on = 1; this.place(); this.pose(0); }
  hide() { this.phase = ''; this.open = 0; this.hull.on = 0; this.g.visible = false; for (const q of this.guns) q.man = null; }
  // a clear place on deck for somebody coming in
  spot() { const L = [[-20, -30], [20, 10], [-8, 50], [8, -20], [-22, 60], [20, 70], [0, 20], [-12, -44]], [x, z] = L[Math.random() * L.length | 0]; return this.world(x + rand(-3, 3), 0, z + rand(-3, 3), new V()); }
  // where the drop pods leave: under the keel
  belly(out = new V()) { return this.world(rand(-6, 6), -26, rand(-50, 50), out); }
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
      if (this.y < ALT - 40 && (this.sT = (this.sT || 0) - dt) < 0) { this.sT = .15; for (let i = 0; i < 3; i++) { this.world(rand(-50, 50), -16, rand(-100, 100), t1); if (floor(t1.x, t1.y + 6, t1.z) > ground(t1.x, t1.z) + 1) G.blast?.(t1.clone(), 22, 300, this.by || null, 1); } }
      let hit = 0; for (const [u, w] of [[-48, -100], [48, -100], [-48, 100], [48, 100], [0, 0], [-60, 0], [60, 0]]) { this.world(u, -16, w, t1); const g = Math.max(ground(t1.x, t1.z), SEA - 6); if (t1.y < g) { hit = Math.max(hit, g - t1.y); } } if (hit > 0) { this.y += hit; this.crash(); } }
    else if (this.phase === 'wreck') { this.sp = 0; this.w = 0; if (this.t < 5) { const sg = Math.sign(this.k) || 1; this.k = damp(this.k, sg * .06, 1.1, dt); this.kz = damp(this.kz, .025, 1.1, dt); let m = -1e9; for (const [u, w, y] of [[-48, -100, -16], [48, -100, -16], [-48, 100, -16], [48, 100, -16], [-40, 0, -16], [40, 0, -16], [-62, 0, -9], [62, 0, -9], [-62, -64, -9], [62, 64, -9], [0, 0, -24]]) { this.world(u, y, w, t1); m = Math.max(m, Math.max(ground(t1.x, t1.z), SEA - 6) - t1.y); } this.y += m; } if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = rand(.3, .9); this.world(rand(-48, 48), rand(-4, 6), rand(-100, 100), t1); G.fx.smoke(t1, 6, 4, '#3a3632', 26, 16); if (Math.random() < .3) G.fx.light(t1, '#ff9a4a', 8, .5); } }
    p.x += Math.sin(this.yaw) * this.sp * dt; p.z += Math.cos(this.yaw) * this.sp * dt; const h = this.hull, s = h.s = Math.sin(this.yaw), c = h.c = Math.cos(this.yaw); h.x = p.x; h.z = p.z; h.y = this.y; h.k = this.k; h.kz = this.kz;
    // everybody standing on it goes where it goes
    const s0 = Math.sin(oa), c0 = Math.cos(oa), da = wrap(this.yaw - oa); if (p.x !== ox || p.z !== oz || da || this.y !== oy || this.k !== ok || this.kz !== okz) for (const u of units) { if (u.dead) continue; const dx = u.p.x - ox, dz = u.p.z - oz; if (Math.abs(dx) > 140 || Math.abs(dz) > 140) continue; const a = dx * c0 - dz * s0, b = dx * s0 + dz * c0, hh = u.p.y - oy - a * ok - b * okz; if (!BOXES.some(q => a > q.x0 - 3 && a < q.x1 + 3 && b > q.z0 - 3 && b < q.z1 + 3) || hh < -3.5 || hh > (u.heli ? 8 : 42)) continue; if (!u.on && !u.climb && hh > 4) continue; const nx = p.x + a * c + b * s - u.p.x, nz = p.z - a * s + b * c - u.p.z, ny = this.y + a * this.k + b * this.kz + hh - u.p.y; u.p.x += nx; u.p.z += nz; u.p.y += ny; u.yaw += da; u.m.g.position.x += nx; u.m.g.position.z += nz; u.m.g.position.y += ny; for (const f of u.m.worn?.feet || []) if (f.w) { f.w.x += nx; f.w.z += nz; f.w.y += ny; } }
    this.place(); if (this.open) { for (const q of this.guns) this.gun(q, dt, 470, 1.1); for (const q of this.cannons) this.gun(q, dt, 1500, 4.2); } this.pose(dt);
  }
  // the crash: what it lands on is broken, then it lies there
  crash() { this.phase = 'wreck'; this.t = 0; this.sp = 0; this.vy = 0; for (const u of [-44, 0, 44]) for (let w = -100; w <= 100; w += 25) { this.world(u, -14, w, t1); G.blast?.(t1.clone(), 28, u ? 600 : 900, this.by || null, 1); if (!u) G.fx.boom(t1.clone(), 4); } G.snd('boom', this.p, .4, 1); G.snd('crack', this.p, .5, 1); G.quakeNear?.(t1.set(this.p.x, this.y, this.p.z), 2); for (const q of this.fans) q.spin = 0; this.on.crash?.(this); }
  place() { this.crew.p.copy(this.p).setY(this.y + 30); for (const q of this.fans) { const [x, z] = q.at; this.world(x, -6, z, q.c); q.m.copy(q.c); q.p.copy(q.c); } for (const q of [...this.guns, ...this.cannons]) { const [x, z] = q.at, big = q.k === 'cannon'; this.world(x, big ? -6 : 0, z, q.p); this.world(x, big ? -6 : 3.4, z, q.c); this.world(x, big ? -6 : 5, z, q.m); } const v = t3.set(Math.sin(this.yaw) * this.sp, this.phase === 'fall' ? -(this.vy || 0) : 0, Math.cos(this.yaw) * this.sp); for (const q of this.parts) q.v.copy(v); }
  // a gun nobody is holding looks after itself. Broadsides go for the other carrier first
  gun(q, dt, range, every) { q.cd -= dt; q.kick = damp(q.kick, 0, 5, dt); if (q.dead) return; if (q.man && (q.man.dead || q.man.team !== this.team)) q.man = null; let aim = q.man ? q.aim : null;
    if (!q.man) { if ((q.lookT -= dt) < 0) { q.lookT = rand(.8, 1.5); let b = null, bs = range; for (const o of G.targets(this.team)) { if (o.under > .5 || o.ship) continue; const d = o.p.distanceTo(q.p) * (o.cls === 'carrier' && q.k === 'cannon' ? .35 : 1); if (d < bs && d > 16 && sight(q.m, o.mid(t2), 6)) { bs = d; b = o; } } q.foe = b; } if (q.foe && !q.foe.dead) { const D = q.foe.p.distanceTo(q.p), T_ = D / 300; aim = q.foe.mid(t1).addScaledVector(q.foe.v, T_ * .9); } }
    let ty = q.rest, tp = 0; if (aim) { t2.copy(aim).sub(q.m); const D = Math.hypot(t2.x, t2.z); ty = wrap(Math.atan2(t2.x, t2.z) - this.yaw); tp = clamp(Math.atan2(t2.y, D) + (q.man ? 0 : 4 * D / 300 / 300), -1.2, .9); } const r = q.man ? 9 : 1.4; q.ty = wrap(q.ty + clamp(wrap(ty - q.ty) * (1 - Math.exp(-r * dt)), -1.4 * dt, 1.4 * dt)); q.tp = damp(q.tp, tp, r, dt);
    if (!q.man && aim && q.cd <= 0 && Math.abs(wrap(ty - q.ty)) < .06) { q.cd = every * rand(.9, 1.3); const D = aim.distanceTo(q.m); this.shoot(q, aim, this.crew, q.k === 'cannon' ? 420 : 170, q.k === 'cannon' ? 16 : 8, q.k === 'cannon' ? D * .02 : 4 + D * .015); } }
  muzzle(q, out) { q.g.updateWorldMatrix(true, true); return q.b.localToWorld(out.set(q.bar * (q.k === 'cannon' ? 1.6 : 1), 0, q.k === 'cannon' ? 13 : 8.4)); }
  shoot(q, aim, by, dmg, splash, miss = 0) { q.bar *= -1; q.kick = 1; const m = this.muzzle(q, new V()), D = m.distanceTo(aim), T_ = Math.max(.3, D / 300), gr = 8, v = new V((aim.x + rand(-miss, miss) - m.x) / T_, (aim.y + rand(-miss, miss) * .3 - m.y) / T_ + gr * T_ / 2, (aim.z + rand(-miss, miss) - m.z) / T_); G.shoot({ rocket: 1, shell: 1, gr, p: m, v, dmg, splash, wall: 4, by, life: T_ + .8 }); G.fx.light(m, '#ffd9a0', q.k === 'cannon' ? 10 : 6, .2); G.fx.boom(m, q.k === 'cannon' ? 1.2 : .7); G.fx.smoke(m, 5, 1.8, '#fff', 8, 4); G.snd('howitzer', m, q.k === 'cannon' ? .9 : 1.25, .7); }
  pose(dt) { const time = G.time || 0, g = this.g; g.position.set(this.p.x, this.y, this.p.z); g.rotation.set(-Math.atan(this.kz), this.yaw, Math.atan(this.k), 'YXZ');
    for (const q of [...this.guns, ...this.cannons]) { q.g.rotation.y = q.ty; q.b.rotation.x = q.dead ? damp(q.b.rotation.x, .3, 2, dt) : -q.tp; q.b.position.z = (q.k === 'cannon' ? 2.6 : 1.4) - q.kick * 1.6; }
    for (const q of this.fans) { const on = !q.dead && q.spin; q.rpm = damp(q.rpm || 0, on ? 9 : 0, on ? 1 : .35, dt); q.rotor.rotation.y += q.rpm * dt; if (q.dead && (q.smokeT -= dt) < 0) { q.smokeT = .25; G.fx.smoke(q.c, 3, 3, '#2a2622', 20, 10); if (Math.random() < .4) G.fx.spark(q.c, 6, '#ffb45a', 20); } }
    const live = this.alive, e = live ? .8 + .3 * Math.sin(time * 2) : Math.max(0, (this.glowK ?? 1) - dt * .3); this.glowK = e; const col = this.team ? [4, .7, .4] : [.8, 2.2, 4.2]; this.glow.color.setRGB(col[0] * e, col[1] * e, col[2] * e); const j = live ? .8 + .2 * Math.sin(time * 17) : 0; this.jet.color.setRGB(2.4 * j, 1.5 * j, .7 * j); }
}
