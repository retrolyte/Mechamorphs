// The sky carriers over Greywater: each side gets one partway through Attrition. Two long hulls with a flight deck slung between them,
// three ducted lift fans out on pylons along each hull, and a gantry across the stern with the bridge on top of it like a head on shoulders.
// You can come in on your side's deck, man its guns, or step off the edge and drop into the city. Break the fans and it comes down,
// and what comes down stays down: the wreck lies where it fell, burning, and you can fight across it
import { NET } from './net.js';
import * as T from 'three';
import { loft, box, cyl, lathe, build } from './parts.js';
import { HULLS, SEA, floor, ground, sight, rz } from './city.js';
import { G, damp, wrap, rand } from './unit.js';
import { armour, Part } from './titan.js';
const V = T.Vector3, clamp = T.MathUtils.clamp, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, t1 = new V(), t2 = new V(), t3 = new V();
const H1 = '#5f6870', H2 = '#4a535a', H3 = '#7b858c', DK = '#343b3f', INK = '#14191d', CHALK = '#b9b5a6', HAZ = '#b98a24', SIDE_ = ['#4fb4ff', '#ff5a4a'];
export const ALT = 150, SKY_TICKETS = 40;
// solid, in the carrier's own space: x across (left positive), z toward the bow, y up from the deck
const BOXES = [[-32, 32, -96, 96, -3, 0], [32, 48, -108, 104, -16, 0], [-48, -32, -108, 104, -16, 0], [-12, 12, -62, 62, -24, -3], [36, 44, -68, -58, 0, 28], [-44, -36, -68, -58, 0, 28], [-44, 44, -68, -58, 22, 28], [-9, 9, -72, -54, 28, 40]].map(([x0, x1, z0, z1, y0, y1]) => ({ x0, x1, z0, z1, y0, y1 }));
const FANS = [[62, -64], [62, 0], [62, 64], [-62, -64], [-62, 0], [-62, 64]], FN = ['Left aft fan', 'Left middle fan', 'Left fore fan', 'Right aft fan', 'Right middle fan', 'Right fore fan'];
const GUNS = [[40, 84, 0], [-40, 84, 0], [40, -84, Math.PI], [-40, -84, Math.PI]], GN = ['Left bow gun', 'Right bow gun', 'Left stern gun', 'Right stern gun'];
const CANNONS = [[49.5, 24, Math.PI / 2], [-49.5, 24, -Math.PI / 2]], CNN = ['Left broadside', 'Right broadside'];

