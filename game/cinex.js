// Glory shots and staged battles, shared by both maps. Each map hands in where to film them.
// Nothing here is left to the bots: every mech is told where to stand, when to move and when to shoot.
import { path, sm, mix } from './cine.js';
const PI = Math.PI, hyp = Math.hypot;
// a place to film: across (a) and along (b) from its origin, facing along its yaw
const frame = (o, lim = 1e9) => { const s = Math.sin(o.yaw), c = Math.cos(o.yaw); return (a, b) => { a = Math.max(-lim, Math.min(lim, a)); return [o.x + a * c + b * s, o.z - a * s + b * c]; }; };
const cams = o => frame(o, o.lim);
// walk or run to a spot, easing in as it gets there. Gives back how far is left
const go = (u, c, x, z, run = 1, k = 1) => { const dx = x - u.p.x, dz = z - u.p.z, d = hyp(dx, dz); if (d < .8) return d; const s = Math.min(1, d / 5) * k; c.wx = dx / d * s; c.wz = dz / d * s; c.run = run && d > 7 ? 1 : 0; return d; };
const aimF = (c, F, a, b, y) => { const [x, z] = F(a, b); c.aim.set(x, y, z); };
const alive = l => l.filter(u => u && !u.dead);
const finish = (X, e, r = 6) => { if (e && !e.dead) { X.boom(e.p.clone().setY(e.p.y + 2), r, 8); if (!e.dead) e.hurt(1e5, { kind: 'blast' }); X.shake(.5); } };
// a target for the ability to land on: stands there, faces the hero, can be hurt
const mark = (X, F, a, b, yaw, cls = 'heavy', frail = .05, team = 1) => { const [x, z] = F(a, b); return X.cast(team, cls, x, z, yaw, { frail, act: (u, c) => { const h = X.cast_[0]?.u; if (h && h !== u) h.mid(c.aim); } }); };
// a camera that keeps up with something without jerking
const follow = (S, k, x, y, z, lx, ly, lz, f) => { const q = S[k] ||= { p: [x, y, z, lx, ly, lz] }, t = q.p; for (const [i, v] of [x, y, z, lx, ly, lz].entries()) t[i] = mix(t[i], v, .12); return [...t, f]; };

export const ROLE = { wolf: ['Wolf', 'Assault', 'assault'], ape: ['Gorilla', 'Heavy', 'heavy'], how: ['Howitzer', 'Heavy', 'heavy'], scorp: ['Scorpion', 'Scout', 'scout'], heli: ['Gunship', 'Scout', 'scout'], rail: ['Railgun', 'Support', 'support'], falcon: ['Falcon', 'Assault', 'assault'], truck: ['Truck', 'Support', 'support'] };
const IN = 6.2; // seconds of turning round the frame before it shows what it does

