// The falcon: an Assault frame that folds into a bird of prey, and at speed locks its feathers into swept jet wings.
// Same rule as every other form: nothing appears or vanishes. The wings are worn folded down the back as a cape of blade-feathers,
// the tail hangs as a rear skirt, the hood sits on the helmet as a crest and the talons lie against the boots. Folding only moves them.
import * as T from 'three';
import { loft, box, cyl, lathe, ball } from './parts.js';
import { kit } from './forms.js';
const V = T.Vector3, clamp = T.MathUtils.clamp, sm = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k, D2R = Math.PI / 180;
const a1 = new V(), a2 = new V(), Mx = new T.Matrix4(), Qa = new T.Quaternion();
const YEL = '#d9a62c', TALON = '#1c1a18';
// a loft that runs forward (+z) instead of up: [forward, width, height, corner, down, sideways]
const hl = (r, c, p) => loft(r, c, { p, r: [90, 0, 0] });
// a quaternion whose y axis runs up a feather (tip to root) and whose z axis is the feather's face
const face = (y, z) => { const Y = a1.copy(y).normalize(), X = new V().crossVectors(Y, z).normalize(), Z = new V().crossVectors(X, Y); return new T.Quaternion().setFromRotationMatrix(Mx.makeBasis(X, Y, Z)); };
// one blade-feather, hanging from its quill along -y, flat in x, a little thick in z. Barred underneath, tipped in the accent colour
const feather = (L, W, bars = 3) => [
  loft([[0, .18, .16, .05], [-.12 * L, W * .55, .09, .03, .0, -W * .05], [-.42 * L, W, .075, .03, 0, W * .05], [-.72 * L, W * .82, .065, .025, 0, W * .12]], 'A'),
  loft([[-.72 * L, W * .82, .06, .02, 0, W * .12], [-.9 * L, W * .46, .045, .015, 0, W * .14], [-L, .05, .03, .01, 0, W * .1]], 'C'),
  box(.05, L * .88, .12, 'G', [0, -.46 * L, .01], 0, .02),
  ...Array.from({ length: bars }, (_, i) => box(W * .9, .07, .085, 'B', [W * .06, -(.28 + i * .5 / bars) * L, 0], 0, .015))];
const SH = {
  pri: [4.6, 4.4, 4.1, 3.75, 3.35, 2.95].map(L => () => feather(L, .64, 5)), len: [4.6, 4.4, 4.1, 3.75, 3.35, 2.95],
  sec: () => feather(3.0, .86, 4), cov: () => feather(2.3, .96, 3), tl: () => feather(3.0, .6, 4),
  // the head, after a hawk: a flat crown, a heavy brow jutting over each eye, yellow skin from the eye to the bill, a dark cheek stripe, pale throat
  hood: () => [hl([[-.6, .6, .62, .2, -.02], [-.32, .86, .8, .3, -.02], [-.02, .9, .78, .3, 0], [.2, .74, .6, .22, .07], [.38, .48, .4, .14, .12]], 'A'),
    hl([[-.55, .5, .1, .04, -.33], [-.05, .7, .1, .04, -.39], [.24, .5, .08, .03, -.3]], 'F'),
    hl([[-1.0, .84, .84, .28, .1], [-.5, .7, .66, .22, .02]], 'F'), hl([[-.45, .58, .22, .07, .3], [.22, .44, .16, .05, .28]], 'C'),
    ...[1, -1].flatMap(s => [hl([[-.14, .16, .12, .04, -.2, s * .37], [.14, .24, .15, .05, -.21, s * .42], [.38, .1, .07, .02, -.12, s * .3]], 'B'),
      cyl(.15, .15, .05, '#1a1c20', [s * .43, .06, .12], [0, 0, 90], 16), cyl(.105, .105, .06, '#b5701a', [s * .45, .06, .12], [0, 0, 90], 16), cyl(.06, .06, .02, 'O', [s * .475, .06, .12], [0, 0, 90], 12), ball(.055, '#07080a', [s * .478, .06, .125]),
      hl([[.12, .1, .14, .04, .04, s * .4], [.38, .08, .14, .03, .1, s * .26]], YEL), hl([[-.02, .1, .34, .03, .24, s * .43], [.2, .07, .26, .02, .3, s * .38]], '#24272d')])],
  // the bill: yellow cere, a slate hook that darkens to the tip, a short lower jaw and the yellow gape. At speed it tucks under the nose cone
  beak: () => [hl([[-.06, .42, .34, .1, -.02], [.12, .38, .3, .09, 0]], YEL), hl([[.1, .35, .3, .08, 0], [.32, .3, .27, .07, .03], [.5, .21, .24, .05, .09]], '#5a6473'),
    hl([[.5, .21, .24, .05, .09], [.64, .11, .2, .03, .2], [.7, .05, .12, .015, .34], [.68, .02, .05, .01, .42]], '#1b1e24'), hl([[.1, .28, .1, .03, .17], [.38, .18, .08, .02, .18], [.48, .07, .05, .01, .15]], '#454d5a'),
    hl([[0, .4, .04, .01, .13], [.26, .3, .03, .01, .15]], YEL)],
  // talons: three forward toes and one back, yellow scales, black hooks
  tal: () => [...[-.22, 0, .22].flatMap((x, i) => [loft([[0, .16, .18, .05], [-.42, .13, .15, .04, .06]], YEL, { p: [x, 0, .1], r: [-64 + Math.abs(x) * 60, 0, x * 40] }), loft([[0, .1, .12, .03], [-.3, .03, .04, .01, .1]], TALON, { p: [x * 1.25, -.18, .48], r: [-100, 0, x * 40] })]), loft([[0, .15, .16, .05], [-.36, .12, .13, .04, -.04]], YEL, { p: [0, 0, -.08], r: [60, 0, 0] }), loft([[0, .1, .12, .03], [-.28, .03, .04, .01, -.1]], TALON, { p: [0, -.2, -.34], r: [110, 0, 0] }), cyl(.2, .22, .3, 'F', [0, .08, 0], 0, 10)] };
