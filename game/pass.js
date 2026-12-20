// The Pass: where the story starts. One way through the mountains, from the place you wake up down to a rail yard
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const h2 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, ns = (x, y) => { const i = Math.floor(x), k = Math.floor(y), f = x - i, g = y - k, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (h2(i, k) * (1 - u) + h2(i + 1, k) * u) * (1 - v) + (h2(i, k + 1) * (1 - u) + h2(i + 1, k + 1) * u) * v; };
let on = 0; try { on = localStorage.getItem('foldframe.map') === 'pass' ? 1 : 0; } catch { } export const PASS = !!on;
// x, z, how high, how wide either side
const RAW = [[-560, -560, 118, 30], [-520, -500, 116, 34], [-440, -450, 112, 20], [-350, -440, 110, 17], [-270, -400, 104, 22], [-200, -330, 98, 30], [-120, -280, 96, 34], [-40, -230, 88, 18], [20, -150, 78, 20], [60, -60, 72, 52], [40, 40, 70, 46], [-40, 110, 62, 17], [-90, 190, 50, 16], [-60, 280, 40, 22], [20, 350, 33, 44], [110, 400, 30, 40], [200, 420, 27, 20], [280, 400, 22, 22], [350, 430, 15, 34], [430, 500, 4, 60], [520, 560, 2, 84]];
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), PT = []; for (let i = 0; i < RAW.length - 1; i++) { const g = k => RAW[Math.max(0, Math.min(RAW.length - 1, k))]; for (let k = 0; k < 8; k++) PT.push([0, 1, 2, 3].map(n => cat(g(i - 1)[n], g(i)[n], g(i + 1)[n], g(i + 2)[n], k / 8))); } PT.push(RAW[RAW.length - 1]);
const DS = [0]; for (let i = 1; i < PT.length; i++) DS.push(DS[i - 1] + Math.hypot(PT[i][0] - PT[i - 1][0], PT[i][1] - PT[i - 1][1])); export const LONG = DS[DS.length - 1];
// the nearest place on the way through: how far off it you are, how far along, how high and how wide it is there
export function near(x, z) { let b = 1e9, r = null; for (let i = 1; i < PT.length; i++) { const p = PT[i - 1], q = PT[i], u = q[0] - p[0], v = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v))), dx = x - p[0] - u * t, dz = z - p[1] - v * t, d = dx * dx + dz * dz; if (d < b) { b = d; r = { i, t, side: u * dz - v * dx > 0 ? 1 : -1 }; } } const p = PT[r.i - 1], q = PT[r.i], t = r.t; return { d: Math.sqrt(b), s: DS[r.i - 1] + (DS[r.i] - DS[r.i - 1]) * t, y: p[2] + (q[2] - p[2]) * t, w: p[3] + (q[3] - p[3]) * t, side: r.side, x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t }; }
export function way(s) { let i = 1; while (i < PT.length - 1 && DS[i] < s) i++; const t = Math.min(1, Math.max(0, (s - DS[i - 1]) / (DS[i] - DS[i - 1]))), p = PT[i - 1], q = PT[i]; return { x: p[0] + (q[0] - p[0]) * t, z: p[1] + (q[1] - p[1]) * t, y: p[2] + (q[2] - p[2]) * t, w: p[3] + (q[3] - p[3]) * t, yaw: Math.atan2(q[0] - p[0], q[1] - p[1]) }; }
// a shelf across the way, too high to walk up: the first thing you have to jump
export const SHELF = { s: 330, h: 8.5 };
export const RAILS_P = [[[40, 800], [380, 600], [640, 530], [1000, 440]]];
const ridge = (x, z) => { let h = 0, a = 1, f = .0052; for (let o = 0; o < 5; o++) { h += (1 - Math.abs(ns(x * f + 9 * o, z * f + 3) * 2 - 1)) ** 2 * a; a *= .5; f *= 2.07; } return h / 1.9; };
export function heightP(x, z) {
  const n = near(x, z), wob = (ns(x * .035, z * .035) - .5) * 20 + (ns(x * .11 + 5, z * .11) - .5) * 7, e = n.d - n.w + wob * sm(0, n.w, n.d), flat = sm(-4, 14, e), yard = sm(LONG - 190, LONG - 110, n.s), tall = .55 + .75 * ns(n.s * .011 + n.side * 7, 3.3);
  let h = n.y + (ns(x * .045, z * .045) - .5) * 3.4 * (1 - yard) + (ns(x * .14, z * .14) - .5) * .9 * (1 - yard * .8);
  // up the valley side: a steep foot, then shoulders, then peaks
  const r = ridge(x, z); h += (26 * sm(0, 20, e) + 30 * sm(16, 54, e) * (.5 + r)) * tall * (1 - yard * .35) + 190 * sm(50, 260, e) * r + 3 * flat * ns(x * .2, z * .2);
  if (n.s < SHELF.s + 60 && n.s > SHELF.s - 40) h += SHELF.h * (sm(SHELF.s - 1.2, SHELF.s + 1.2, n.s + (ns(x * .2, z * .2) - .5) * 3) - sm(SHELF.s + 14, SHELF.s + 58, n.s)) * (1 - flat);
  { let m = 1e9; for (const l of RAILS_P) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], u = c - a, v = d - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a - u * t, z - b - v * t)); } const k = sm(38, 12, m + wob * .5); if (k) return h * (1 - k) + 2.2 * k; }
  const o = Math.max(Math.abs(x), Math.abs(z)); return h + 60 * sm(900, 1080, o);
}
const at = s => { const q = way(s); return { x: q.x, z: q.z }; };
export const FLAGS_P = [...'ABCDEFG'].map((id, i) => ({ id, n: ['The shelf', 'The shelter', 'The bowl', 'The cut', 'The fallen one', 'The hollow', 'The yard'][i], ...at(LONG * [.16, .3, .46, .6, .7, .74, .97][i]) }));
export const HQ_P = [{ n: 'The waking place', ...at(40) }, { n: 'The yard', ...at(LONG) }];
// grey stone with snow lying in it
export const STONE = `float sh1(vec2 p){p=fract(p*vec2(.1031,.1103));p+=dot(p,p.yx+33.3);return fract((p.x+p.y)*p.x);}float sn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(sh1(i),sh1(i+vec2(1,0)),f.x),mix(sh1(i+vec2(0,1)),sh1(i+vec2(1,1)),f.x),f.y);}
vec3 strata(vec3 p){float y=p.y+sn(p.xz*.03)*14.+sn(p.xz*.13)*3.,a=sn(vec2(y*.21,1.)),b=sn(vec2(y*.9,9.));vec3 k=mix(vec3(.155,.165,.19),vec3(.30,.305,.32),a);k=mix(k,vec3(.36,.33,.31),smoothstep(.7,.85,sn(vec2(y*.11,40.))));k*=.7+.4*b;float s=sn(vec2((p.x+p.z)*.5,p.y*.05))*sn(vec2((p.x-p.z)*.21,p.y*.03+5.));k*=1.-.55*smoothstep(.30,.58,s);float w=sn(p.xz*.34+p.y*.11)*.6+sn(p.xz*1.3+p.y*.4)*.4;return mix(k,vec3(.78,.83,.92),smoothstep(.66,.80,w)*.7);}`;
