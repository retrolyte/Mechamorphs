// Ranks, unlocks, weapon levels and prestige. No drawing in here, only the rules
import { PARTS, WEAPONS, STARTER, PAINT, PRESTIGE, PLAIN, SLOTS, KIND, FINISH, PATTERN } from './parts.js';
export const TOP = 30, WTOP = 10, PMAX = 10, KINDS = ['assault', 'heavy', 'support', 'scout'];
export const ABOUT = {
  assault: { n: 'Assault', d: 'Quick and up close. Pick its form: a wolf that outruns everything on the ground and kicks off walls onto the rooftops, or a falcon that takes to the air, dives talons-first, and locks its wings into a jet at speed.', g: 'Breach charge', gd: 'Throws a charge that blows holes in walls and frames.', cd: 14 },
  heavy: { n: 'Heavy', d: 'The toughest frame. Pick its form: a gorilla that throws mechs around and climbs walls, or a howitzer that can hit anything on the map.', g: 'Mortar barrage', gd: 'Six shells come down where you aim.', cd: 22 },
  support: { n: 'Support', d: 'Keeps the team alive. Repairs everyone nearby, and folds into an armored truck, or plants itself and becomes a railgun.', g: 'Repair pulse', gd: 'Repairs you and every teammate close by, all at once.', cd: 18 },
  scout: { n: 'Scout', d: 'Light and hard to pin down. Pick its form: a helicopter that drops bombs, or a scorpion that tunnels under the ground and bursts up beneath people. Both show your team where the enemy is.', g: 'Spotting flare', gd: 'Shows every enemy around you to your whole team.', cd: 20 } };
// what each class starts with, and the order the rest arrives in: one thing every rank from 2 to 30
const KIT = { assault: ['edge', 'splitter'], heavy: ['bore', 'splitter'], support: ['bore', 'edge'], scout: ['edge', 'bore'] };
const ORDER = {
  assault: ['hound', 'gazelle', 'vee', 'bore', 'piston', 'sidewinder', 'ronin', 'mantis', 'wings', 'strut', 'skyhook', 'hammer', 'citadel', 'thorn', 'ripsaw', 'cage', 'cyclops', 'tanks', 'crusher', 'halo', 'lantern', 'strutleg', 'trident', 'gantry', 'hive', 'cannon', 'tarantula', 'aegis', 'furnace'],
  heavy: ['bulwark', 'mammoth', 'barrel', 'edge', 'crusher', 'citadel', 'cyclops', 'tanks', 'tarantula', 'piston', 'hammer', 'hive', 'ripsaw', 'cannon', 'lantern', 'aegis', 'crawler', 'thorn', 'halo', 'trident', 'ronin', 'cage', 'mantis', 'gantry', 'cluster', 'skyhook', 'strut', 'furnace', 'sidewinder'],
  support: ['thorn', 'tanks', 'crawler', 'hammer', 'lantern', 'bulwark', 'barrel', 'citadel', 'aegis', 'hive', 'splitter', 'mammoth', 'cyclops', 'cannon', 'hound', 'piston', 'halo', 'sidewinder', 'cluster', 'trident', 'cage', 'skyhook', 'ripsaw', 'gantry', 'vee', 'crusher', 'tarantula', 'ronin', 'furnace'],
  scout: ['hound', 'cage', 'wings', 'hammer', 'sidewinder', 'lantern', 'gazelle', 'hive', 'vee', 'halo', 'splitter', 'cyclops', 'tanks', 'strut', 'cluster', 'skyhook', 'trident', 'strutleg', 'cannon', 'citadel', 'ronin', 'thorn', 'mantis', 'gantry', 'tarantula', 'ripsaw', 'piston', 'bulwark', 'furnace'] };
