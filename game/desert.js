import { PASS, heightP, FLAGS_P, HQ_P, RAILS_P, STONE } from './pass.js';
// Karst, the land itself: red desert, flat-topped hills, and a river at the bottom of a canyon.
// Everything here is plain numbers, so the ground you see, the ground you stand on and the map all come from the same place
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const h2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, ns = (x, y) => { const i = Math.floor(x), k = Math.floor(y), f = x - i, g = y - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, k) * (1 - u) + h2(i + 1, k) * u) * (1 - v) + (h2(i, k + 1) * (1 - u) + h2(i + 1, k + 1) * u) * v; };
const seg = (x, z, a, b, c, d) => { const u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); return [Math.hypot(x - a - u * t, z - b - v * t), t]; };
const FLAGS_K_ = [{ id: 'A', n: 'Column ruins', x: 90, z: -330 }, { id: 'B', n: 'The scrapyard', x: 540, z: -210, perk: 'mend' }, { id: 'C', n: 'Old town', x: 140, z: 0 }, { id: 'D', n: 'The narrows', x: -310, z: 0, y: -38 }, { id: 'E', n: 'Rim lodge', x: -530, z: 0, perk: 'watch' }, { id: 'F', n: 'The sleeping giant', x: 560, z: 230, perk: 'spark' }, { id: 'G', n: 'Rail yard', x: 70, z: 350 }];
// the proving ground: a flat lot with a few buildings, for trying things out
let lab = 0; try { lab = localStorage.getItem('foldframe.map') === 'lab' ? 1 : 0; } catch { } export const LAB = !!lab;
const FLAGS_L = [{ id: 'A', n: 'West lot', x: -230, z: 0 }, { id: 'B', n: 'The block', x: 0, z: -4 }, { id: 'C', n: 'East lot', x: 230, z: 0 }], HQ_L = [{ n: 'South gate', x: 0, z: -560 }, { n: 'North gate', x: 0, z: 560 }];
export const FLAGS_K = PASS ? FLAGS_P : LAB ? FLAGS_L : FLAGS_K_, HQ_K_ = [{ n: 'South camp', x: 60, z: -640 }, { n: 'North camp', x: 60, z: 640 }];
export const HQ_K = PASS ? HQ_P : LAB ? HQ_L : HQ_K_;
export const OASIS = PASS || LAB ? { n: '', x: -990, z: 990, r: 8 } : { n: 'The oasis', x: 356, z: 74, r: 24 }, RIVER = PASS || LAB ? -300 : -39.5, KX = 920, KZ = 800, KR = 240;
// the canyon's middle line, how wide its floor is, and where the water runs along it
export const mid = z => -310 + 75 * Math.sin(z * .0058) + 22 * Math.sin(z * .019), wide = z => 42 + 40 * Math.exp(-((z / 95) ** 2)), water = z => mid(z) - 50 * Math.exp(-((z / 110) ** 2)) + 12 * Math.sin(z * .021 + 1) * (1 - Math.exp(-((z / 160) ** 2)));
// ways down: they start on the rim and run along the wall to the bottom
export const TRAILS = [[1, -330, -100], [1, 330, 100], [-1, -370, -120], [-1, 370, 120]].map(([s, z0, z1]) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, z = z0 + (z1 - z0) * u; return [mid(z) + s * (wide(z) + 62 - 78 * u), z, .5 - 38.5 * sm(.04, .96, u)]; }));
export const TRACKS = PASS ? [[420, 500, 620, 560]] : LAB ? [[0, -620, 0, -60], [0, 60, 0, 620], [-330, 0, 330, 0]] : [[60, -640, 90, -330], [90, -330, 140, 0], [140, 0, 70, 350], [70, 350, 60, 640], [140, 0, 356, 40], [356, 40, 540, -210], [356, 40, 560, 230], [90, -330, 540, -210], [60, -640, 400, -620], [400, -620, 540, -210], [60, 640, 420, 640], [420, 640, 560, 230], [90, -330, -190, -330], [70, 350, -156, 330], [-530, 0, -540, -370], [-530, 0, -440, 370], [-540, -370, -452, -370], [-440, 370, -330, 370]];
export const BRIDGE = { z: 170, x0: 5 * Math.ceil((mid(170) + wide(170) + 54) / 5), n: 0 }; BRIDGE.n = Math.ceil((BRIDGE.x0 - (mid(170) - wide(170) - 54)) / 5);
export const ARCH = { z: -175, x1: mid(-175) + wide(-175) + 58, x0: mid(-175) - wide(-175) - 58 };
// [x, z] along the railway, either side of the bridge
export const RAILS = PASS ? RAILS_P : LAB ? [] : [[[1000, 430], [430, 312], [-60, 312], [BRIDGE.x0 + 4, 170]], [[BRIDGE.x0 - BRIDGE.n * 5 - 4, 170], [-470, 170], [-700, 110], [-1000, 110]]];
export const BUTTES = PASS || LAB ? [] : [[330, -490, 60, 34], [760, -500, 84, 46], [-70, -490, 30, 20], [330, 500, 56, 32], [740, 560, 80, 46], [810, 0, 58, 40], [330, -110, 28, 22], [-640, -330, 78, 34], [-660, 350, 76, 32], [-800, -60, 46, 28], [-80, 500, 30, 20], [230, 180, 22, 17], [700, -60, 20, 24]];
export const TRENCH_K = PASS || LAB ? [] : [[[20, -400], [60, -418], [104, -404], [150, -420]], [[20, -262], [64, -246], [110, -258]], [[-10, 420], [34, 432], [80, 418], [130, 434]], [[420, -150], [432, -190], [416, -236]], [[440, 180], [452, 226], [436, 270]], [[306, -70], [318, -26], [304, 20]]];
const outside = (x, z) => { const a = Math.abs(x) - KX + KR, b = Math.abs(z) - KZ + KR; return (a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)) - KR; };
const PADS = [...FLAGS_K_.filter(f => !'CD'.includes(f.id)).map(f => [f.x, f.z, f.id === 'B' ? 108 : f.id === 'G' ? 92 : 62]), [140, 0, 152], ...HQ_K_.map(h => [h.x, h.z, 52])];
export const SCRAP = PASS || LAB ? [] : [[500, -262, 17, 11], [590, -258, 20, 14], [600, -176, 15, 10], [486, -158, 14, 9]];
export function height(x, z) { if (PASS) return heightP(x, z); if (LAB) { const b = outside(x, z); return (ns(x * .02, z * .02) - .5) * .5 + (b > -20 ? 10 * sm(-20, 14, b) + 34 * sm(14, 24, b) + 30 * sm(52, 64, b) : 0); }
  const wob = (ns(x * .031, z * .031) - .5) * 14 + (ns(x * .09 + 7, z * .09) - .5) * 6;
  // dunes, long ones out west
  let h = (Math.sin(x * .0143 + 1) * Math.cos(z * .0127) * 6 + Math.sin(x * .031 + z * .024) * 3.2 + 3) + sm(250, 480, x) * 7 * (1 - Math.abs(Math.sin(x * .013 + z * .0071 + ns(x * .008, z * .008) * 3))) ** 1.4;
  let f = 0; for (const [a, b, r] of PADS) f = Math.max(f, sm(r + 46, r, Math.hypot(x - a, z - b))); for (const t of TRACKS) f = Math.max(f, .7 * sm(26, 10, seg(x, z, ...t)[0])); h *= 1 - f;
  for (const [a, b, r, H] of BUTTES) { const d = Math.hypot(x - a, z - b) + wob; if (d > r + 60) continue; h += H * (.12 * sm(r + 34, r + 6, d) + .5 * sm(r + 6, r - 1, d) + .38 * sm(r - 13, r - 20, d)); }
  for (const [a, b, r, H] of SCRAP) { const d = Math.hypot(x - a, z - b) / r; if (d < 1.2) h += H * Math.max(0, 1 - d * d / 1.44) * (.8 + .5 * ns(x * .2, z * .2)); }
  { const l = sm(OASIS.r + 26, OASIS.r - 8, Math.hypot(x - OASIS.x, z - OASIS.z)); h = h * (1 - l) - 4 * l; }
  for (const l of RAILS) for (let i = 1; i < l.length; i++) { const k = sm(22, 8, seg(x, z, ...l[i - 1], ...l[i])[0]); if (k) h = h * (1 - k) + .5 * k; }
  { const b = outside(x, z) + wob * 1.6; if (b > -20) h += 10 * sm(-20, 14, b) + 34 * sm(14, 24, b) + 30 * sm(52, 64, b) + 24 * sm(110, 126, b); }
  // the canyon, in two steps with a ledge between them
  const c = Math.abs(x - mid(z)), w = wide(z), d = c + wob * (c < w + 60 ? .8 : .3); if (d < w + 60) { const up = sm(w + 41, w + 33, d), lo = sm(w + 12, w + 4, d); h = h * (1 - up) + (-18 + (ns(x * .06, z * .06) - .5) * 3) * up; h = h * (1 - lo) + (-38 + (ns(x * .05, z * .05) - .5) * 1.6 * sm(0, 60, Math.hypot(x + 310, z))) * lo; h -= 4 * sm(17, 9, Math.abs(x - water(z))) * lo; }
  for (const l of TRAILS) { let bd = 1e9, bh = 0; for (let i = 1; i < l.length; i++) { const [e, t] = seg(x, z, l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]); if (e < bd) { bd = e; bh = l[i - 1][2] + (l[i][2] - l[i - 1][2]) * t; } } if (bd < 17) { const k = sm(15, 8.5, bd); h = h * (1 - k) + bh * k; } }
  return h;
}
export const beyondK = outside, noise = ns;
// the layers in the rock, shared by the ground, the boulders and the arch
export const STRATA = PASS ? STONE : `float sh1(vec2 p){p=fract(p*vec2(.1031,.1103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float sn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}
vec3 strata(vec3 p){float y=p.y+sn(p.xz*.035)*5.+sn(p.xz*.21)*.8,a=sn(vec2(y*.42,1.)),b=sn(vec2(y*1.7,9.)),c=sn(vec2(y*5.,20.));vec3 k=mix(vec3(.40,.145,.065),vec3(.66,.31,.155),a);k=mix(k,vec3(.78,.52,.34),smoothstep(.66,.82,sn(vec2(y*.19,40.))));k*=.74+.36*b+.12*c;float s=sn(vec2((p.x+p.z)*.55,p.y*.045))*sn(vec2((p.x-p.z)*.23,p.y*.03+5.));return k*(1.-.62*smoothstep(.30,.58,s));}`;