// what each one does once it has changed shape. t counts from the moment it starts to fold
const ABILITY = {
  wolf: { T: 6.2, make(S, X, F) { S.e = mark(X, F, 0, 50, S.yaw + PI); }, tick(t, d, S, X) { if (S.hit && t > S.hit + .45) finish(X, S.e); },
    act(u, c, t, S) { const e = S.e; if (!e) return; e.mid(c.aim); if (t < 1.3) return; const d = go(u, c, e.p.x, e.p.z, 1); c.run = 1; if (d < 17 && !S.hit) { S.hit = t; c.jumpHit = 1; } if (S.hit && t > S.hit + .25) c.melee = 1; },
    rate: (t, S) => S.hit && t > S.hit && t < S.hit + 1 ? .3 : 1,
    cam(t, S, F) { const u = S.u.p, e = S.e.p; if (!S.hit || t < S.hit + .05) { const [x, z] = F(0, 0), dx = u.x - x, dz = u.z - z; return follow(S, 'w', u.x + 7.5 * Math.cos(S.yaw) + 3 * Math.sin(S.yaw), u.y + 1.5, u.z - 7.5 * Math.sin(S.yaw) + 3 * Math.cos(S.yaw), u.x + 10 * Math.sin(S.yaw), u.y + 2.6, u.z + 10 * Math.cos(S.yaw), 50); } S.hp ||= [e.x - 9 * Math.cos(S.yaw) - 6 * Math.sin(S.yaw), e.y + 2.2, e.z + 9 * Math.sin(S.yaw) - 6 * Math.cos(S.yaw)]; const k = sm(S.hit, S.hit + 3, t); return [S.hp[0], S.hp[1] + k * 2, S.hp[2], mix(u.x, e.x, .5), mix(u.y, e.y, .5) + 3, mix(u.z, e.z, .5), mix(44, 50, k)]; } },
  ape: { T: 7.4, make(S, X, F) { S.e = mark(X, F, 0, 44, S.yaw + PI); }, tick(t, d, S, X) { if (S.hit && t > S.hit + .55) finish(X, S.e, 8); },
    act(u, c, t, S) { const e = S.e; e.mid(c.aim); if (t > 1.3 && t < 1.5) { u.od = 100; c.over = 1; } if (t < 3.3) return; const d = go(u, c, e.p.x, e.p.z, 1); c.run = 1; if (d < 14 && !S.hit) { S.hit = t; c.jumpHit = 1; } if (S.hit && t > S.hit + .35) c.melee = 1; },
    rate: (t, S) => S.hit && t > S.hit + .2 && t < S.hit + 1.2 ? .32 : 1,
    cam(t, S, F) { const u = S.u.p; if (t < 3.3) { const [x, z] = F(2.6, 8.5); return [x, u.y + 1.1, z, u.x, u.y + mix(3.6, 4.4, sm(1, 3, t)), u.z, 48]; } const [x, z] = F(-11, 26); return follow(S, 'a', x, u.y + 2.4, z, u.x, u.y + 3, u.z, 46); } },
  how: { T: 7.6, make(S, X, F) { S.l = [[-9, 150], [7, 158], [0, 140]].map(([a, b]) => mark(X, F, a, b, S.yaw + PI, 'assault', .3)); },
    act(u, c, t, S) { const e = alive(S.l)[0]; if (e) e.mid(c.aim); else { const [x, z] = S.F(0, 150); c.aim.set(x, u.p.y, z); } if (t > 1.4) c.ads = 1; S.sn ??= 0; if (u.how && S.sn < 3 && t > 2.4 + S.sn * 1.3) { c.boom = c.fire = 1; if (u.how.rl > 0) S.sn++; } },
    rate: t => t > 2.35 && t < 2.8 ? .4 : 1, tick(t, d, S, X) { S.k ??= 0; if (S.k < 3 && t > 4.1 + S.k * 1.1) finish(X, S.l[S.k++], 10); },
    cam(t, S, F) { const u = S.u.p; if (t < 3.6) { const s = sm(.4, 3.4, t), [x, z] = F(mix(-3.4, 3, s), mix(-6, -9, s)), [lx, lz] = F(0, 40); return [x, u.y + mix(1.6, 3.1, s), z, lx, u.y + 7, lz, 46]; } const y = S.l[2].p.y, [x, z] = F(30, 108), [lx, lz] = F(0, 150); return [x, y + 7, z, lx, y + 3, lz, mix(48, 42, sm(3.6, 7.6, t))]; } },
  scorp: { T: 7.4, make(S, X, F) { S.e = mark(X, F, 0, 44, S.yaw + PI); },
    act(u, c, t, S) { const e = S.e; u.en = 100; e.mid(c.aim); if (t > 1.5 && t < 1.62) c.guard = 1; if (t > 2 && u.dug) { const d = go(u, c, e.p.x, e.p.z, 1); if (d < 5 || t > 5.4) c.bite = c.fire = 1; } if (t > 2.4 && !u.dug && !S.hit) S.hit = t; if (S.hit && !e.dead) c.fire = t * 3 % 1 < .5 ? 1 : 0; },
    rate: (t, S) => S.hit && t < S.hit + .9 ? .3 : 1, tick(t, d, S, X) { if (S.hit && !S.sh) { S.sh = 1; X.shake(.9); } if (S.hit && t > S.hit + .4) finish(X, S.e); },
    cam(t, S, F) { const e = S.e.p, [x, z] = F(-6, mix(17, 23, sm(1, 6, t))), [lx, lz] = F(1, 42); return [x, e.y + mix(4.2, 3.2, sm(2, 4.5, t)), z, lx, e.y + 3, lz, mix(46, 52, sm(4, 7, t))]; } },
  heli: { T: 7.2, make(S, X, F) { S.l = [[-12, 72], [9, 84], [-2, 98]].map(([a, b]) => mark(X, F, a, b, S.yaw + PI, 'assault', .3)); },
    act(u, c, t, S) { const g = S.y0; if (t > .9) { c.jump = u.p.y < g + 15 ? 1 : 0; c.guard = u.p.y > g + 19 ? 1 : 0; } const e = alive(S.l).sort((p, q) => p.p.distanceTo(u.p) - q.p.distanceTo(u.p))[0]; if (e) e.mid(c.aim); if (t > 2.4) { c.wx = Math.sin(S.yaw) * .62; c.wz = Math.cos(S.yaw) * .62; c.run = 1; } if (t > 2.8 && e) c.fire = 1; }, tick(t, d, S, X) { S.k ??= 0; if (S.k < 3 && t > 3.5 + S.k * .8) finish(X, S.l[S.k++], 7); },
    cam(t, S) { const u = S.u.p, s = Math.sin(S.yaw), c = Math.cos(S.yaw); if (t < 2.6) return follow(S, 'h', u.x + 9 * c + 4 * s, S.y0 + 2.2, u.z - 9 * s + 4 * c, u.x, u.y + 3, u.z, 50); return follow(S, 'h2', u.x - 15 * s + 4 * c, u.y + 6, u.z - 15 * c - 4 * s, u.x + 22 * s, u.y - 6, u.z + 22 * c, 54); } },
  // up off its feet, a climb with the wings beating, a jet pass, then folded wings and straight down onto a mark
  falcon: { T: 9.4, make(S, X, F) { S.e = mark(X, F, 0, 150, S.yaw + PI, 'heavy', .2); },
    act(u, c, t, S) { const e = S.e, g = S.y0, [x, z] = S.F(0, 150); if (e && !e.dead) e.mid(c.aim); c.lock = e && !e.dead ? e : null; if (t < 1.4) return; if (t < 4.2) { c.jump = u.p.y < g + 22 ? 1 : 0; const k = sm(1.6, 3, t) * .55; c.wx = Math.sin(S.yaw) * k; c.wz = Math.cos(S.yaw) * k; return; } if (t < 5.4) { c.run = 1; c.wx = Math.sin(S.yaw); c.wz = Math.cos(S.yaw); c.jump = u.p.y < g + 20 ? 1 : 0; return; } if (!S.dv && t > 6.1) { S.dv = t; c.melee = 1; } },
    rate: (t, S) => S.dv && t > S.dv + .3 && t < S.dv + 1.3 ? .35 : 1, tick(t, d, S, X) { if (S.dv && !S.hit && (S.e.dead || S.e.hp < S.e.max * .99)) S.hit = t; if (S.hit && t > S.hit + .3) finish(X, S.e, 7); },
    cam(t, S, F) { const u = S.u.p, s = Math.sin(S.yaw), c = Math.cos(S.yaw); if (t < 4.2) return follow(S, 'f', u.x + 13 * c - 6 * s, Math.max(S.y0 + 2, u.y - 1), u.z - 13 * s - 6 * c, u.x, u.y + 3.5, u.z, 50); if (!S.dv) return follow(S, 'f2', u.x - 4 * c - 26 * s, u.y + 5, u.z + 4 * s - 26 * c, u.x, u.y + 3, u.z, 52); const e = S.e.p, [x, z] = F(-16, 118); return follow(S, 'f3', x, e.y + 5, z, mix(u.x, e.x, .6), mix(u.y, e.y, .7) + 2, mix(u.z, e.z, .6), 50); } },
  rail: { T: 7.6, make(S, X, F) { S.e = mark(X, F, 0, 170, S.yaw + PI, 'heavy', .2); S.e2 = mark(X, F, 12, 176, S.yaw + PI, 'assault', .2); },
    act(u, c, t, S) { (S.e.dead && !S.e2.dead ? S.e2 : S.e).mid(c.aim); c.ads = 0; c.fire = t > 2.6 && t < 4.3 ? 1 : 0; },
    rate: t => t > 4.25 && t < 4.9 ? .35 : 1, tick(t, d, S, X) { if (t > 4.35) finish(X, S.e, 7); if (t > 5.3) finish(X, S.e2, 6); },
    cam(t, S, F) { const u = S.u.p; if (t < 4.45) { const s = sm(.4, 4.4, t), [x, z] = F(mix(-5, -2.6, s), mix(-10, -6, s)), [lx, lz] = F(0, 80); return [x, u.y + mix(3.6, 5.6, s), z, lx, u.y + 5, lz, mix(46, 36, s)]; } const e = S.e.p, [x, z] = F(22, 150); return [x, e.y + 4, z, e.x, e.y + 3, e.z, 40]; } },
  truck: { T: 7.4, make(S, X, F) { S.e = mark(X, F, -5, 74, S.yaw, 'assault', .25, 0); S.e.hp = S.e.max * .25; },
    act(u, c, t, S, X, dt) { const e = S.e, [x, z] = S.F(3, 70); c.aim.set(x, u.p.y + 3, z + 40); if (t < 1.5) return; const d = go(u, c, x, z, 1); const sp = Math.hypot(u.v.x, u.v.z); c.cy = 1; c.run = d > 34 ? 1 : 0; if (S.near && d < 16) { c.wx = c.wz = 0; c.cy = 0; } if (d < 34 && sp > 5) { const k = Math.exp(-(d < 18 ? 8 : 4.5) * (dt || 1 / 30)); u.v.x *= k; u.v.z *= k; c.cy = 0; if (d < 18) c.wx = c.wz = 0; if (X && (S.sk = (S.sk || 0) + 1) % 2 === 0) X.dust(u.p.clone().setY(u.p.y + .4), 1, 2.4); } if (d < 6) { c.wx = c.wz = 0; c.cy = 0; } if (d < 16 && sp < 16) S.near ??= t; },
    tick(t, dt, S, X) { if (!S.near) return; const e = S.e; S.q = (S.q || 0) + dt; if (S.q > .12 && e.hp < e.max) { S.q = 0; e.hp = Math.min(e.max, e.hp + e.max * .06); const p = e.mid(S.v ||= e.p.clone()); X.fx?.spark(p, 8, '#4fe39c', 9); if (!S.rg) { S.rg = 1; X.fx?.ring(e.p, 12, '#4fe39c', .9); X.snd('repair', e.p); } } },
    cam(t, S, F) { const u = S.u.p; if (t < 3.4) { const [x, z] = F(5, 46); return [x, u.y + 1.3, z, u.x, u.y + 2.2, u.z, 44]; } const [x, z] = F(9, 54), [lx, lz] = F(-1, 72); return [x, u.y + 3.6, z, lx, u.y + 2.6, lz, 50]; } },
};

