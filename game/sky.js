// The sky carriers over Greywater: each side gets one partway through Attrition. Each is a giant mech folded up and lying face down,
// with the flight deck on its back: its arms folded along its sides, the fists out front as the bow, the head tucked between them,
// the legs running back as the stern with the soles of its feet as the engines, and its backpack standing up as the bridge.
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
const BOXES = [[-32, 32, -96, 96, -3, 0], [-32, 32, -96, 96, -25, -3], [32, 48, -8, 140, -16, 0], [-48, -32, -8, 140, -16, 0], [32, 48, -4, 82, -28, -16], [-48, -32, -4, 82, -28, -16], [11, 29, -194, -96, -21, -3], [-29, -11, -194, -96, -21, -3], [-11, 11, -84, -44, 0, 22], [-9, 9, -80, -58, 22, 32], [-11, 11, 96, 130, -24, 12], [33, 55, 64, 96, 0, 8], [-55, -33, 64, 96, 0, 8], [10, 30, -194, -178, 0, 10], [-30, -10, -194, -178, 0, 10]].map(([x0, x1, z0, z1, y0, y1]) => ({ x0, x1, z0, z1, y0, y1 }));
const FANS = [[62, -64], [62, 0], [62, 64], [-62, -64], [-62, 0], [-62, 64]], FN = ['Left aft fan', 'Left middle fan', 'Left fore fan', 'Right aft fan', 'Right middle fan', 'Right fore fan'];
const GUNS = [[40, 104, 0], [-40, 104, 0], [24, -88, Math.PI], [-24, -88, Math.PI]], GN = ['Left fist gun', 'Right fist gun', 'Left hip gun', 'Right hip gun'];
const CANNONS = [[49.5, 32, Math.PI / 2], [-49.5, 32, -Math.PI / 2]], CNN = ['Left broadside', 'Right broadside'];