export class SkyCarrier {
  constructor(scene, team) {
    this.scene = scene; this.team = team; this.on = {}; this.p = new V(); this.yaw = 0; this.y = ALT; this.sp = 0; this.w = 0; this.phase = ''; this.t = 0; this.open = 0; this.k = 0; this.kz = 0; this.hitT = 0; this.small = 0; this.sky = 1;
    this.g = new T.Group(); this.g.visible = false; scene.add(this.g); this.tm = armour(); this.cm = armour({ color: SIDE_[team] }); this.cm.fin.value = 2; this.glow = new T.MeshBasicMaterial({ color: SIDE_[team] }); this.jet = new T.MeshBasicMaterial({ color: '#000' });
    this.hull = { on: 0, x: 0, y: 0, z: 0, s: 0, c: 1, k: 0, kz: 0, r2: 135 * 135, hull: 1, sky: this, boxes: BOXES.map(b => ({ ...b })) }; HULLS.push(this.hull);
    this.fans = FANS.map((q, i) => Object.assign(new Part(this, FN[i], 'fan', 5200, 13), { at: q, side: q[0] > 0 ? 0 : 1 }));
    this.guns = GUNS.map((q, i) => Object.assign(new Part(this, GN[i], 'gun', 2600, 5), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 2, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.cannons = CANNONS.map((q, i) => Object.assign(new Part(this, CNN[i], 'cannon', 3600, 6), { at: q, rest: q[2], ty: q[2], tp: 0, cd: 4, kick: 0, bar: 1, lookT: 0, aim: new V() }));
    this.parts = [...this.fans, ...this.guns, ...this.cannons];
    this.crew = { hp: 1, max: 1, dead: 1, name: team ? 'Their sky carrier' : 'Our sky carrier', team, p: new V(), hits: new Map(), ship: 1, charge() { }, w: { gun: 'deck guns', n: 'Sky carrier' } };
    this.model();
  }
  mesh(list, mat, at = this.g) { const g = build(list, {}, mat), m = g.children[0]; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; at.add(m); return m; }
  model() {
    const a = [], c = [], deckM = (w, d, x, z, k = CHALK) => a.push(box(w, .1, d, k, [x, .06, z], 0, .02));
    // the flight deck and its underside
    a.push(box(64, 3, 192, DK, [0, -1.5, 0], 0, .4)); for (let z = -88; z <= 88; z += 16) a.push(box(62, .5, .8, '#2b3134', [0, -.5, z], 0, .05));
    for (let z = -84; z < 90; z += 12) deckM(.8, 6, 0, z); for (const x of [-14, 14]) deckM(.5, 176, x, -4, HAZ); for (let i = 0; i < 9; i++) deckM(1.2, 3.2, -9.6 + i * 2.4, 92, i % 2 ? HAZ : INK); for (const [x, z] of [[-20, 30], [20, -20], [-20, -36]]) for (const s of [-1, 1]) { deckM(9, .35, x, z + s * 6, HAZ); deckM(.35, 12, x + s * 4.5, z, HAZ); }
    // the two hulls: long, slab-sided, a wedge at the bow and engine bells at the stern
    for (const s of [-1, 1]) { const x = s * 40; a.push(loft([[-16, 14, 196, 3, -4, x], [-6, 16.6, 206, 4, -2, x], [0, 16, 210, 3, -2, x]], H1), loft([[-16.1, 12, 150, 2, -4, x], [-17.5, 8, 120, 2, -8, x]], H2));
      for (let z = -96; z < 98; z += 12) a.push(box(.6, 12, 10.6, s > 0 ? H2 : H3, [x + s * 8.3, -8, z], [0, 0, s * -3], .4)); for (let z = -90; z < 96; z += 8) a.push(box(.3, .6, 3, INK, [x + s * 8.65, -3.2, z], 0, .05));
      for (const z of [-30, 6, 42]) a.push(box(.4, 3.2, 6, '#1c2226', [x + s * 8.6, -9, z], 0, .1));
      for (const dz of [-6, 6]) { a.push(lathe([[3.8, 0], [4.6, 1], [4.4, 5], [5, 7], [4.2, 7.2], [3.4, 4], [3.2, .4]], 'F', { p: [x + dz * .9, -8, -104], r: [-90, 0, 0] }, 20)); const j = new T.Mesh(new T.CircleGeometry(3.3, 20), this.jet); j.position.set(x + dz * .9, -8, -110.9); j.rotation.y = Math.PI; this.g.add(j); }
      // pylons out to the fans, with a duct ring round each rotor
      for (const [fx, fz] of FANS.filter(f => Math.sign(f[0]) === s)) { a.push(box(14, 3.4, 7, H2, [s * 54, -6, fz], 0, .5), box(14, 1.4, 3, H3, [s * 54, -3.6, fz], 0, .3), lathe([[13.4, -2.6], [13.8, 0], [13.6, 2.6], [12.6, 2.9], [12, 0], [12.4, -2.8]], H1, { p: [fx, -6, fz] }, 36), cyl(1.6, 1.6, 4, 'G', [fx, -6, fz], 0, 12), ...[0, 60, 120].map(r => box(24, .6, .8, H2, [fx, -8.8, fz], [0, r, 0], .1)));
        c.push(box(.5, .5, 2.4, '#fff', [fx + s * 13.9, -6, fz], 0, .1)); }
      // the deck guns' rings and a way up onto each hull
      for (const [gx, gz] of GUNS.filter(q => Math.sign(q[0]) === s)) a.push(cyl(4.4, 5, 1.6, H3, [gx, .8, gz], 0, 18)); a.push(box(14, .4, 16, DK, [x, .2, 0], 0, .1)); }
    // the keel under the middle: the hangar the drop pods leave from
    a.push(loft([[-24, 12, 100, 3, 0], [-14, 20, 120, 4, 0], [-3, 22, 124, 4, 0]], H2)); for (let z = -50; z <= 50; z += 20) { a.push(box(14, .4, 8, '#1a1f22', [0, -24.1, z], 0, .1)); c.push(box(15, .25, .5, '#fff', [0, -24.2, z + 4.2], 0, .05), box(15, .25, .5, '#fff', [0, -24.2, z - 4.2], 0, .05)); }
    // the gantry across the stern: two legs on the hulls, the shoulders across, the bridge on top looking forward
    for (const s of [-1, 1]) a.push(box(8, 28, 10, H1, [s * 40, 14, -63], 0, 1.2), box(9, 4, 11, H3, [s * 40, 2, -63], 0, .5), box(2, 20, 2, INK, [s * 40, 14, -57.5], 0, .2));
    a.push(loft([[22, 90, 10, 3, -63], [25.5, 92, 11, 3, -63], [28, 88, 10, 2, -63]], H1), loft([[28, 18, 18, 3, -63], [34, 18, 16, 4, -63], [40, 14, 12, 4, -63.5]], H2), box(22, 3, 4, H3, [0, 30, -53.6], 0, .5), cyl(.4, .4, 14, 'G', [6, 46, -64], 0, 6), box(5, 1.6, .3, 'G', [6, 50, -64], [0, 30, 0], .05));
    const eye = new T.Mesh(new T.BoxGeometry(14, 1.6, .4), this.glow); eye.position.set(0, 35, -54); this.g.add(eye);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) c.push(box(1.6, .4, .4, '#fff', [s * (30 + i * 3), 28.3, -57.5], 0, .05));
    this.body = this.mesh(a, this.tm); this.trim = this.mesh(c, this.cm);
    // rotors: one spinning group per fan, so a broken one can stop where it is
    for (const q of this.fans) { const [fx, fz] = q.at, r = new T.Group(); r.position.set(fx, -6, fz); this.g.add(r); this.mesh([cyl(2.2, 2.2, 1.4, H3, [0, .6, 0], 0, 16), ...[0, 1, 2, 3, 4, 5, 6].map(i => box(1.8, .3, 11.2, i % 2 ? H2 : H1, [Math.sin(i * .9) * 6.2, .4, Math.cos(i * .9) * 6.2], [0, i * 51.4, 12], .1))], this.tm, r); q.rotor = r; q.spin = 0; }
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