// one frame, alone: the camera goes all the way round it with its name up, then it shows what it can do
const meet = (k, o) => { const A = ABILITY[k], F = frame(o), C = cams(o), [n, role, cls] = ROLE[k];
  return { id: 'm_' + k, n: 'Meet the ' + n.toLowerCase(), d: `A full turn round the ${n.toLowerCase()}, then what it does`, T: IN + A.T, sky: o.sky?.[k] || o.sky0 || 'dusk', card: [n, role + ' class', .9, IN - .5], clear: o.clear,
    make(X) { const S = this; S.F = F; S.yaw = o.yaw; S.hit = 0; S.u = X.cast(0, cls, o.x, o.z, o.yaw, { pick: k, act: (u, c, a, dt) => { const [x, z] = F(0, 60); c.aim.set(x, u.p.y + 4.5, z); if (a < IN) return; if (!S.f1) { S.f1 = 1; c.fold = 1; } A.act(u, c, a - IN, S, X, dt); } }); S.y0 = S.u.p.y; A.make(S, X, F); },
    rate(a) { return a < IN ? 1 : a < IN + 1.2 ? .5 : A.rate ? A.rate(a - IN, this) : 1; },
    tick(a, d, X) { if (a > IN) A.tick?.(a - IN, d, this, X); },
    cam(a) { const u = this.u.p; if (a < IN) { const k = sm(0, IN, a), ang = o.yaw + .55 + k * 2 * PI, r = mix(18, 14.5, k); this.cy = this.cy === undefined ? u.y : mix(this.cy, u.y, .1); return [u.x + Math.sin(ang) * r, this.cy + mix(2.2, 5.6, k), u.z + Math.cos(ang) * r, u.x, this.cy + mix(5.2, 4.4, k), u.z, mix(46, 50, k)]; }
      if (a < IN + 1.25) { const ang = o.yaw + .55, r = 13.5; return [u.x + Math.sin(ang) * r, u.y + 4.6, u.z + Math.cos(ang) * r, u.x, u.y + 3.4, u.z, 50]; } return A.cam(a - IN, this, C); } }; };

