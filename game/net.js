// ---- online matches ----
// The host's game runs the match: bots, flags, score and the big machines. Everyone else drives their own mech
// on their own machine and sends where it is and what it's pressing. Every game simulates every mech from those
// inputs, so shots and moves look the same everywhere, but only the owner of a mech decides what happens to it:
// hits are sent to the owner of whoever was hit, and only the host changes the ground and the buildings.
import * as T from 'three';
const V = T.Vector3;

const HOLD = ['fire', 'ads', 'jump', 'run', 'guard', 'dashH'], ONCE = ['jumpHit', 'dash', 'flip', 'swap', 'fold', 'skill', 'reload', 'melee', 'cable', 'over', 'heavy'];
const KINDS = ['', 'wolf', 'falcon', 'ape', 'how', 'truck', 'rail', 'heli', 'scorp'];
const RATE = 1 / 15, r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;
export const DEFAULT_SERVER = 'https://mechamorphs.onrender.com';

export const NET = {
  on: 0, host: 0, id: -1, code: '', ws: null, status: '', err: '', slot: -1, flip: 0, ents: [], peers: new Map(), applying: 0, out: [], sendT: 0, lastS: 0, inbox: [], live: 0,
  // set by the game: { P, match, G, ... }
  g: null,
  get client() { return this.on && !this.host; },
  // the address: what Settings says, else the site this page came from (the web version is served by the same server), else the default
  server() { try { const s = localStorage.getItem('foldframe.server'); if (s) return s.replace(/\/+$/, ''); } catch { } return /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\]|appassets\.androidplatform\.net)$/.test(location.hostname) ? location.origin : DEFAULT_SERVER; },
  setServer(s) { try { s ? localStorage.setItem('foldframe.server', s.trim()) : localStorage.removeItem('foldframe.server'); } catch { } },

  // ---- who owns what
  mine(u) { if (!this.on || !u) return true; if (u.nid === undefined) return !!this.host; return this.host ? !u.net : u === this.g.P; },
  puppet(u) { return this.on && u.nid !== undefined && !this.mine(u); },
  ent(id) { return id >= 0 ? this.ents[id] || null : null; },

  // ---- connecting. Free Render servers sleep, so knock first and keep knocking for a while
  async wake(say) {
    const base = this.server(), t0 = Date.now(); let n = 0;
    for (;;) {
      try { const r = await fetch(base + '/health', { cache: 'no-store' }); if (r.ok) return base; } catch { }
      if (Date.now() - t0 > 100000) throw new Error('The server did not answer. Check the server address in Settings, or try again in a minute.');
      say?.(n++ ? `Waking the server… ${Math.round((Date.now() - t0) / 1000)} s (a sleeping free server takes up to a minute)` : 'Connecting…');
      await new Promise(r => setTimeout(r, 2500));
    }
  },
  open(base, first) {
    return new Promise((ok, no) => {
      const ws = this.ws = new WebSocket(base.replace(/^http/, 'ws') + '/ws'); let done = 0;
      ws.onopen = () => ws.send(JSON.stringify(first));
      ws.onerror = () => { if (!done) { done = 1; no(new Error('Could not connect to the server.')); } };
      ws.onclose = () => { if (!done) { done = 1; no(new Error('The server closed the connection.')); } else this.lost('Connection to the server was lost.'); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch { return; } if (!done) { if (m.t === 'error') { done = 1; ws.onclose = null; ws.close(); return no(new Error(m.e)); } if (m.t === 'room' || m.t === 'joined') { done = 1; ok(m); } } this.inbox.push(m); };
    });
  },
  async hostRoom(say) { const base = await this.wake(say); say?.('Opening a room…'); const m = await this.open(base, { t: 'host', name: this.g.name(), info: this.g.info() }); Object.assign(this, { on: 1, host: 1, id: 0, code: m.code, slot: 0, flip: 0, err: '' }); this.peers.clear(); this.g.hosted(); return m.code; },
  async joinRoom(code, say) { const base = await this.wake(say); say?.('Joining ' + code.toUpperCase() + '…'); const m = await this.open(base, { t: 'join', code, name: this.g.name() }); Object.assign(this, { on: 1, host: 0, id: m.id, code: m.code, err: '' }); this.send(0, { k: 'hi', v: PROTO, name: this.g.name(), load: this.g.load() }); return m; },
  leave() { const ws = this.ws; this.ws = null; Object.assign(this, { on: 0, host: 0, id: -1, code: '', slot: -1, flip: 0, live: 0 }); this.peers.clear(); this.inbox.length = 0; this.out.length = 0; try { ws && (ws.onclose = null, ws.close()); } catch { } this.g?.left?.(); for (const u of this.ents) if (u) { delete u.nid; delete u.net; delete u.netS; delete u.human; } this.ents = []; },
  lost(why) { if (!this.on) return; const g = this.g; this.leave(); g.say?.(why); },
  send(to, d) { const ws = this.ws; if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'to', to, d })); },

  // ---- every frame
  tick(dt) {
    if (!this.on) return; for (const m of this.inbox.splice(0)) this.recv(m);
    if (!this.on) return; this.sendT -= dt; if (this.sendT > 0) return; this.sendT = RATE;
    const g = this.g, M = g.match;
    if (this.host) { const u = this.ents.map((e, i) => e && !e.net ? this.pack(e, i) : e?.netS && e.net ? this.relay(e, i) : null).filter(Boolean); this.send('all', { k: 'S', u, f: M.flags.map(f => [f.own, r2(f.p), f.fight ? 1 : 0]), sc: M.score, cl: r1(M.clock), lv: M.live, lim: M.limit, ti: this.titanOut(), e: this.out.splice(0) }); }
    else { const P = g.P; this.send(0, { k: 's', u: this.pack(P, this.slot), e: this.out.splice(0) }); }
  },
  // what a mech is doing, in numbers. Its owner sends it, everybody else drives a copy of it
  pack(u, id) {
    const c = u.netC || {}, a = c.aim || u.p, b = (u.dead ? 1 : 0) | (u.on ? 2 : 0) | (u.m.form ? 4 : 0) | HOLD.reduce((s, k, i) => s | (c[k] ? 8 << i : 0), 0), hit = u.netAcc || 0; u.netAcc = 0;
    return [id, r2(u.p.x), r2(u.p.y), r2(u.p.z), r1(u.v.x), r1(u.v.y), r1(u.v.z), r2(u.yaw), b, KINDS.indexOf(u.m.kind || ''), u.m.active | 0, r2(u.m.t), Math.round(u.hp), Math.round(u.sh || 0), r2(c.wx || 0), r2(c.wz || 0), r2(c.cx || 0), r2(c.cy || 0), r1(a.x), r1(a.y), r1(a.z), c.lock?.nid ?? -1, hit];
  },
  // the host passes on the newest state from each player to everybody else
  relay(u, id) { const s = u.netS; if (!s.raw) return null; const r = s.raw.slice(); r[0] = id; r[22] = s.relayHit || 0; s.relayHit = 0; return r; },
  // the owner of a mech saw it step with these orders: remember them for the next packet
  seen(u, c) { if (!this.on || !this.mine(u) || u.nid === undefined) return; u.netC = c; let b = u.netAcc || 0; ONCE.forEach((k, i) => { if (c[k]) b |= 1 << i; }); u.netAcc = b; },
  take(u, r) {
    const s = u.netS ||= { o: { aim: new V() } }; s.raw = r; s.at = performance.now(); s.x = r[1]; s.y = r[2]; s.z = r[3]; s.vx = r[4]; s.vy = r[5]; s.vz = r[6]; s.yaw = r[7]; s.b = r[8]; s.kind = KINDS[r[9]] || null; s.act = r[10]; s.t = r[11]; s.hp = r[12]; s.sh = r[13];
    const o = s.o; o.wx = r[14]; o.wz = r[15]; o.cx = r[16]; o.cy = r[17]; o.aim.set(r[18], r[19], r[20]); o.lockId = r[21]; HOLD.forEach((k, i) => o[k] = r[8] & (8 << i) ? 1 : 0); s.hit = (s.hit || 0) | r[22]; if (this.host) s.relayHit = (s.relayHit || 0) | r[22];
  },
  // drive somebody else's mech: their inputs, nudged to where they say they are
  drive(u, dt) {
    const s = u.netS; if (!s) return null; const dead = s.b & 1;
    if (dead) { if (!u.dead) { u.dead = .01; u.m.g.visible = false; } return null; }
    if (u.dead) this.revive(u, s);
    const age = Math.min(.25, (performance.now() - s.at) / 1000), ex = s.x + s.vx * age, ey = s.y + s.vy * age, ez = s.z + s.vz * age, dx = ex - u.p.x, dy = ey - u.p.y, dz = ez - u.p.z, d = Math.hypot(dx, dy, dz);
    if (d > 9) u.p.set(ex, ey, ez); else { const k = 1 - Math.exp(-9 * dt); u.p.x += dx * k; u.p.y += dy * k; u.p.z += dz * k; }
    u.v.set(s.vx, s.vy, s.vz); u.yaw += wrapA(s.yaw - u.yaw) * (1 - Math.exp(-12 * dt)); u.hp = s.hp; u.sh = s.sh; u.m.active = s.act;
    const o = s.o; o.lock = this.ent(o.lockId); for (const k of ONCE) o[k] = 0; const h = s.hit || 0; s.hit = 0; ONCE.forEach((k, i) => { if (h & 1 << i) o[k] = 1; });
    // a missed fold: if it should be changed and is sitting still, change it
    const want = !!(s.b & 4); if (!!u.m.form !== want && !o.fold && (u.netFix = (u.netFix || 0) + dt) > .6) { o.fold = 1; u.netFix = 0; } else if (!!u.m.form === want) u.netFix = 0;
    return o;
  },
  revive(u, s) { if (Object.keys(u.broke || {}).length) u.m.dress(u.gear, u.paint); u.reset(); u.lastBy = null; u.hits = null; u.p.set(s.x, s.y, s.z); u.v.set(s.vx, s.vy, s.vz); u.yaw = s.yaw; u.on = s.b & 2 ? 1 : 0; u.dead = 0; u.m.g.visible = true; u.m.g.position.copy(u.p); this.g.roll?.(); },

  // ---- hits: decided by whoever owns the attacker, applied by whoever owns the target
  route(u, d, o) {
    if (this.applying || o.net) return undefined; const by = o.by;
    if (by && by !== u && !this.mine(by)) return 0;          // somebody else's shot, simulated here only to be seen
    if (!by || by === u) return this.mine(u) ? undefined : 0; // falls and their own blasts: each owner handles its own
    if (this.mine(u)) return undefined;
    // hit something that belongs to another game: send it there, and show the hit here
    const f = o.from; this.out.push(['h', u.nid ?? -1, u.nid === undefined ? this.partOf(u) : -1, r1(d), o.kind || 'gun', o.part || '', by.nid ?? -1, f ? r1(f.x) : 0, f ? r1(f.y) : 0, f ? r1(f.z) : 0]); this.g.G.hurt(u, d, o); return d;
  },
  partOf(q) { const T_ = this.g.match.titan; return T_ ? T_.parts.indexOf(q) : -1; },
  killed(u, by) { if (!this.on) return; if (u.nid === undefined) return; if (!this.mine(u)) return; this.out.push(['k', u.nid, by?.nid ?? -1]); },
  // the ground and the buildings belong to the host
  world(kind, a) { if (!this.on || this.applying && !this.host) return true; if (!this.host) return false; this.out.push([kind, ...a.map(x => typeof x === 'number' ? r2(x) : x)]); return true; },

  events(list, from) {
    const g = this.g; this.applying = 1;
    try { for (const e of list || []) {
      const k = e[0];
      if (k === 'h') { const [, id, pi, d, kind, part, byId, fx, fy, fz] = e, by = this.ent(byId), o = { kind, part: part || undefined, by, from: new V(fx, fy, fz), net: 1 };
        if (id < 0) { const q = g.match.titan?.parts[pi]; if (q && this.host) q.hurt(d, o); continue; }
        const u = this.ent(id); if (!u) continue;
        if (this.host && u.net) { if (u.net !== from) this.send(u.net, { k: 'e', e: [e] }); continue; } // for another player: pass it on
        if (this.mine(u)) u.hurt(d, o); }
      else if (k === 'k') { const u = this.ent(e[1]), by = this.ent(e[2]); if (u && !this.mine(u) && !(u.dead > .5 && u.netK)) { u.netK = 1; if (!u.dead) u.dead = .01; g.G.killed(u, by); u.m.g.visible = false; } if (this.host && from !== undefined) this.out.push(e); }
      else if (k === 'c') { if (!this.host) g.G.crater(e[1], e[2], e[3], e[4], e[5]); }
      else if (k === 'm') { if (!this.host) g.smash(e[1], e[2], e[3], e[4], e[5], e[6], e[7]); }
      else if (k === 't') { if (!this.host) { const t = g.tanks?.[e[1]]; if (t) g.hitTank(t, e[2]); } }
    } } finally { this.applying = 0; }
  },

  // ---- the big machines: the host steers, everyone else follows
  titanOut() { const T_ = this.g.match.titan; if (!T_ || !T_.p) return null; return { p: [r1(T_.p.x), r1(T_.p.y ?? 0), r1(T_.p.z)], yaw: r2(T_.yaw || 0), f: TF.reduce((o, k) => (T_[k] !== undefined && typeof T_[k] !== 'object' && (o[k] = T_[k]), o), {}), q: (T_.parts || []).map(q => [Math.round(q.hp || 0), Math.round(q.sh || 0), q.dead ? 1 : 0]) }; },
  titanIn(t, dt) { const T_ = this.g.match.titan; if (!T_) return; if (!t || !t.f.phase) { if (T_.phase) T_.hide?.(); return; } const flip = this.flip; if (!T_.phase) { let team = t.f.team; if (flip && (team === 0 || team === 1)) team = 1 - team; this.g.launch(team); } for (const k in t.f) { let v = t.f[k]; if (flip && k === 'team' && (v === 0 || v === 1)) v = 1 - v; if (!roOf(T_, k)) T_[k] = v; } if (T_.p) { const [x, y, z] = t.p; if (Math.hypot(T_.p.x - x, T_.p.z - z) > 30) T_.p.set(x, T_.p.y, z); else { T_.p.x += (x - T_.p.x) * .3; T_.p.z += (z - T_.p.z) * .3; } } T_.yaw = (T_.yaw || 0) + wrapA(t.yaw - (T_.yaw || 0)) * .3; (T_.parts || []).forEach((q, i) => { const r = t.q[i]; if (!r) return; q.hp = r[0]; if (q.sh !== undefined) q.sh = r[1]; if (r[2] && !q.dead) q.dead = 1; }); },

  // ---- messages
  recv(m) {
    const g = this.g;
    if (m.t === 'closed') return this.lost('The host closed the room.');
    if (m.t === 'peer') return; // they introduce themselves with 'hi'
    if (m.t === 'left') { const p = this.peers.get(m.id); this.peers.delete(m.id); if (p) g.dropPeer(p, m.id); return; }
    if (m.t !== 'msg') return; const d = m.d, from = m.from; if (!d) return;
    if (this.host) {
      if (d.k === 'hi') { if (d.v !== PROTO) return this.send(from, { k: 'no', why: 'Your game and the host\'s game are different versions. Both of you need the same update.' }); if (!g.canHost()) return this.send(from, { k: 'no', why: 'The host is not in an online Conquest match right now.' }); const slot = g.addPeer(from, d.name, d.load); if (slot < 0) return this.send(from, { k: 'no', why: 'The match is full.' }); this.peers.set(from, { name: d.name, slot, load: d.load }); this.send(from, g.welcome(slot)); this.send('all', { k: 'R', r: g.roster() }); g.say?.(`${d.name} joined`); return; }
      if (d.k === 'load') { const p = this.peers.get(from); if (p) { p.load = d.load; g.reload(p.slot, d.load); this.send('all', { k: 'R', r: g.roster() }); } return; }
      if (d.k === 's') { const p = this.peers.get(from); if (!p) return; const u = this.ents[p.slot]; if (u && d.u) this.take(u, d.u); if (d.e?.length) this.events(d.e, from); return; }
    } else {
      if (d.k === 'no') return this.lost(d.why);
      if (d.k === 'W') { this.slot = d.slot; this.flip = d.team; g.joined(d); return; }
      if (d.k === 'R') { g.reroster(d.r); return; }
      if (d.k === 'S') { if (!this.live) return; for (const r of d.u) { const u = this.ent(r[0]); if (u && u !== g.P) this.take(u, r); } g.board(d, this.flip); this.titanIn(d.ti); if (d.e?.length) this.events(d.e); return; }
      if (d.k === 'e') { this.events(d.e); return; }
    }
  },
};
const roOf = (o, k) => { for (let p = Object.getPrototypeOf(o); p; p = Object.getPrototypeOf(p)) { const d = Object.getOwnPropertyDescriptor(p, k); if (d) return !!d.get && !d.set; } return false; };
const PROTO = 2; // raise when the messages change, so different versions can't join each other
const TF = ['phase', 't', 'sp', 'w', 'side', 'dir', 'team', 'open', 'y', 'alive', 'berth', 'docked', 'holding', 'ready', 'small'];
function wrapA(a) { return ((a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; }
export const NETW = NET;