export class SkyCarrier {
  constructor(scene, team) {
    this.scene = scene; this.team = team; this.on = {}; this.p = new V(); this.yaw = 0; this.y = ALT; this.sp = 0; this.w = 0; this.phase = ''; this.t = 0; this.open = 0; this.k = 0; this.kz = 0; this.hitT = 0; this.small = 0; this.sky = 1;
    this.g = new T.Group(); this.g.visible = false; scene.add(this.g); this.tm = armour(); this.cm = armour({ color: SIDE_[team] }); this.cm.fin.value = 2; this.glow = new T.MeshBasicMaterial({ color: SIDE_[team] }); this.jet = new T.MeshBasicMaterial({ color: '#000' });
    this.hull = { on: 0, x: 0, y: 0, z: 0, s: 0, c: 1, k: 0, kz: 0, r2: 200 * 200, hull: 1, sky: this, boxes: BOXES.map(b => ({ ...b })) }; HULLS.push(this.hull);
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
    // a solid run along the body: slices of [z, width, height, corner, middle height, middle across]
    const run = (rings, col) => loft(rings.map(([z, w, h, ch, y, x = 0]) => [z, w, h, ch, -y, x]), col, { r: [90, 0, 0] });
    const drum = (x, y, z, r, w, col = H3) => a.push(cyl(r, r, w, col, [x, y, z], [0, 0, 90], 22), cyl(r * .55, r * .55, w + 1, 'G', [x, y, z], [0, 0, 90], 14));
    // ---- the flight deck, plated over its back ----
    a.push(box(64, 3, 192, DK, [0, -1.5, 0], 0, .4)); for (let z = -88; z <= 88; z += 16) a.push(box(62, .5, .8, '#2b3134', [0, -.5, z], 0, .05));
    for (let z = -84; z < 90; z += 12) deckM(.8, 6, 0, z); for (const x of [-14, 14]) deckM(.5, 176, x, -4); for (const x of [-15.2, 15.2]) deckM(.25, 176, x, -4, HAZ);
    for (let i = 0; i < 9; i++) deckM(1.2, 3.2, -9.6 + i * 2.4, 92, i % 2 ? HAZ : INK); for (const [x, z] of [[-24, 30], [24, -20], [-24, -10], [24, 60]]) for (const s of [-1, 1]) { deckM(9, .35, x, z + s * 6, HAZ); deckM(.35, 12, x + s * 4.5, z, HAZ); }
    for (const z of [-30, 36]) a.push(box(64.2, .16, .5, INK, [0, .04, z], 0, .02)); for (let z = -92; z <= 92; z += 8) for (const s of [-1, 1]) L.push(box(.5, .3, .9, 'L', [s * 31.6, .15, z], 0, .05));
    // ---- the torso, face down under the deck: chest, ribbed belly, pelvis, with its core glowing through the chest ----
    a.push(run([[16, 60, 20, 4, -13], [60, 64, 22, 5, -13.5], [90, 60, 20, 5, -13], [97, 46, 15, 4, -11]], H1), run([[-24, 40, 16, 3, -11], [18, 42, 17, 3, -11]], H2), run([[-66, 46, 17, 4, -11.5], [-52, 56, 20, 4, -12], [-22, 48, 18, 4, -12]], H1));
    for (const s of [-1, 1]) a.push(box(27, 3, 36, H3, [s * 15, -24.6, 62], [0, 0, s * 7], .8), box(10, 2.4, 24, H2, [s * 26, -22, 30], [0, 0, s * 18], .5), box(16, 3, 20, H3, [s * 13, -22.4, -44], [0, 0, s * 10], .6));
    for (let z = -18; z <= 14; z += 8) a.push(box(34, 2.6, 5, H3, [0, -19.6, z], 0, .6)); a.push(box(14, 4, 14, H3, [0, -23, -60], 0, 1));
    L.push(box(9, .5, 12, 'L', [0, -26.3, 62], 0, .1)); for (const s of [-1, 1]) L.push(box(.5, .5, 18, 'L', [s * 6.5, -26, 62], 0, .05));
    for (let z = -50; z <= 50; z += 20) c.push(box(15, .25, .5, '#fff', [0, -25.2, z], 0, .05));
    // ---- the head, tucked between the fists, looking out over the bow ----
    a.push(box(14, 16, 12, 'G', [0, -6, 98], [-20, 0, 0], .8), cyl(1.4, 1.4, 16, 'G', [-4, -6, 100], [70, 0, 0], 8), cyl(1.4, 1.4, 16, 'G', [4, -6, 100], [70, 0, 0], 8));
    a.push(loft([[-18, 18, 22, 4, 112], [-4, 22, 26, 5, 112], [6, 22, 25, 5, 111.5], [11, 17, 20, 4, 110.5], [13, 11, 13, 3, 110]], H1)); // the helmet, chin down near the deck line, crown up above it
    a.push(box(20, 7, 3, H3, [0, -7.5, 124], [12, 0, 0], .8), box(18, 3, 6, H3, [0, 5.6, 122.6], [-22, 0, 0], .6), box(10, 2.4, 2.6, INK, [0, -13, 125], 0, .3), box(2.4, 6, 24, H3, [0, 13.4, 108], [6, 0, 0], .5));
    for (const s of [-1, 1]) a.push(box(5, 15, 16, H3, [s * 12.4, -1, 110], [0, 0, s * -6], 1), box(.4, 3, 7, HAZ, [s * 15.1, 1, 110], [0, 0, s * -6], .1), box(2, 2, 14, H2, [s * 8, 12, 114], [-10, s * 14, 0], .3), cyl(.5, .5, 14, 'G', [s * 13, 9, 100], [-30, 0, 0], 6));
    for (const s of [-1, 1]) { const x = s * 40, X = s * 20;
      // ---- an arm, folded at its side: shoulder, upper arm tucked under, elbow at the waist, forearm along the top, the fist out front ----
      drum(s * 36, -11, 80, 9, 9); a.push(loft([[-2, 26, 34, 5, 80, s * 44], [5, 26, 33, 6, 80, s * 45], [9, 20, 28, 5, 80.5, s * 46], [10.4, 12, 20, 3, 81, s * 46.5]], H3), box(3, 12, 32, H2, [s * 58, 1, 80], [0, 0, s * -24], .8), box(.4, 6, 20, HAZ, [s * 59.8, 2, 80], [0, 0, s * -24], .1), box(16, 1.6, 2.4, H2, [s * 45, 9.8, 92], [20, 0, 0], .3)); L.push(box(.5, .5, 10, 'L', [s * 56.6, 6.4, 80], [0, 0, s * -24], .05));
      a.push(run([[0, 14, 12, 3, -22, x], [80, 15, 13, 3, -22, x]], H2), box(3, 10, 54, H3, [x + s * 8, -22, 40], 0, .6));
      drum(x, -15, 0, 8.5, 18); a.push(box(14, 10, 8, H2, [x, -24, -4], [24, 0, 0], .8));
      a.push(run([[-6, 15, 15, 3.5, -8, x], [100, 16, 16, 3.5, -8, x], [110, 15, 15, 3.5, -8, x]], H1), cyl(1.6, 1.6, 70, 'G', [x - s * 6, -17, 40], [90, 0, 0], 8));
      for (let z = 2; z < 104; z += 14) { a.push(box(2, 11, 13, (z / 14 | 0) % 2 ? H1 : H3, [x + s * 8.6, -7, z + 6], [0, 0, s * -5], .5)); if ((z / 14 | 0) % 3 === 1) a.push(box(.3, 2.4, 3.6, HAZ, [x + s * 9.8, -6, z + 8], [0, 0, s * -5], .1)); }
      a.push(box(19, 18, 7, H3, [x, -8, 111], 0, 1.2)); L.push(box(.4, 1, 14, 'L', [x + s * 9.7, -8, 111], 0, .1));
      a.push(run([[114, 15, 14, 3, -8, x], [130, 16, 15, 3.5, -8.5, x], [139, 12, 11, 3, -9, x]], H2)); for (let k = 0; k < 4; k++) a.push(box(3.4, 3.6, 5, H3, [x + (k - 1.5) * 3.8, -1.6, 134], 0, .5), box(.4, 12, 13, INK, [x + (k - 1.5) * 3.8 + 1.9, -8.6, 128], 0, .05));
      a.push(box(4.6, 6, 14, H1, [x - s * 8.8, -11, 124], [0, s * 14, 0], .8)); L.push(box(.5, .8, 8, 'L', [x, -14.6, 136], 0, .1));
      // ---- a leg, running back: hip, thigh, knee, shin, and the foot standing up with its sole as the engine ----
      drum(X, -14, -56, 8, 10); a.push(run([[-56, 18, 18, 4, -12, X], [-120, 17, 17, 4, -11.5, X]], H1), box(14, 3, 52, H3, [X, -21.8, -90], 0, .8));
      drum(X, -12, -123, 8.5, 18); a.push(box(16, 5, 15, H3, [X, -21, -123], [-22, 0, 0], .8));
      a.push(run([[-124, 16, 16, 4, -12, X], [-174, 18, 18, 4, -12, X]], H2), box(15, 3, 48, H3, [X, -21.8, -150], 0, .8), cyl(1.8, 1.8, 46, 'G', [X, -2.4, -148], [90, 0, 0], 8));
      for (let z = -170; z < -126; z += 12) a.push(box(2, 12, 10, H3, [X + s * 9.5, -12, z], [0, 0, s * -4], .5));
      a.push(cyl(6, 6, 14, 'G', [X, -12, -178], [0, 0, 90], 14), box(22, 30, 14, H1, [X, -6, -186], 0, 2), box(20, 9, 12, H3, [X, -24, -182], [-10, 0, 0], 1), box(24, 6, 16, H3, [X, 9.4, -186.5], 0, 1.4), box(17, 21, 1.4, INK, [X, -6, -193.4], 0, .4), box(2.4, 24, 3, HAZ, [X + s * 10.2, -6, -192], 0, .3));
      for (let i = 0; i < 5; i++) L.push(box(13, .9, .4, 'L', [X, -14 + i * 3.8, -194], 0, .1));
      // the hip armour out to the hip fan
      a.push(box(24, 4, 30, H3, [s * 40, -5, -64], [0, 0, s * -8], 1), box(.4, 5, 20, HAZ, [s * 52, -6.5, -64], [0, 0, s * -8], .1));
      // ---- the lift fans: in its shoulders, elbows and hips, each in a heavy armoured pod on a hinge drum ----
      for (const [fx, fz] of FANS.filter(f => Math.sign(f[0]) === s)) {
        for (let i = 0; i < 8; i++) { const an = (i + .5) * 45, r = an * Math.PI / 180, sn = Math.sin(r), cs = Math.cos(r), out = Math.abs(sn * s - 1) < .2; a.push(box(16, 15, 5.6, i % 2 ? H1 : H2, [fx + sn * 19.6, -6.5, fz + cs * 19.6], [0, an, 0], 1)); a.push(box(11, i % 2 ? 9 : 11, 1.6, i % 2 ? H2 : H3, [fx + sn * 23, -7, fz + cs * 23], [0, an, 0], .5), box(14, 1.6, 6.4, H3, [fx + sn * 19.6, .9, fz + cs * 19.6], [0, an, 0], .4)); if (out || i % 4 === 1) a.push(box(4.4, 4, .4, HAZ, [fx + sn * 24, -5, fz + cs * 24], [0, an, 0], .1)); }
        a.push(lathe([[17.2, -14], [17.6, -10], [17.4, 1.4], [16.4, 2], [16.2, -10], [16.6, -14]], H3, { p: [fx, 0, fz] }, 48), lathe([[0, -.5], [3.6, -.4], [4.2, 1], [2.8, 2.6], [0, 3]], H1, { p: [fx, -9, fz] }, 18), ...[0, 45, 90, 135].map(r => box(34, 1.2, 1.4, H2, [fx, -12.6, fz], [0, r, 0], .3)));
        a.push(cyl(4.6, 4.6, 30, H3, [s * 47, -4, fz], [90, 0, 0], 18), cyl(2.6, 2.6, 31, 'G', [s * 47, -4, fz], [90, 0, 0], 12));
        c.push(box(.5, .6, 3, '#fff', [fx + s * 24.6, -1, fz], 0, .1)); }
      for (const [gx, gz] of GUNS.filter(q => Math.sign(q[0]) === s)) a.push(cyl(4.6, 5.2, 1.6, H3, [gx, .8, gz], 0, 18)); }
    // ---- the backpack, standing up off its back: twin thrusters, and the bridge on top ----
    a.push(box(22, 6, 40, H2, [0, 3, -64], 0, 1.2)); for (const s of [-1, 1]) { a.push(cyl(6, 7, 34, H1, [s * 6.6, 11, -66], [90, 0, 0], 18), cyl(4.6, 5.6, 2, 'G', [s * 6.6, 11, -83.4], [90, 0, 0], 16), box(.4, 6, 20, HAZ, [s * 11, 6, -60], 0, .1)); L.push(cyl(4.2, 4.2, .4, 'L', [s * 6.6, 11, -84.5], [90, 0, 0], 16)); }
    a.push(loft([[17, 18, 22, 3, -67], [24, 17, 21, 3, -67], [30, 13, 17, 2.5, -68], [32, 8, 10, 2, -69]], H1), box(14, 1.6, 3, H3, [0, 28.6, -59.4], [-28, 0, 0], .4), box(1.4, 6, 12, H3, [0, 34, -70], [8, 0, 0], .4), cyl(.45, .45, 14, 'G', [5, 38, -72], 0, 6), cyl(.3, .3, 10, 'G', [-5, 36, -72], 0, 6), box(6, 1.4, .3, 'G', [5, 42, -72], [0, 30, 0], .05));
    for (let i = 0; i < 4; i++) c.push(box(1.6, .4, .4, '#fff', [-4.8 + i * 3.2, 18, -56.4], 0, .05)); L.push(box(13, 1.2, .3, 'L', [0, 25.6, -56.6], 0, .05));
    const eye = new T.Mesh(new T.BoxGeometry(16, 2.2, .6), this.glow); eye.position.set(0, -.4, 125.4); eye.rotation.x = -.15; this.g.add(eye); for (const x of [-5.5, 5.5]) { const e2 = new T.Mesh(new T.BoxGeometry(3.4, 2.8, .7), this.glow); e2.position.set(x, -.2, 125.6); this.g.add(e2); }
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
  spot() { const L = [[-20, -30], [20, 10], [-8, 50], [8, -20], [-22, 60], [20, 70], [0, 20], [-22, -50]], [x, z] = L[Math.random() * L.length | 0]; return this.world(x + rand(-3, 3), 0, z + rand(-3, 3), new V()); }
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
      if (this.y < ALT - 40 && (this.sT = (this.sT || 0) - dt) < 0) { this.sT = .15; for (let i = 0; i < 3; i++) { this.world(rand(-50, 50), -20, rand(-150, 120), t1); if (floor(t1.x, t1.y + 6, t1.z) > ground(t1.x, t1.z) + 1) G.blast?.(t1.clone(), 22, 300, this.by || null, 1); } }
      let hit = 0; for (const [u, w] of [[-48, -100], [48, -100], [-48, 100], [48, 100], [0, 0], [-60, 0], [60, 0], [-40, 136], [40, 136], [-20, -190], [20, -190]]) { this.world(u, -18, w, t1); const g = Math.max(ground(t1.x, t1.z), SEA - 6); if (t1.y < g) { hit = Math.max(hit, g - t1.y); } } if (hit > 0) { this.y += hit; this.crash(); } }
    else if (this.phase === 'wreck') { this.sp = 0; this.w = 0; if (this.t < 5) { const sg = Math.sign(this.k) || 1; this.k = damp(this.k, sg * .06, 1.1, dt); this.kz = damp(this.kz, .025, 1.1, dt); let m = -1e9; for (const [u, w, y] of [[-48, -100, -16], [48, -100, -16], [-48, 100, -16], [48, 100, -16], [-40, 0, -28], [40, 0, -28], [-62, 0, -14], [62, 0, -14], [-62, -64, -14], [62, 64, -14], [0, 0, -26], [-40, 136, -16], [40, 136, -16], [-20, -186, -30], [20, -186, -30], [0, 112, -24]]) { this.world(u, y, w, t1); m = Math.max(m, Math.max(ground(t1.x, t1.z), SEA - 6) - t1.y); } this.y += m; } if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = rand(.3, .9); this.world(rand(-48, 48), rand(-4, 6), rand(-100, 100), t1); G.fx.smoke(t1, 6, 4, '#3a3632', 26, 16); if (Math.random() < .3) G.fx.light(t1, '#ff9a4a', 8, .5); } }
    p.x += Math.sin(this.yaw) * this.sp * dt; p.z += Math.cos(this.yaw) * this.sp * dt; const h = this.hull, s = h.s = Math.sin(this.yaw), c = h.c = Math.cos(this.yaw); h.x = p.x; h.z = p.z; h.y = this.y; h.k = this.k; h.kz = this.kz;
    // everybody standing on it goes where it goes
    const s0 = Math.sin(oa), c0 = Math.cos(oa), da = wrap(this.yaw - oa); if (p.x !== ox || p.z !== oz || da || this.y !== oy || this.k !== ok || this.kz !== okz) for (const u of units) { if (u.dead) continue; const dx = u.p.x - ox, dz = u.p.z - oz; if (Math.abs(dx) > 210 || Math.abs(dz) > 210) continue; const a = dx * c0 - dz * s0, b = dx * s0 + dz * c0, hh = u.p.y - oy - a * ok - b * okz; if (!BOXES.some(q => a > q.x0 - 3 && a < q.x1 + 3 && b > q.z0 - 3 && b < q.z1 + 3) || hh < -3.5 || hh > (u.heli ? 8 : 42)) continue; if (!u.on && !u.climb && hh > 4) continue; const nx = p.x + a * c + b * s - u.p.x, nz = p.z - a * s + b * c - u.p.z, ny = this.y + a * this.k + b * this.kz + hh - u.p.y; u.p.x += nx; u.p.z += nz; u.p.y += ny; u.yaw += da; u.m.g.position.x += nx; u.m.g.position.z += nz; u.m.g.position.y += ny; for (const f of u.m.worn?.feet || []) if (f.w) { f.w.x += nx; f.w.z += nz; f.w.y += ny; } }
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