// all seven in a row, then all seven change at once
const lineup = o => { const F = frame(o), C = cams(o), K = ['how', 'wolf', 'scorp', 'rail', 'heli', 'ape', 'truck'];
  return { id: 'lineup', n: 'The line-up', d: 'All seven frames side by side, then all of them change', T: 11, sky: o.sky0 || 'dusk', clear: o.clear,
    make(X) { this.l = K.map((k, i) => { const g = o.gap || 6.2, [x, z] = F((i - 3) * g, (i % 2) * 1.5), yw = o.yaw; return X.cast(0, ROLE[k][2], x, z, yw, { pick: k, act: (u, c, a) => { const [ax, az] = F((i - 3) * (o.gap || 6.2), 80); c.aim.set(ax, u.p.y + 4, az); if (a > 5.6 + Math.abs(i - 3) * .14 && !u.f1) { u.f1 = 1; c.fold = 1; } if (k === 'heli' && a > 8.2) c.jump = u.p.y < (this.y0 ?? 0) + 7 ? 1 : 0; } }); }); this.y0 = this.l[3]?.p.y ?? 0; },
    rate: a => a > 5.5 && a < 7.4 ? .45 : 1,
    cam(a) { const y = this.y0; if (a < 5.5) { const k = sm(0, 5.5, a), [x, z] = C(mix(-26, 22, k), 17), [lx, lz] = C(mix(-17, 15, k), 0); return [x, y + 2.4, z, lx, y + 5, lz, 46]; } if (a < 8) { const [x, z] = C(4, 21), [lx, lz] = C(0, 0); return [x, y + 2.8, z, lx, y + 3.4, lz, 56]; } const k = sm(8, 11, a), [x, z] = C(mix(6, 2, k), mix(18, 38, k)), [lx, lz] = C(0, 0); return [x, y + mix(4, 17, k), z, lx, y + 2.4, lz, 54]; } }; };

