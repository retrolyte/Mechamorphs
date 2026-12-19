// Measuring: frame times, what the last freeze was, and a stress test that takes one thing away at a time
export const cost = {}; // label -> ms spent this frame
export const timed = (label, f) => (...a) => { const t = performance.now(); try { return f(...a); } finally { cost[label] = (cost[label] || 0) + performance.now() - t; } };
export class Meter {
  constructor() { this.f = new Float32Array(240); this.i = 0; this.n = 0; this.freeze = null; this.js = this.dr = 0; }
  add(ms, js, dr, why) { this.f[this.i++ % 240] = ms; this.n = Math.min(240, this.n + 1); this.js += (js - this.js) * .06; this.dr += (dr - this.dr) * .06; if (ms > 60 && ms < 4000) this.freeze = { ms, why, at: performance.now() }; }
  get read() { const a = [...this.f.slice(0, this.n)].sort((x, y) => x - y); if (!a.length) return { fps: 0, ms: 0, low: 0 }; const m = a.reduce((x, y) => x + y, 0) / a.length; return { fps: 1000 / m, ms: m, low: 1000 / a[Math.min(a.length - 1, Math.floor(a.length * .99))] }; }
}
export const STAGES = [
  { k: 'full', n: 'Full firefight', off: [] },
  { k: 'empty', n: 'Empty street', off: ['mechs', 'fire'] },
  { k: 'mechs', n: 'Street with 3 rivals', off: ['fire'] },
  { k: 'smoke', n: 'Firefight, no smoke', off: ['smoke'] },
  { k: 'shadow', n: 'Firefight, no shadows', off: ['shadow'] },
  { k: 'tiny', n: 'Firefight, tiny picture', off: ['tiny'] },
  { k: 'rivals', n: 'Firefight, rivals hidden', off: ['mechs'] },
  { k: 'city', n: 'Firefight, buildings hidden', off: ['city'] },
  { k: 'hud', n: 'Firefight, no map or bars', off: ['hud'] },
  { k: 'layers', n: 'Firefight, old map and bars', off: ['layers'] },
  { k: 'chain', n: 'Firefight, old many-step picture', off: ['chain'] },
  { k: 'plain', n: 'Firefight, flat colors', off: ['plain'] },
  { k: 'bare', n: 'Only ground and sky', off: ['bare', 'mechs', 'fire', 'hud'] },
  { k: 'blank', n: 'Nothing drawn at all', off: ['blank', 'mechs', 'fire', 'hud'] },
  { k: 'again', n: 'Full firefight again', off: [] }];
const NAME = { smoke: 'Smoke and explosions', shadow: 'Shadows', tiny: 'The number of pixels', rivals: 'Enemy mechs', city: 'Buildings', hud: 'The map and bars' };
// what the numbers mean, and the least that has to go to run smoothly
export function verdict(R) { const by = Object.fromEntries(R.map(r => [r.k, r])), full = (by.full.ms + by.again.ms) / 2, save = Object.keys(NAME).map(k => ({ k, n: NAME[k], ms: Math.max(0, full - by[k].ms) })).sort((a, b) => b.ms - a.ms), cpu = by.full.js + by.full.dr, gpu = (by.full.gpu + by.again.gpu) / 2, g = k => save.find(s => s.k === k).ms;
  const cuts = [['less', .55, g('smoke') * .5], ['shadow', 0, g('shadow')], ['res', .8, g('tiny') * .36]], pick = want => { let t = full; const o = {}; for (const [k, v, ms] of cuts) { if (t <= want) break; if (ms < .4) continue; t -= ms * .85; o[k] = v; } if (t > want && g('tiny') > 1) { t -= g('tiny') * .85 * .25; o.res = .62; } return { t, o }; };
  const a = pick(18.5), b = pick(34), best = a.t <= 28 ? { ...a, fps: 60 } : { ...b, fps: 30 };
  return { full, save, cpu, gpu, side: full < 18.5 ? 'ok' : gpu > cpu * 1.25 ? 'gpu' : cpu > gpu * 1.25 ? 'cpu' : 'both', hot: by.again.ms > by.full.ms * 1.15, best }; }
