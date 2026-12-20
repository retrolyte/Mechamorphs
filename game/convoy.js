// Convoy: one hauler, one road, and two teams who take turns at either end of it.
// Attackers wake it up and walk it home; defenders only have to keep somebody next to it. Whoever gets it further wins
import * as T from 'three';
import { loft, box, cyl, lathe, hose, build } from './parts.js';
import { HULLS, ground, floor, smash, trample, solid } from './city.js';
import { G, damp, wrap, rand } from './unit.js';
import { Titan, Part, armour } from './titan.js';
import { mid, wide } from './desert.js';
import { road, legAt, LEGS, STOPS, LONG, START } from './route.js';
import { LITE } from './lite.js';
const V = T.Vector3, clamp = T.MathUtils.clamp, t1 = new V(), t2 = new V(), sd = f => [1, -1].flatMap(f), SIDE_ = ['#4fb4ff', '#ff5a4a'];
export const NEAR = 32, ROOF = 10.2; // how close counts, and how high its back is
const S1 = '#8d7a58', S2 = '#6f6047', S3 = '#a89270', INK = '#191715', GM = '#4b4843', HAZ = '#c09030', WX = [-6.9, -2.35, 2.35, 6.9];
const BOXES = [[-4.6, 4.6, -9.4, 9.6, -1.2, 5.6], [-3.6, 3.6, 4.4, 9, 5.6, 8.1], [-3.7, 3.7, -8, 4.4, 5.6, ROOF]].map(([x0, x1, z0, z1, y0, y1]) => ({ x0, x1, z0, z1, y0, y1 }));
export class Hauler {
  constructor(scene) {
    Object.assign(this, { scene, on: {}, small: 1, phase: '', open: 0, team: 0, sp: 0, s: 0, yaw: 0, pitch: 0, roll: 0, gy: 0, t: 0, spin: 0, glow: 1, aim: null, zapT: 0 }); this.p = new V(); this.g = new T.Group(); this.g.rotation.order = 'YXZ'; this.g.visible = false; scene.add(this.g); this.hull = { on: 0, x: 0, y: 0, z: 0, s: 0, c: 1, k: 0, kz: 0, r2: 420, hull: 1, boxes: BOXES }; HULLS.push(this.hull);
    this.tm = armour(); this.cm = armour({ color: SIDE_[0] }); this.cm.fin.value = 2; this.lamp = new T.MeshBasicMaterial({ color: '#fff' }); this.coreM = new T.MeshBasicMaterial({ color: '#fff' }); const q = new Part(this, 'Hauler gun', 'gun', 2400, 4); Object.assign(q, { rest: 0, ty: 0, tp: 0, kick: 0, cd: 0, lookT: 0, bar: 1, man: null, foe: null }); this.guns = [q]; this.parts = [q]; this.crew = { hp: 1, max: 1, dead: 1, name: 'The hauler', team: 0, p: new V(), hits: new Map(), ship: 1, charge() { }, w: { gun: 'gun', n: 'Hauler' } }; this.model();
  }
  mesh(list, mat, at = this.g) { const m = build(list, {}, mat).children[0]; m.receiveShadow = true; at.add(m); return m; }
  model() {
    const a = [], c = [];
    // the bed: a deep armoured keel, with a plough on the front and a step down the back
    a.push(loft([[1.5, 6.4, 17, .8], [2.8, 8.2, 18.6, 1], [5.2, 8.8, 18.8, .9], [5.6, 8.2, 18.2, .6]], S2), box(6.6, 1, 16, INK, [0, 1.7, 0], 0, .2), loft([[.5, 8.8, 1.2, .3, 10.2], [2.2, 9.6, 1.6, .4, 10.6], [4.2, 8.4, 1.1, .3, 9.8]], S3), ...[-3, -1, 1, 3].map(x => loft([[.3, .5, 1.2, .1, 10.9], [2.4, .5, 1.5, .1, 11.2], [4, .4, .8, .1, 10.4]], GM, { p: [x, 0, 0] })), ...[-3.6, -1.2, 1.2, 3.6].map((x, i) => box(1.1, .5, .16, i % 2 ? INK : HAZ, [x, 4.7, 10.42], [-14, 0, 0], .03)));
    for (const s of [1, -1]) { for (let i = 0; i < 5; i++) a.push(loft([[2.5, .4, 3.2, .16, 0], [5.4, .5, 3.1, .16, 0], [6.5, .3, 2.6, .12, 0, -s * .3]], i % 2 ? S1 : S3, { p: [s * 4.75, 0, -7.2 + i * 3.6] }), box(.14, .3, 2.2, GM, [s * 5.05, 4.4, -7.2 + i * 3.6], 0, .04), ...[-1.1, 1.1].map(z => cyl(.12, .12, .16, GM, [s * 5.02, 5.2, -7.2 + i * 3.6 + z], [0, 0, 90], 6))); a.push(box(.8, .16, 14, GM, [s * 4.1, 5.72, -1.4], 0, .04)); }
    // the cab: low, with one slit to see out of
    a.push(loft([[5.4, 7, 4.8, .7, 6.7], [7.2, 6.4, 4.2, .8, 6.5], [8.1, 5.2, 3.2, .7, 6.2]], S1), box(5.2, .62, .3, INK, [0, 6.95, 8.72], [-12, 0, 0], .06), box(5.6, .24, .5, S3, [0, 7.42, 8.6], [-12, 0, 0], .06), ...sd(s => [cyl(.34, .42, 3.2, GM, [s * 3.1, 8.2, 4.5], 0, 12), cyl(.42, .42, .3, INK, [s * 3.1, 9.7, 4.5], 0, 12), box(.9, .6, .5, GM, [s * 2.6, 5.4, 9.55], 0, .1)]));
    // the cage, and what it is carrying: the sleeping heart of something much bigger
    for (const z of [-7.6, -4.6, -1.6, 1.4, 4.0]) a.push(...sd(s => [loft([[5.5, .7, .8, .14], [8.4, .6, .7, .14, 0, 0], [ROOF - .4, .7, .8, .14, 0, -s * .3]], S2, { p: [s * 3.25, 0, z] })]), box(6.6, .5, .8, S2, [0, ROOF - .35, z], 0, .1));
    a.push(box(7.2, .34, 12.2, S1, [0, ROOF - .17, -1.8], 0, .12), box(6.2, .12, 11.2, GM, [0, ROOF + .02, -1.8], 0, .04), ...sd(s => [box(.16, .5, 11.4, S3, [s * 3.5, ROOF + .2, -1.8], 0, .04), box(.3, .4, 11.6, GM, [s * 3.4, 7.1, -1.8], 0, .06)]), lathe([[.001, 5.5], [2.6, 5.5], [2.8, 5.8], [2.1, 6.1], [.001, 6.1]], GM, { s: [1, 1, 1.7], p: [0, 0, -1.8] }, 28)); for (const z of [-6.4, 2.8]) a.push(cyl(1.5, 2.2, .9, GM, [0, 7.7, z], [90, 0, 0], 20), cyl(.5, .5, 1.4, INK, [0, 7.7, z], [90, 0, 0], 14), ...[0, 1, 2, 3].map(i => { const n = i * 1.571 + .785; return box(.4, .4, 1.1, S3, [Math.cos(n) * 1.6, 7.7 + Math.sin(n) * 1.6, z], [0, 0, i * 90 + 45], .06); }), ...sd(s => hose([[s * 1.2, 7, z], [s * 2.6, 6.2, z * .8 - .4], [s * 2.9, 5.6, z * .5 - .9]], .16)).flat());
    c.push(...sd(s => [box(.12, .5, 12, '#fff', [s * 3.68, ROOF - .9, -1.8], 0, .04), box(.1, .34, 14, '#fff', [s * 5.1, 3.4, 0], 0, .03)]), box(4.4, .22, .2, '#fff', [0, 8, 7.9], 0, .03)); this.mesh(a, this.tm); this.mesh(c, this.cm); this.mesh([...sd(s => box(.7, .34, .12, '#fff', [s * 2.6, 5.4, 9.84], 0, .04)), ...sd(s => box(.5, .3, .1, '#fff', [s * 3.4, 4.6, -9.42], 0, .04))], this.lamp);
    const K = this.core = new T.Group(); K.position.set(0, 7.75, -1.8); this.g.add(K); this.heart = this.mesh([lathe([[.001, -2.9], [.9, -2.2], [1.55, -.7], [1.6, .6], [1, 2.1], [.001, 2.9]], '#fff', { r: [90, 0, 0] }, 10)], this.coreM, K); this.mesh([...[0, 1, 2, 3, 4].map(i => lathe([[1.62, -.12], [1.86, -.1], [1.86, .1], [1.62, .12]], INK, { p: [0, 0, -1.8 + i * .9], r: [90, 0, 0] }, 20))], this.tm, K);
    this.halo = new T.Mesh(new T.SphereGeometry(2.6, 18, 12).scale(1, .9, 1.7), new T.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false })); K.add(this.halo);
    this.wheels = WX.flatMap(z => [1, -1].map(s => { const w = new T.Group(); w.position.set(s * 4.1, 1.95, z); this.g.add(w); this.mesh([cyl(1.95, 1.95, 1.5, INK, [0, 0, 0], [0, 0, 90], 26), cyl(1.2, 1.2, 1.62, GM, [0, 0, 0], [0, 0, 90], 18), cyl(.5, .6, 1.9, S3, [0, 0, 0], [0, 0, 90], 10), ...Array.from({ length: 16 }, (_, i) => box(1.5, .3, .34, '#262220', [0, Math.cos(i * .3927) * 1.95, Math.sin(i * .3927) * 1.95], [i * 22.5, 0, 0], .05)), ...Array.from({ length: 6 }, (_, i) => cyl(.13, .13, 1.74, S1, [0, Math.cos(i * 1.047) * .84, Math.sin(i * 1.047) * .84], [0, 0, 90], 6))], this.tm, w); return { g: w, s, z }; }));
    // the gun on its back
    const q = this.guns[0], g = new T.Group(), b = new T.Group(); g.rotation.order = 'YXZ'; g.position.set(0, ROOF + .1, 1.6); this.g.add(g); q.at = [0, 1.6]; b.position.set(0, 2.1, .3); g.add(b); q.g = g; q.b = b; this.mesh([cyl(2, 2.3, .6, GM, [0, .25, 0], 0, 22), ...sd(s => [loft([[.4, .5, 2, .1], [2.4, .4, 1.3, .1]], S1, { p: [s * 1.5, 0, 0] }), loft([[0, 1.7, .3, .1, 1.5, s * 1.6], [3.4, 1.3, .24, .1, .9, s * 1.4]], S3)])], this.tm, g); this.mesh([loft([[-1.8, 1.9, 1.5, .2], [1.2, 1.7, 1.3, .2]], S2, { r: [90, 0, 0] }), ...sd(s => [cyl(.26, .3, 6, GM, [s * .5, 0, 3.6], [90, 0, 0], 14), cyl(.42, .42, .8, INK, [s * .5, 0, 6.4], [90, 0, 0], 14)]), cyl(.6, .6, 3.4, GM, [0, 0, 0], [0, 0, 90], 14)], this.tm, b);
  }
  // what the rest of the game asks of anything this big
  get alive() { return !!this.phase; } get docked() { return false; } get ready() { return false; } get berth() { return -1; } get top() { return this.gy + 14; } get hp() { return 1; } get max() { return 1; }
  targets() { return []; } broke() { } lost() { return 0; } spot() { return this.p.clone(); } berthSpot() { return [0, ROOF, 0]; } launch() { }
  hide() { this.phase = ''; this.open = 0; this.hull.on = 0; this.g.visible = false; this.guns[0].man = null; }
  world(x, y, z, o) { const h = this.hull; return o.set(h.x + x * h.c + z * h.s, h.y + y + x * h.k + z * h.kz, h.z - x * h.s + z * h.c); }
  local(p, o) { const h = this.hull, dx = p.x - h.x, dz = p.z - h.z, x = dx * h.c - dz * h.s, z = dx * h.s + dz * h.c; return o.set(x, p.y - h.y - x * h.k - z * h.kz, z); }
  over(p, m = 0) { if (!this.hull.on) return false; const l = this.local(p, t2); return l.y > 4.8 && Math.abs(l.x) < 5 + m && Math.abs(l.z) < 10 + m ? l.y : false; }
  set(s, team) { this.s = s; this.team = this.crew.team = team; this.phase = 'road'; this.open = 1; this.g.visible = true; this.hull.on = 1; this.sp = 0; this.glow = .5; this.zapT = 0; const q = this.guns[0]; Object.assign(q, { man: null, foe: null, ty: 0, tp: 0, dead: 0, hp: q.max, team }); this.cm.color.set(SIDE_[team]); this.settle(1); this.pose(0); }
  // sit on the ground: eight wheels, each where the sand is
  settle(k) { const q = road(this.s), p = this.p; p.x = q.x; p.z = q.z; const f = road(this.s + 5, {}), b = road(this.s - 5, {}), yaw = Math.atan2(f.x - b.x, f.z - b.z); this.yaw = wrap(this.yaw + wrap(yaw - this.yaw) * k); const s = Math.sin(this.yaw), c = Math.cos(this.yaw), h = (x, z) => ground(p.x + x * c + z * s, p.z - x * s + z * c); let m = 0, kz = 0, kx = 0; this.wheels.forEach(w => { w.h = h(w.s * 4.1, w.z); m += w.h / 8; }); for (const w of this.wheels) { kz += (w.h - m) * w.z; kx += (w.h - m) * w.s * 4.1; } let a = 0, d = 0; for (const w of this.wheels) { a += w.z * w.z; d += 16.81; } kz /= a; kx /= d; this.gy += (m - this.gy) * k; this.pitch += (kz - this.pitch) * k; this.roll += (kx - this.roll) * k; const H = this.hull; Object.assign(H, { x: p.x, z: p.z, y: this.gy, s, c, k: this.roll, kz: this.pitch }); p.y = this.gy; }
  // v: metres a second along the road. Whoever is standing on it goes with it
  step(dt, units, v = 0) {
    if (!this.phase) return; this.t += dt; const on = []; for (const u of units || []) if (!u.dead) { const h = this.over(u.p, .4); if (h !== false && h < 14) on.push([u, this.local(u.p, new V()), this.yaw]); } const was = this.sp; this.sp = damp(this.sp, v, v > this.sp ? 1.9 : 2.4, dt); if (Math.abs(this.sp) < .03 && !v) this.sp = 0; this.s = clamp(this.s + this.sp * dt, -START, LONG + 4); this.settle(1 - Math.exp(-5 * dt)); this.spin += this.sp * dt / 1.95;
    for (const [u, l, y] of on) { this.world(l.x, l.y, l.z, t1); u.p.x = t1.x; u.p.z = t1.z; u.p.y = t1.y; u.yaw += wrap(this.yaw - y); }
    const q = this.guns[0]; this.world(0, ROOF, 1.6, q.p); this.world(0, ROOF + 2.2, 1.6, q.c); q.m.copy(q.c); this.crew.p.copy(this.p).setY(this.gy + ROOF); if (this.open) Titan.prototype.gun.call(this, q, dt); this.glow = damp(this.glow, this.sp > .5 ? 1 : .5, 1.5, dt); this.pose(dt);
    if (Math.abs(this.sp) > .6) { if ((this.cT = (this.cT || 0) - dt) < 0) { this.cT = .2; const f = Math.sign(this.sp); for (const x of [-4.6, 0, 4.6]) { this.world(x, 3, f * 12, t1); smash(t1.x, t1.y, t1.z, 4, 40); smash(t1.x, t1.y + 4, t1.z, 4, 40); trample(t1.x, t1.y - 2, t1.z, 5); } for (const w of this.wheels) if (Math.random() < (LITE ? .25 : .6)) { this.world(w.s * 4.6, .4, w.z - f * 1.6, t1); G.fx.smoke(t1, 1, 1.3, '#d9b184', 5, 2.4); } } if ((this.eT = (this.eT || 0) - dt) < 0) { this.eT = 1.05; G.snd('roll', this.p, .8, .7); } }
    if (was < .5 && this.sp >= .5) { G.snd('groan', this.p, 1.1, .7); G.snd('clang', this.p, .6, .5); } if ((this.xT = (this.xT || 0) - dt) < 0) { this.xT = this.sp > .5 ? .14 : .5; for (const s of [1, -1]) { this.world(s * 3.1, 10, 4.5, t1); G.fx.smoke(t1, 1, .9, '#4a423c', 1.5, 4); } }
  }
  muzzle(q, o) { q.g.updateWorldMatrix(true, true); return q.b.localToWorld(o.set(q.bar * .5, 0, 7)); }
  shoot(q, aim, by, dmg, splash, miss = 0) { if (q.man) { q.cd = .34; dmg = 120; splash = 5; } else { dmg = 60; splash = 4; q.cd = rand(1.3, 2); } Titan.prototype.shoot.call(this, q, aim, by, dmg, splash, miss); }
  pose(dt) { const g = this.g, n = this.t; g.position.copy(this.p).setY(this.gy); g.rotation.set(-Math.atan(this.pitch), this.yaw, Math.atan(this.roll)); for (const w of this.wheels) { const lie = this.gy + w.s * 4.1 * this.roll + w.z * this.pitch; w.y = damp(w.y ?? 0, clamp((w.h ?? lie) - lie, -.7, .9), 12, dt || 9); w.g.position.y = 1.95 + w.y; w.g.rotation.x = this.spin; } const q = this.guns[0]; q.g.rotation.y = q.ty; q.b.rotation.x = -q.tp; q.b.position.z = .3 - q.kick * .9; const k = this.glow * (.75 + .25 * Math.sin(n * (2 + this.glow * 2))); this.coreM.color.setRGB(5.2 * k, 2.1 * k, .5 * k); this.halo.material.opacity = .1 + k * .24; this.halo.scale.setScalar(1 + k * .12); this.core.rotation.z = Math.sin(n * .7) * .05; this.lamp.color.setRGB(3, 2.6, 1.8); }
}