// all seven, moving out together, each in its own shape
const rollout = o => { const F = frame(o), C = cams(o), V0 = 15, P = { wolf: [-6, 6], ape: [7, 2], truck: [0, 0], scorp: [-11, -5], how: [12, -8], rail: [-4, -10], heli: [3, -4] };
  return { id: 'rollout', n: 'Rolling out', d: 'All seven together, at speed, the gunship overhead', T: 7.4, sky: o.sky0 || 'dusk', clear: o.clear,
    make(X) { this.y0 = null; this.l = Object.entries(P).map(([k, [a, b]]) => { const [x, z] = F(a, b), form = !['how', 'rail'].includes(k); return X.cast(0, ROLE[k][2], x, z, o.yaw, { pick: k, form, y: k === 'heli' ? undefined : undefined, act: (u, c, t) => { this.y0 ??= u.p.y; const [ax, az] = F(a, b + t * V0 + 4), d = go(u, c, ax, az, 1); c.run = 1; const lag = hyp(ax - u.p.x, az - u.p.z); c.wx = c.wx * Math.min(1, .55 + lag * .12) + Math.sin(o.yaw) * .4; c.wz = c.wz * Math.min(1, .55 + lag * .12) + Math.cos(o.yaw) * .4; if (k === 'truck') c.cy = Math.min(1, .6 + lag * .1); if (k === 'heli') { c.jump = u.p.y < this.y0 + 12 ? 1 : 0; c.guard = u.p.y > this.y0 + 16 ? 1 : 0; } const [lx, lz] = F(a, b + t * V0 + 60); c.aim.set(lx, u.p.y + 3, lz); } }); }); },
    tick(a, d, X) { this.q = (this.q || 0) + d; if (this.q > .08) { this.q = 0; for (const u of this.l) if (u && u.p.y < (this.y0 ?? 0) + 3) X.dust(u.p.clone().setY(u.p.y + .5), 1, 1.6); } },
    cam(a) { const y = this.y0 ?? 0, b = a * V0; if (a < 4) { const [x, z] = C(mix(5, 2, sm(0, 4, a)), b + 40 - a * 2.5), [lx, lz] = C(0, b); return [x, y + 1.8, z, lx, y + 3.6, lz, 38]; } const k = sm(4, 7.4, a), [x, z] = C(mix(-24, -32, k), b + mix(10, -4, k)), [lx, lz] = C(0, b); return [x, y + mix(3, 10, k), z, lx, y + 3, lz, 50]; } }; };