const NP = 6, NS = 7, NC = 4, NT = 7; // primaries, secondaries, coverts each side, and the tail
export class Falcon {
  constructor(g, mk) { this.g = g; this.o = {}; const add = (k, s, f) => { const r = k.endsWith('R'), o = mk('falc' + s + (r ? 'R' : ''), f, r ? -1 : 1); g.add(o); this.o[k] = o; };
    for (const n of 'LR') { for (let i = 0; i < NP; i++) add('p' + i + n, 'pri' + i, SH.pri[i]); for (let i = 0; i < NS; i++) add('s' + i + n, 'sec', SH.sec); for (let i = 0; i < NC; i++) add('c' + i + n, 'cov', SH.cov); add('tal' + n, 'tal', SH.tal); }
    for (let i = 0; i < NT; i++) add('t' + i, 'tl', SH.tl); add('hood', 'hood', SH.hood); add('beak', 'beak', SH.beak); this.rest(); }
  // air: 0 on its feet, 1 in the air. walk/step: stride amount and phase on the ground. amp/ph: wing-beat size and phase (0 top of the stroke, .5 bottom)
  rest() { Object.assign(this, { jet: 0, flap: 0, amp: 0, ph: 0, fold: 0, air: 1, walk: 0, step: 0 }); }
  free() { for (const k in this.o) { this.o[k].removeFromParent(); this.o[k].traverse(q => q.isMesh && q.geometry.dispose()); } }
  // t: 0 standing, 1 falcon. this.jet: 0 bird wings, 1 locked jet wings
  place(inv, j, t, time = 0) {
    const o = this.o, win = (a, b) => sm((t - a) / (b - a)), J = sm(this.jet), eA = win(.12, .72), eTl = win(.2, .8), eH = win(.35, .9), eK = win(.3, .85);
    const set = (k, p, q, s = 1) => { o[k].position.copy(p); o[k].quaternion.copy(q); o[k].scale.setScalar(s); };
    // ---- on the ground it walks like a vulture squaring up: back level and low, head down and forward, wings half open and held round it like a cloak,
    // short quick high steps with the toes curling up off the ground, and the whole body rolling over onto each foot as it lands
    const G = this.G = t > 0 ? (1 - sm(this.air)) * win(.1, .7) : 0, wk = clamp(this.walk, 0, 1), sL = (this.step % 1) * Math.PI * 2, roll = Math.sin(sL), beat = Math.abs(Math.cos(sL)); this.lift = this.lift || {};
    if (G > 0) { const b = j.body, h = j.head; b.rotation.x += G * (4 * D2R - wk * .05); b.rotation.z += G * wk * .11 * roll; b.position.y -= G * (1.6 + wk * (.22 * beat - .1)); b.position.z += G * .25; b.position.x -= G * wk * .22 * roll;
      h.rotation.x += G * (.32 + wk * .1 * Math.sin(sL * 2)); h.position.z += G * .55; h.position.y += G * (.25 + wk * .3 * Math.sin(sL * 2 + .6)); this.g.updateMatrixWorld(true);
      const { loc, rq, bq, bend, put } = kit(inv, j), B = loc('body'), L1 = 2.1 * .94, L2 = 2.1 * .9 * .94, X = new V(1, 0, 0), Z = new V(0, 0, 1), up0 = new T.Quaternion();
      for (const [n, s] of [['L', 1], ['R', -1]]) {
        const ml = loc('leg' + n), hip = new V().setFromMatrixPosition(ml), ps = sL + (s > 0 ? 0 : Math.PI), up_ = Math.max(0, Math.sin(ps)), lf = this.lift[n] = wk * Math.pow(up_, .8), S = 1.3 * wk;
        const A = new V(s * (1.1 - lf * .15), .42 + lf * 1.0, hip.z + 1.5 - S * Math.cos(ps)), { k, c } = bend(hip, A, L1, L2, Z);
        const ms = loc('shin' + n), mf = loc('foot' + n), kn0 = new V().setFromMatrixPosition(ms), an0 = new V().setFromMatrixPosition(mf);
        const m1 = put('leg' + n, B, hip, rq(ml).slerp(bq(hip, k, X), G), .94), m2 = put('shin' + n, m1, kn0.lerp(k, G), rq(ms).slerp(bq(k, c, X), G), .94 * .9);
        put('foot' + n, m2, an0.lerp(c, G), rq(mf).slerp(up0.setFromAxisAngle(X, lf * .7), G), .94 * .9 * mix(.9, 1, G)); }
      this.g.updateMatrixWorld(true); }
    // the backpack's vents glow like a pair of eyes from behind, so they only light while standing or when the jets fire
    const JS = new Set(Object.values(j)), gs = ['pack', 'shinL', 'shinR'].flatMap(k => j[k].children.filter(c => !JS.has(c)).flatMap(c => c.isMesh ? [c] : c.children.filter(q => q.isMesh))).map(q => q.geometry);
    if (gs.some((g, i) => g !== this.pkG?.[i])) { this.pkG = gs; this.lit = null; this.pk = gs.filter(g => g.attributes.em && g.attributes.color).map(g => { const a = g.attributes.em, ix = a.array.reduce((l, v, i) => (v === 1 && l.push(i), l), []), c = g.attributes.color; return [a, ix, c, Float32Array.from(ix.flatMap(i => [c.array[i * 3], c.array[i * 3 + 1], c.array[i * 3 + 2]]))]; }); }
    const lit = t < .3 || J > .3 ? 1 : 0; if (this.pk && lit !== this.lit) { this.lit = lit; for (const [a, ix, c, c0] of this.pk) { ix.forEach((i, n) => { a.array[i] = lit; for (let q = 0; q < 3; q++) c.array[i * 3 + q] = lit ? c0[n * 3 + q] : .06; }); a.needsUpdate = c.needsUpdate = true; } }
    const K = kit(inv, j), { loc, at, dir, rq, turn, end, put } = K;
    const Tm = loc('torso'), B = loc('body'), bq_ = rq(B), fwd = dir(Tm, 0, 1, 0), up = dir(Tm, 0, 0, -1), back = up.clone();
    // ---- the wing beat: up and down, the hand folding in on the upstroke, the tips reaching forward on the downstroke
    const A = this.amp * (1 - J), ph = this.ph * Math.PI * 2, elev = this.amp ? A * Math.cos(ph) : this.flap * (1 - J), flex = clamp(A / .45, 0, 1) * Math.pow(Math.max(0, -Math.sin(ph)), .7) * .85, reach = A * .5 * Math.sin(ph);
    const cl = G * (1 - clamp(this.amp / .2, 0, 1)), Fz = Math.max(this.fold, flex) * (1 - J) * (1 - cl), Ks = J, sway = G * wk * roll;
    for (const [n, s] of [['L', 1], ['R', -1]]) {
      // ---- the wing bones are the arms
      const out = dir(Tm, s, 0, 0), flapQ = Qa.setFromAxisAngle(fwd, s * elev).clone().multiply(new T.Quaternion().setFromAxisAngle(new V().crossVectors(out, fwd).normalize(), reach));
      const T_ = (x, y, z) => dir(Tm, s * x, y, -z), glide = [T_(1, -.22, .1), T_(1, .38, .02), T_(1, -.32, -.02)], closed = [T_(.45, -.8, -.25), T_(.22, .97, .08), T_(.15, -.98, .1)], cloak = [T_(.45, -.55, .7 + s * sway * .25), T_(.6, .25, -.75), T_(.25, -.45, -.85)], jetD = [T_(.62, -.78, .02), T_(.55, -.84, 0), T_(.46, -.89, 0)];
      const D = glide.map((g_, i) => g_.lerp(closed[i], Fz).lerp(cloak[i], cl).lerp(jetD[i], J).normalize().applyQuaternion(flapQ)), wup = up.clone().applyQuaternion(flapQ), lead = fwd.clone();
      const LA = 1.4, LB = 1.5, LC = .75, H = at(Tm, s * mix(1.72, 1.25, J) * mix(1, .9, cl), 1.72, mix(-.18, .3, cl)), m1 = loc('arm' + n), P0 = new V().setFromMatrixPosition(m1), q1 = rq(m1), q2 = rq(loc('fore' + n)), q3 = rq(loc('hand' + n));
      const bone = d => face(d.clone().negate(), lead), w1 = bone(D[0]), w2 = bone(D[1]), w3 = bone(D[2]);
      const p1 = P0.clone().lerp(H, eA), c1 = q1.clone().slerp(w1, eA), p2 = end(p1, c1, LA), c2 = q2.clone().slerp(w2, eA), p3 = end(p2, c2, LB), c3 = q3.clone().slerp(w3, eA);
      const ma = put('arm' + n, Tm, p1, c1), mb = put('fore' + n, ma, p2, c2); put('hand' + n, mb, p3, c3, mix(1, .8, eA)); const p4 = end(p3, c3, LC);
      // ---- each feather has a place on the cape and a place on the wing, and travels between them, lifting clear of the back on the way
      const wear = (x, y, z, dx, dy, k) => [at(Tm, s * x, y, z - k * .045), face(dir(Tm, -s * dx, dy, 0), dir(Tm, 0, 0, -1))];
      const go = (key, worn, wing, e, sc = 1) => { const [wp, wq] = worn, [fp, fq] = wing, p = wp.clone().lerp(fp, e).addScaledVector(back, Math.sin(e * Math.PI) * 1.1).addScaledVector(out, Math.sin(e * Math.PI) * .5); set(key, p, wq.clone().slerp(fq, e), mix(.92, sc, e)); };
      const swept = d => d.clone().lerp(new V().copy(fwd).negate().addScaledVector(out, mix(.1, -.03, cl)), Ks).normalize(), span = H.clone(), tip = p4.clone(), chord = r => { const u = clamp(a2.subVectors(r, span).dot(out) / Math.max(1, a1.subVectors(tip, span).dot(out)), 0, 1.2); return mix(3.6, 1.15, u); };
      const shut = mix(1, .78, cl), hang = (u, k) => new V().addScaledVector(fwd, -(.6 + u * .35)).addScaledVector(up, -(.5 - u * .2)).addScaledVector(out, .3 - u * .15 + k).normalize(), nf = d => face(d.clone().negate(), wup.clone().lerp(out, cl).normalize());
      for (let i = 0; i < NC; i++) { const u = (i + .6) / NC, r = p1.clone().lerp(p2, u).addScaledVector(wup, .12), d = swept(fwd.clone().negate().addScaledVector(out, .05 * i)); go('c' + i + n, wear(.42 + i * .07, 2.0 - i * .03, -1.72, .1, 1, i), [r, nf(d.lerp(hang(u * .25, 0), cl))], sm((eA - .25 - i * .03) / .6), mix(1, chord(r) / 2.3 * .55, J) * shut); }
      for (let i = 0; i < NS; i++) { const u = (i + .5) / NS, r = p2.clone().lerp(p3, u).addScaledVector(wup, .04 + cl * .1), d = swept(fwd.clone().negate().addScaledVector(out, .06 + i * .06).addScaledVector(wup, -elev * .15)); go('s' + i + n, wear(.42 + i * .07, 1.9 - i * .05, -1.8, .04 + i * .025, 1, i + 3), [r, nf(d.lerp(hang(.2 + u * .4, 0), cl))], sm((eA - .3 - i * .025) / .6), mix(1, chord(r) / 3.0, J) * shut); }
      for (let i = 0; i < NP; i++) { const u = i / (NP - 1), r = p3.clone().lerp(p4, u * .9), ang = (22 + i * 14) * D2R * (1 - Fz * .8), d0 = fwd.clone().negate().multiplyScalar(Math.cos(ang)).addScaledVector(out, Math.sin(ang)).addScaledVector(wup, -elev * (.2 + u * .25)), d = swept(d0); go('p' + i + n, wear(.78 + i * .02, 1.42 - i * .02, -1.9, -.08 + i * .032, 1, i + 9), [r.addScaledVector(wup, -.03 * i + cl * .04 * i), nf(d.lerp(hang(.6 + u * .4, -.05 * i), cl))], sm((eA - .38 - i * .03) / .6), mix(1, chord(r) / SH.len[i], J) * shut); }
      // ---- talons: folded against the boot when standing, gripping the ground as a bird, hanging closed in flight
      const F = loc('foot' + n), fq = rq(F); set('tal' + n, at(F, 0, mix(mix(-.05, -.3, eK), -.42, G), mix(mix(.42, .2, eK), .3, G)), fq.clone().multiply(turn(mix(mix(-2.6, -.5 - J * .4, eK), .55 - (this.lift[n] || 0) * 1.3, G), 0, 0)), mix(mix(.72, .95 - J * .1, eK), 1.15, G)); }
    // ---- the tail: worn as a skirt behind the hips, then fanned. At speed the middle closes up and the two outer feathers stand as fins
    for (let i = 0; i < NT; i++) { const k = i - (NT - 1) / 2, edge = Math.abs(k) === 3, s = Math.sign(k) || 1, spread = mix(k * 6, k * 11 * (1 - cl * .75), eTl) * D2R * (1 - J) + J * k * 2.5 * D2R, roll = edge ? J * s * 1.15 : 0;
      const root = at(B, mix(k * .16, k * .12, eTl) + (edge ? J * s * .32 : 0), mix(-.1, -.6, eTl), mix(-.92 - Math.abs(k) * .03, -.78, eTl) + (edge ? -J * .25 : 0)), q = bq_.clone().multiply(turn(mix(.05, -.06 - cl * .3, eTl), 0, spread)).multiply(turn(0, roll, 0)); set('t' + i, root, q, mix(.9, 1, eTl) * (edge ? 1 + J * -.15 : 1 - J * .12)); }
    // ---- the hood swings forward off the crown and closes over the helmet; the bill comes with it. At speed the head stretches into a nose cone and the bill tucks under it
    const Hm = loc('head'), hq = rq(Hm), hp = at(Hm, 0, mix(.6, .5, eH), mix(-.5, .2, eH)).addScaledVector(fwd, eH * (.55 - J * .2)).addScaledVector(up, eH * .3 * (1 - J)), hr = hq.clone().multiply(turn(mix(-1.95, -.22 * (1 - J), eH), 0, 0)); set('hood', hp, hr); const hs = mix(.7, 1.3, eH); o.hood.scale.set(hs * (1 - J * .12), hs * (1 - J * .1), hs * (1 + J * .75));
    const bk = hp.clone().add(new V(0, -.09 * hs - J * .05, .33 * hs + J * .5).applyQuaternion(hr)), br = hr.clone().multiply(turn(-J * .3, 0, 0)); set('beak', bk, br); o.beak.scale.set(hs * (1 - J * .45), hs * (1 - J * .5), hs * (1 - J * .2));
  }
}