const START = new Set(Object.values(STARTER));
export const UNLOCK = Object.fromEntries(KINDS.map(c => { const m = {}; for (const k of [...START, ...KIT[c]]) m[k] = 1; ORDER[c].forEach((k, i) => m[k] = i + 2); for (const k of [...Object.keys(PARTS), ...Object.keys(WEAPONS)]) m[k] ??= TOP; return [c, m]; }));
export const ATT = { sight: ['Sight', { reflex: ['Reflex sight', 2, 'Tighter aim'], scope: ['Long scope', 8, 'Zooms in close. The tightest aim'] }], barrel: ['Barrel', { long: ['Long barrel', 3, 'Faster, slightly harder shots'], heavy: ['Heavy barrel', 7, 'Hits harder, fires a little slower'], breaker: ['Breaker muzzle', 9, 'Chews through walls'] }], mag: ['Magazine', { quick: ['Quick magazine', 4, 'Reloads 30% faster'], extended: ['Extended magazine', 6, 'Half again as many shots'] }], grip: ['Grip', { steady: ['Steady grip', 2, 'Much less kick'], brace: ['Brace', 5, 'Less kick and tighter aim'] }] };
// marks earned for good: finishes, patterns and paint come with rank, skins with prestige
export const PATR = [1, 6, 10, 14, 18, 24], FINR = [1, 8, 1, 26, 20], PAINTR = [4, 7, 11, 15, 19, 23];
export const need = r => 500 + 85 * (r - 1), wneed = l => 260 + 130 * (l - 1);
export const rankOf = xp => { let r = 1; while (r < TOP && xp >= need(r)) xp -= need(r++); return { r, at: xp, of: r < TOP ? need(r) : 0 }; }, wlOf = xp => { let l = 1; while (l < WTOP && xp >= wneed(l)) xp -= wneed(l++); return { l, at: xp, of: l < WTOP ? wneed(l) : 0 }; };
export const fullXp = Array.from({ length: TOP - 1 }, (_, i) => need(i + 1)).reduce((a, b) => a + b, 0);
export const freshClass = c => ({ xp: 0, pr: 0, best: 1, keep: [], gear: { ...STARTER, weapons: [...KIT[c]] }, paint: -1, cust: {}, att: {}, pick: '' });
export const freshRanks = () => ({ cls: 'assault', cl: Object.fromEntries(KINDS.map(c => [c, freshClass(c)])), wep: {}, stat: { kills: 0, deaths: 0, caps: 0, wins: 0, played: 0 } });
export const rk = (S, c = S.cls) => rankOf(S.cl[c].xp).r, wl = (S, k) => wlOf(S.wep[k] || 0).l;
export const hasPart = (S, k, c = S.cls) => !!S.all || S.cl[c].keep.includes(k) || rk(S, c) >= UNLOCK[c][k];
export const hasAtt = (S, k, slot, a) => !a || !!S.all || wl(S, k) >= ATT[slot][1][a][1];
export const attOf = (S, c = S.cls) => S.cl[c].gear.weapons.map(k => { const a = S.cl[c].att[k] || {}, o = {}; for (const s in ATT) if (a[s] && hasAtt(S, k, s, a[s])) o[s] = a[s]; if (a.gold && (S.all || wl(S, k) >= WTOP)) o.gold = 1; return o; });
// skins: -1 is bare primer, then the standard paints, then one for every prestige
export const skins = [{ ...PLAIN, i: -1, r: 1 }, ...PAINT.map((p, i) => ({ ...p, i, r: PAINTR[i] })), ...PRESTIGE.map((p, i) => ({ ...p, i: 100 + i, pr: i + 1 }))];
export const hasSkin = (S, s, c = S.cls) => !!S.all || (s.pr ? Math.max(...KINDS.map(k => S.cl[k].pr)) >= s.pr : S.cl[c].best >= s.r || S.cl[c].pr > 0);
export const skinOf = (S, c = S.cls) => { const s = skins.find(s => s.i === S.cl[c].paint) || skins[0]; return { ...s, ...S.cl[c].cust }; };
// adds to a class and to a weapon, and says what that opened up
export function gain(S, n, weapon, c = S.cls) { const a = rk(S, c), q = S.cl[c]; q.xp = Math.min(fullXp, q.xp + n); const b = rk(S, c), out = []; for (let r = a + 1; r <= b; r++) out.push({ r, got: Object.keys(UNLOCK[c]).filter(k => UNLOCK[c][k] === r) }); q.best = Math.max(q.best, b); let w = null; if (weapon && WEAPONS[weapon]) { const x = wl(S, weapon); S.wep[weapon] = (S.wep[weapon] || 0) + n; const y = wl(S, weapon); if (y > x) { const l = []; for (const s in ATT) for (const k in ATT[s][1]) if (ATT[s][1][k][1] > x && ATT[s][1][k][1] <= y) l.push(ATT[s][1][k][0]); if (y >= WTOP && x < WTOP) l.push('Gold finish'); w = { k: weapon, l: y, got: l }; } } return { ranks: out, weapon: w, full: b >= TOP && a < TOP }; }
// round again: rank and parts go back, skins, weapon levels and one part of your choice stay
export const canPrestige = (S, c = S.cls) => S.cl[c].xp >= fullXp && S.cl[c].pr < PMAX;
export function prestige(S, part, c = S.cls) { if (!canPrestige(S, c)) return false; const q = S.cl[c]; q.pr++; q.xp = 0; if (part && !q.keep.includes(part)) q.keep.push(part); fixGear(S, c); return true; }
export function fixGear(S, c = S.cls) { const g = S.cl[c].gear; for (const k in SLOTS) if (!PARTS[g[k]] || PARTS[g[k]].slot !== KIND[k] || !hasPart(S, g[k], c)) g[k] = STARTER[k]; g.weapons = (g.weapons || []).map((w, i) => WEAPONS[w] && hasPart(S, w, c) ? w : KIT[c][i]); if (g.weapons.length !== 2 || g.weapons[0] === g.weapons[1]) g.weapons = [...KIT[c]]; }
// bots wear what someone of their rank would
export function botGear(c, rank, rnd = Math.random) { const g = { ...STARTER, weapons: [...KIT[c]] }, can = Object.keys(UNLOCK[c]).filter(k => UNLOCK[c][k] <= rank); for (const k in SLOTS) { const l = can.filter(p => PARTS[p]?.slot === KIND[k]); if (l.length && rnd() < .75) g[k] = l[rnd() * l.length | 0]; } if (g.armL !== g.armR && rnd() < .5) g.armR = g.armL; if (g.legL !== g.legR && rnd() < .7) g.legR = g.legL; if (g.shL !== g.shR && rnd() < .5) g.shR = g.shL; const w = can.filter(k => WEAPONS[k]); if (rnd() < .6) { const a = w[rnd() * w.length | 0], b = w.filter(x => x !== a)[rnd() * (w.length - 1) | 0]; g.weapons = [a, b]; } return g; }