// two lines that hold, take cover, and move up in pairs under their own guns
const LINE = ['assault', 'heavy', 'assault', 'support', 'scout', 'assault'];
const trench = o => { const F = frame(o), C = cams(o), W = o.w, D = o.D, n = LINE.length, ax = i => -W + i * (2 * W / (n - 1)), VIC = [1, 4];
  // where each of ours should be: pairs go forward in turns, the others cover them
  const bound = (i, a) => { const g = i % 2, legs = [[4, 5.5, 0, 18], [5.5, 7, 1, 18], [7, 8.5, 0, 34], [8.5, 10, 1, 34]]; let b = 0, moving = 0; for (const [t0, t1, gg, to] of legs) if (gg === g) { if (a > t1) b = to; else if (a > t0) { b = to; moving = 1; } } return [b, moving]; };
  const shoot = (u, c, a, i, e) => { if (!e) return; e.mid(c.aim); c.aim.x += Math.sin(a * 3 + i) * 2.4; c.aim.y += Math.sin(a * 2.3 + i * 2) * 1.5; const on = (a * .75 + i * .29) % 1 < .55; if (on) c.fire = 1; else c.guard = 1; };
  return { id: 'line', n: 'Holding the line', d: 'Two lines dug in, then the push: one pair runs while the other covers', T: 12.5, sky: o.sky0 || 'ash', clear: o.clear,
    make(X) { this.us = LINE.map((k, i) => { const [x, z] = F(ax(i), (i * 7 % 3) - 1); return X.cast(0, k, x, z, o.yaw, { act: (u, c, a) => { const [b, mv] = bound(i, a), [tx, tz] = F(ax(i), b + (i * 7 % 3) - 1), d = go(u, c, tx, tz, 1); const l = alive(this.them), e = l[Math.min(l.length - 1, Math.round(i * (l.length - 1) / (n - 1)))]; if (mv && d > 2) { c.run = 1; if (e) e.mid(c.aim); } else shoot(u, c, a, i, e); } }); });
      this.them = LINE.map((k, i) => { const [x, z] = F(ax(i) + W * .12, D + (i * 5 % 3)); return X.cast(1, VIC.includes(i) ? 'assault' : k, x, z, o.yaw + PI, { frail: VIC.includes(i) ? .3 : 0, act: (u, c, a) => { const [tx, tz] = F(ax(i) + W * .12, D + (i * 5 % 3)); go(u, c, tx, tz, 0); shoot(u, c, a + .4, i + 3, alive(this.us)[(i + 1) % n]); } }); });
      this.guns = [-1, 1].map((s, j) => { const [x, z] = F(s * W * .45, -30); return X.cast(0, 'heavy', x, z, o.yaw, { pick: 'how', form: 1, act: (u, c, a) => { const [tx, tz] = F(s * W * .5, D + 4); c.aim.set(tx, u.p.y + 2, tz); c.ads = 1; this.gn ??= [0, 0]; if (u.how && a > 1.4 + j * 1.1 + this.gn[j] * 2.4) { c.boom = c.fire = 1; if (u.how.rl > 0) this.gn[j]++; } } }); });
      this.y0 = this.us[0]?.p.y ?? 0; this.ti = 0; },
    // shells that miss, and two that do not
    tick(a, d, X) { const T_ = [[1.9, -.4, .55], [3, .5, .7], [4.4, .1, .4], [5.2, -.7, .8], [6.3, 'v0'], [7.1, .6, .5], [8.1, 'v1'], [9.4, -.3, .62], [10.6, .3, .85]]; while (this.ti < T_.length && a > T_[this.ti][0]) { const q = T_[this.ti++]; let p; if (typeof q[1] === 'string') { const v = this.them[VIC[+q[1][1]]]; if (!v || v.dead) continue; p = v.p.clone(); } else { const [x, z] = F(q[1] * W, D * q[2]); p = this.us[0].p.clone().set(x, 0, z); p.y = this.y0; } X.boom(p.setY(p.y + 1.5), 9, 10); X.shake(.35); } },
    rate: a => a > 6.25 && a < 6.9 ? .4 : 1,
    cam(a) { const y = this.y0; if (a < 4) { const k = sm(0, 4, a), [x, z] = C(mix(-W - 6, W * .3, k), -22), [lx, lz] = C(mix(-W * .4, W * .6, k), 70); return [x, y + 6.5, z, lx, y + 3, lz, 52]; } if (a < 8.4) { const k = sm(4, 8.4, a), [x, z] = C(-W - 34, mix(14, 28, k)), [lx, lz] = C(0, mix(14, 30, k)); return [x, y + 2.6, z, lx, y + 3.4, lz, 40]; } const k = sm(8.4, 12.5, a), [x, z] = C(mix(-W * .5, 0, k), mix(-34, -46, k)), [lx, lz] = C(0, D * .6); return [x, y + mix(20, 34, k), z, lx, y, lz, 54]; } }; };