// ---- the rules ----
// one place per checkpoint for each side, and nobody else's. Attackers come in at the last checkpoint, defenders at the next one; in the canyon they get both rims
const at = (s, n) => { const q = road(s, {}); return { x: q.x, z: q.z, n, cv: 1 }; }, CAMP = [[at(-82, 'The ruins')], [at(STOPS[0] - 14, 'Old town')], [at(STOPS[1] - 14, 'The canyon rim')], [at(STOPS[2] - 14, 'The narrows')]], RIM = at(STOPS[2], '');
const POST = [[at(STOPS[0] + 150, 'The dunes')], [at(STOPS[1] + 88, 'The canyon mouth')], [{ x: mid(RIM.z) + wide(RIM.z) + 78, z: RIM.z, n: 'West rim', cv: 1 }, { x: mid(RIM.z) - wide(RIM.z) - 78, z: RIM.z, n: 'East rim', cv: 1 }], [{ x: -470, z: -452, n: 'Beyond the gate', cv: 1 }]];
export const SETUP = 25, PEN = 34;
export class Convoy {
  constructor(match, scene) { this.M = match; this.h = new Hauler(scene); this.f = { id: '◆', n: 'the hauler', cv: 1, i: 0, x: 0, z: 0, y: 0, own: -1, p: 0, n0: 0, n1: 0, fight: false }; this.res = []; this.LEGS = LEGS; this.STOPS = STOPS; this.LONG = LONG; }
  start() { this.res = []; this.begin(0); }
  // r 0: we attack. r 1: we defend
  begin(r) { Object.assign(this, { r, att: r, got: 0, cap: 0, awake: 0, far: 0, T: 200, hang: 0, idle: 0, wait: SETUP, gate: 1, end: 0, n: 0, m: 0, rate: 0, why: '' }); this.h.set(0, r); this.track(); }
  track() { const f = this.f, h = this.h; f.x = h.p.x; f.z = h.p.z; f.y = h.gy; }
  get stage() { return Math.min(LEGS.length - 1, this.got); } get goal() { return STOPS[this.stage]; } get floor() { return this.got ? STOPS[this.got - 1] : 0; }
  spots(team) { return (team === this.att ? CAMP : POST)[this.stage]; }
  place(team) { const l = this.spots(team); return l[Math.random() * l.length | 0]; }
  get pen() { const q = CAMP[0][0]; return this.pen_ ||= { x: q.x, z: q.z, cv: 1, near: 24 }; }
  // a place to hold, further along: either side of the road, and up on the rims in the canyon
  guard(k) { const s = Math.min(LONG - 4, this.h.s + (this.wait > 0 ? 50 : 60) + (k % 3) * 34 + Math.random() * 22), q = road(s, {}), l = (k % 2 ? 1 : -1) * (16 + Math.random() * 26); let x = q.x + Math.cos(q.yaw) * l, z = q.z - Math.sin(q.yaw) * l, up = 0; if (ground(q.x, q.z) < -14 && k !== 2) { x = mid(q.z) + (k % 2 ? 1 : -1) * (wide(q.z) + 14); z = q.z; up = 1; } return { x, z, s, up, g: this.stage, post: 1, cv: 1, near: 14 }; }
  // while the defenders set up, the attackers are held inside the gate and nobody can be hurt
  hold(u) { if (!(this.wait > 0)) return; u.fresh = Math.max(u.fresh || 0, G.time + .3); if (u.team !== this.att || u.dead) return; const q = CAMP[0][0], x = u.p.x - q.x, z = u.p.z - q.z, d = Math.hypot(x, z), R = PEN - 3; if (d > R) { u.p.x = q.x + x / d * R; u.p.z = q.z + z / d * R; const o = (u.v.x * x + u.v.z * z) / d; if (o > 0) { u.v.x -= o * x / d; u.v.z -= o * z / d; } } }
  step(dt) {
    const h = this.h, M = this.M, f = this.f, on = M.on.cv || {}, A = this.att; if (this.end) { h.step(dt, M.units(), 0); this.track(); if ((this.end -= dt) <= 0) this.next(); return; }
    f.n0 = f.n1 = 0; for (const u of M.units()) { if (u.dead || Math.abs(u.p.x - f.x) > NEAR || Math.hypot(u.p.x - f.x, u.p.z - f.z) > NEAR || Math.abs(u.p.y - h.gy - 4) > 24 || u.under > .5) continue; u.team ? f.n1++ : f.n0++; if (u.team === A && this.awake && u.hit > 2.5 && u.hp < u.max) u.hp = Math.min(u.max, u.hp + u.max * .022 * dt); }
    const n = this.n = A ? f.n1 : f.n0, m = this.m = A ? f.n0 : f.n1; f.fight = n > 0 && m > 0; let v = 0; if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; on.open?.(A); } h.step(dt, M.units(), 0); this.track(); return; }
    if (!this.awake) { if (n && !m) this.cap = Math.min(1, this.cap + dt * (.1 + .03 * Math.min(3, n - 1))); else if (!n) this.cap = Math.max(0, this.cap - dt * .05); f.p = this.cap * (A ? -1 : 1); if (this.cap >= 1) { this.awake = 1; f.own = A; for (const p of M.pilots) if (p.u.team === A && !p.u.dead && p.u.p.distanceTo(h.p) < NEAR + 6) { p.s += 150; p.caps++; } on.take?.(A); } }
    else { const push = n > 0 && !m; if (push) { v = [0, 9.5, 11.5, 13][Math.min(3, n)]; this.idle = 0; } else if (!n && (this.idle += dt) > 9 && h.s > this.floor + .5) v = -2; if (n) this.idle = 0; const st = v > 0 ? 'go' : v < 0 ? 'back' : m && n ? 'fight' : m ? 'block' : 'idle'; if (st !== this.why) { const w = this.why; this.why = st; on.state?.(st, w); } if (push) for (const p of M.pilots) if (p.u.team === A && !p.u.dead && p.u.p.distanceTo(h.p) < NEAR) { p.esc = (p.esc || 0) + dt; if (p.esc > 4) { p.esc = 0; p.s += 25; } } if (h.s < this.floor) h.s = this.floor; }
    h.step(dt, M.units(), v); this.track(); this.rate = v; this.far = Math.max(this.far, h.s); M.score[A] = Math.round(this.far);
    if (this.awake && h.s >= this.goal - .5) { this.got++; if (this.got >= STOPS.length) { this.full = 1; return this.close(1); } this.T += 100; this.hang = 0; for (const p of M.pilots) if (p.u.team === A && !p.u.dead && p.u.p.distanceTo(h.p) < NEAR + 6) { p.s += 150; p.caps++; } on.check?.(this.got, LEGS[this.got - 1], LEGS[this.got]); }
    // the second side only has to beat the first
    const r0 = this.res[0]; if (this.r === 1 && r0 && !r0.full && this.far > r0.far + .5) return this.close(1);
    this.T -= dt; if (this.T <= 0) { this.T = 0; if (n) { if (!this.hang) on.hang?.(); this.hang = 3; } else if ((this.hang -= dt) <= 0) this.close(0); } else if (this.T < 30 && this.T + dt >= 30) on.low?.(); }
  close(won) { this.res[this.r] = { far: this.far, full: this.got >= STOPS.length, T: this.T }; this.end = this.r ? .05 : 6.5; this.M.on.cv?.round?.(this.r, won, this.res[this.r]); }
  next() { const M = this.M; if (this.r === 0) { this.begin(1); for (const p of M.pilots) { p.goal = null; p.foe = null; M.spawn(p, 1); } M.on.cv?.swap?.(); return; } const [a, b] = this.res, w = a.full && b.full ? a.T === b.T ? -1 : a.T > b.T ? 0 : 1 : Math.abs(a.far - b.far) < .6 ? -1 : a.far > b.far ? 0 : 1; M.live = 2; M.on.over?.(w); }
}