// their line holds while ours is pinned off camera; the wolves come round the side, the gunship from above
const flank = o => { const F = frame(o), C = cams(o), W = o.w, way = [[W + 70, -60], [W + 52, -14], [W + 26, 2]];
  return { id: 'flank', n: 'Round the side', d: 'Wolves and a gunship roll up a line from the end', T: 9.6, sky: o.sky0 || 'dusk', clear: o.clear,
    make(X) { this.hit = 0; this.them = [-W, -W / 2, 0, W / 2, W].map((a, i) => { const [x, z] = F(a, (i % 2) * 2); return X.cast(1, i >= 3 ? 'assault' : LINE[i], x, z, o.yaw, { frail: i >= 2 ? .3 : 0, act: (u, c, t) => { const [ax, az] = F(a + Math.sin(t * 2 + i) * 18, 90); c.aim.set(ax, u.p.y + 2, az); if ((t * .8 + i * .3) % 1 < .55) c.fire = 1; else c.guard = 1; if (t > 4.6 && i >= 2) { const w = alive(this.w)[0]; if (w) { w.mid(c.aim); c.guard = 0; } } } }); });
      this.w = [0, 1, 2].map(j => { const [x, z] = F(W + 74 + j * 5, -70 - j * 7); return X.cast(0, 'assault', x, z, o.yaw - PI / 2, { form: 1, act: (u, c, t) => { if (t < .5 + j * .3) return; u.wp ??= 0; u.tg ??= this.them[4 - j]; const tg = u.tg.dead ? alive(this.them).sort((p, q) => p.p.distanceTo(u.p) - q.p.distanceTo(u.p))[0] : u.tg; c.run = 1; if (u.wp < way.length) { const [x2, z2] = F(way[u.wp][0] - j * 5, way[u.wp][1] - j * 6); if (go(u, c, x2, z2, 1) < 7) u.wp++; c.run = 1; if (tg) tg.mid(c.aim); } else if (tg) { tg.mid(c.aim); const d = go(u, c, tg.p.x, tg.p.z, 1); c.run = 1; if (d < 16 && !u.f1) { u.f1 = t; c.jumpHit = 1; this.hit ||= t; } if (u.f1) c.melee = 1; } } }); });
      const [hx, hz] = F(W + 40, -80); this.h = X.cast(0, 'scout', hx, hz, o.yaw, { pick: 'heli', form: 1, act: (u, c, t) => { this.hy ??= u.p.y; c.jump = u.p.y < this.hy + 14 ? 1 : 0; c.guard = u.p.y > this.hy + 18 ? 1 : 0; if (t > 3) { const [x2, z2] = F(-W - 40, 24); go(u, c, x2, z2, 1, .7); const e = alive(this.them).sort((p, q) => p.p.distanceTo(u.p) - q.p.distanceTo(u.p))[0]; if (e) { e.mid(c.aim); c.fire = 1; } } } }); this.y0 = this.them[2]?.p.y ?? 0; },
    // a wolf that gets its teeth in finishes the job
    tick(a, d, X) { for (const w of this.w) if (w.f1 && a > w.f1 + .4) { const e = w.tg?.dead ? null : w.tg; if (e && e.p.distanceTo(w.p) < 12) finish(X, e, 7); } if (a > 7.4) for (const e of alive(this.them).slice(2)) if (this.w.some(w => w.p.distanceTo(e.p) < 14)) finish(X, e, 7); },
    rate(a) { return this.hit && a > this.hit && a < this.hit + .9 ? .32 : 1; },
    cam(a) { const y = this.y0; if (a < 4.3) { const w = this.w[0].p, s = Math.sin(o.yaw), c = Math.cos(o.yaw), oa = 11, ob = -13; return follow(this, 'f', w.x + oa * c + ob * s, w.y + 5, w.z - oa * s + ob * c, w.x - 6 * s, w.y + 2, w.z - 6 * c, 48); } const [x, z] = C(W + 20, 18), [lx, lz] = C(W * .1, -2); return [x, y + 3.4, z, lx, y + 3, lz, 48]; } }; };

// what the brawls do now: keep a range, keep apart, shoot in bursts and duck in between
const RANGE = { assault: 24, heavy: 36, support: 46, scout: 30 };
export const skirm = (X, i) => (u, c, a) => { const e = X.foes(u.team).sort((p, q) => p.p.distanceTo(u.p) - q.p.distanceTo(u.p))[0]; if (!e) { c.wx = c.wz = 0; return; } const d = e.p.distanceTo(u.p) || 1, R = RANGE[u.cls] || 30, nx = (e.p.x - u.p.x) / d, nz = (e.p.z - u.p.z) / d, k = Math.max(-1, Math.min(1, (d - R) / 10)), side = Math.sin(a * .8 + i * 1.7) * .65;
  let sx = 0, sz = 0; for (const q of X.cast_) { const f = q.u; if (f === u || f.team !== u.team || f.dead) continue; const dx = u.p.x - f.p.x, dz = u.p.z - f.p.z, r = hyp(dx, dz); if (r < 11 && r > .01) { sx += dx / r * (11 - r) / 11; sz += dz / r * (11 - r) / 11; } }
  c.wx = nx * k - nz * side + sx * 1.3; c.wz = nz * k + nx * side + sz * 1.3; c.run = d > R + 26 ? 1 : 0; e.mid(c.aim); c.aim.x += Math.sin(a * 3 + i) * 1.6; const on = a > 1 && (a * .8 + i * .37) % 1 < .58; if (on) c.fire = 1; else if (d < R + 10) c.guard = 1; if (d < 9) c.melee = 1; };

// everything above, placed for one map
export const glory = o => [lineup(o.lineup), ...Object.keys(ABILITY).map(k => meet(k, o.meet)), rollout(o.rollout), trench(o.line), ...(o.flank ? [flank(o.flank)] : [])];
