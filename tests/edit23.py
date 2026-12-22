import re
s=open('city.js').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]); s=s.replace(a,b)
r("SHORE = 300, BANK = 486, TIP = 742;","SHORE = 300, BANK = 486, TIP = 742, OUT = 888, OTIP = 504, BED = -10.5;\n// three islands: how far a place is from dry land, 0 on it\nconst offLand = (x, z) => { const a = Math.abs(x), b = Math.abs(z); return Math.min(Math.hypot(Math.max(0, a - SHORE), Math.max(0, b - TIP)), Math.hypot(Math.max(0, BANK - a, a - OUT), Math.max(0, b - OTIP))); };\n// where the sea starts, and how far past the buoy line somebody is. Below zero is inside\nexport const SEA = CITY ? -5 : -1e9; const BX = 1010, BZ = 870, BR = 260; export const beyond = (x, z) => { if (!CITY) return Math.hypot(x, z) - EDGE; const a = Math.abs(x) - BX + BR, b = Math.abs(z) - BZ + BR; return (a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b)) - BR; };\nexport const SHIPS = CITY ? Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * Math.PI * 2; let q = 700; while (beyond(Math.sin(a) * q, Math.cos(a) * q) < 190 + (i % 3) * 45) q += 10; return { x: Math.sin(a) * q, z: Math.cos(a) * q, a }; }) : [];")
r("onLand = (x, z) => Math.abs(x) < SHORE && Math.abs(z) < TIP || Math.abs(x) > BANK;","onLand = (x, z) => offLand(x, z) <= 0;")
r("export const EDGE = 820,","export const EDGE = CITY ? 1400 : 820,")
r("[{ id: 'A', n: 'West bridge', x: 272, z: -140 }, { id: 'B', n: 'Exchange plaza', x: 0, z: -385 }, { id: 'C', n: 'Lantern Square', x: 0, z: 0 }, { id: 'D', n: 'The Great Lawn', x: 0, z: 350 }, { id: 'E', n: 'East piers', x: -272, z: 140 }]","[{ id: 'A', n: 'Container yard', x: 700, z: -245 }, { id: 'B', n: 'Ironside terminal', x: 700, z: 245 }, { id: 'C', n: 'Exchange plaza', x: 0, z: -385 }, { id: 'D', n: 'The Great Lawn', x: 0, z: 350 }, { id: 'E', n: 'Rowhouse commons', x: -700, z: -245 }, { id: 'F', n: 'Eastmere stadium', x: -700, z: 245 }]")
r("const GN = 261, GS = 2100 / 260,","const SEGS = CITY ? 336 : 260, GN = SEGS + 1, GS = 2100 / 260, WD = GS * SEGS,")
s=s.replace("(x + 1050) / GS","(x + WD / 2) / GS").replace("(z + 1050) / GS","(z + WD / 2) / GS").replace("i * GS - 1050","i * GS - WD / 2").replace("k * GS - 1050","k * GS - WD / 2")
i=s.index("if (CITY) { const a = Math.abs(x), b = Math.abs(z), wet = "); j=s.index("if (!inPark(x, z)) return 0;",i); s=s[:i]+"if (CITY) { const o = offLand(x, z); if (o > 0) return BED * sm(0, 16, o); const a = Math.abs(x); "+s[j:]
r("new T.PlaneGeometry(2100, 2100, 260, 260)","new T.PlaneGeometry(WD, WD, SEGS, SEGS)"); r("W = 2100, d = new Uint16Array","W = WD, d = new Uint16Array"); r("p/2100.+.5","p/${WD.toFixed(2)}+.5"); 
i=s.index("vertexShader: 'attribute vec4 o;uniform sampler2D hm;"); j=s.index("', fragmentShader: 'varying float h;varying vec3 c;varying float sh;",i); s=s[:i]+"vertexShader: `"+s[i+len("vertexShader: '"):j]+"`"+s[j+1:]
r("new T.PlaneGeometry(3400, 3400)","new T.PlaneGeometry(5600, 5600)"); r("o.position.y = -6.4;","o.position.y = SEA;")
# ground paint
r("land=ax<302.&&az<744.||ax>484.;","land=ax<302.&&az<744.||ax>484.&&ax<890.&&az<506.;")
r("bool esp=ax>262.&&ax<486.;","bool esp=ax>262.&&ax<512.||ax>862.||ax>486.&&az>476.;")
r("if(esp&&ax>300.)st=false;","if(esp)st=abs(abs(q.y)-210.)<8.;")
r("&&(ax<262.||ax>486.);",";") if "&&(ax<262.||ax>486.);" in s else None
r("k=mix(vec3(.40,.40,.38),vec3(.30,.27,.20),smoothstep(-8.,-12.,vW.y));","k=mix(vec3(.40,.40,.38),vec3(.30,.27,.20),smoothstep(-5.,-9.,vW.y));")
r("bool sq=ax<38.&&az<62.||ax<38.&&abs(q.y+385.)<27.;","bool sq=ax<38.&&az<62.||ax<38.&&abs(q.y+385.)<27.;vec2 pf=abs(q-vec2(-700.,245.));if(pf.x<29.&&pf.y<66.){hardC=0.;k=mix(vec3(.16,.27,.10),vec3(.20,.33,.13),step(.5,fract(q.y/16.)));float ln=min(min(abs(pf.x-26.),abs(pf.y-62.)),min(abs(pf.y),abs(length(pf)-12.)));k=mix(k,vec3(.8),smoothstep(.3+px,.3,ln));}else{")
r("if(!(sq&&md<10.&&!av&&!st))k=c;}}","if(!(sq&&md<10.&&!av&&!st))k=c;}}}")
# layout
r("if (a > BANK) return 3 + 5 * Math.exp(-(((z + 140) / 160) ** 2));","if (a > BANK) return x > 0 ? 3.2 : 4 + 10 * Math.exp(-(((z - 20) / 120) ** 2));")
r("k * 70 + 10 < PARK.z1;","k * 70 + 10 < PARK.z1 || i === 7 && (k === -4 || k === -5 || k === 3 || k === 2) || i === -7 && (k === -4 || k > 1 && k < 5);")
r("if (Math.hypot(Math.abs(cx) + 34, Math.abs(cz) + 22) > EDGE - 6 || !onLand(Math.abs(cx) - 36, cz) || !onLand(Math.abs(cx) + 36, cz) || Math.abs(cx) < SHORE && Math.abs(cx) > 238 || Math.abs(cz) > TIP - 26 || open(i, k)) continue;","if (Math.abs(cx) > 238 && Math.abs(cx) < 590 || Math.abs(cx) > 810 || Math.abs(cz) > (Math.abs(cx) > BANK ? OTIP : TIP) - 26 || open(i, k)) continue;")
r("bank ? (rnd() < .5 ? 2 : 1)","bank ? (cx > 0 ? (rnd() < .8 ? 2 : 1) : 1)")
# bridges
r("for (const [x, z] of [[295, -162.5], [-490, 117.5]]) {","for (const [x, z] of [[295, -232.5], [295, 187.5], [-490, -232.5], [-490, 187.5]]) {")
r("// the elevated railway down one avenue","""islands(add, tower);
  // the elevated railway down one avenue""")
r("r = 850 + rnd() * 330,","r = 1420 + rnd() * 420,"); r("if (Math.abs(x) < BANK + 20 && Math.abs(z) < 985) continue; ",""); r("i < 520; i++) { const a = rnd() * TAU_","i < 620; i++) { const a = rnd() * TAU_")
r("const TAU_ = Math.PI * 2;","""const TAU_ = Math.PI * 2;
// the outer islands. West is a container port, east is rowhouses round a stadium
function islands(add, tower) {
  const paint = ['#a8452f', '#2f6f8f', '#c98a2a', '#4f7a4a', '#8a8f94', '#7a3f5a'], odd = (x, z, nx, ny, nz, c, f) => { const b = add(x, z, nx, ny, nz, 2); if (c) b.col = c; b.y = -.05; b.top = b.y + ny * F; b.c.fill(0); b.odd = 1; b.hs = new Uint8Array(nx * nz); for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (f(i, j, k)) { b.c[idx(b, i, j, k)] = 6; b.hs[i + k * nx] = j + 1; } return b; };
  // stacks of containers, with lanes between them
  for (const [x, z, n, h] of [[-34, -30, 3, 2], [-34, -14, 2, 1], [-34, 22, 3, 3], [16, -34, 3, 3], [22, -10, 2, 2], [12, 24, 4, 1], [-34, -74, 3, 3], [-12, -90, 3, 2], [18, -74, 3, 2], [-30, -100, 4, 1], [20, -100, 3, 3]]) { const b = add(700 + x, -245 + z, n, h, 1, 2); b.col = paint[rnd() * 6 | 0]; b.field = 1; }
  for (let z = -470; z < 470; z += 52) for (const x of [496, 866]) { if (Math.abs(Math.abs(z + 8) - 210) < 34 || rnd() < .25) continue; const h = 1 + (rnd() * 3 | 0), b = add(x, z, 2, h, 2 + (rnd() * 2 | 0), 2); b.col = paint[rnd() * 6 | 0]; b.field = 1; }
  // cranes on the quay: four legs, a beam, and an arm out over the water
  for (const z of [-400, -110, 40, 330]) odd(470, z, 9, 8, 3, '#b8862b', (i, j, k) => (i === 4 || i === 8) && k !== 1 && j < 6 || j === 6 && k === 1 || j === 6 && (i === 4 || i === 8) || j === 7 && k === 1 && i > 3 && i < 7);
  // the terminal: an open court with halls round it
  for (const [x, z, nx, nz, h] of [[-35, -70, 14, 3, 4], [-35, -50, 3, 5, 3], [20, -50, 3, 5, 3], [-35, 20, 3, 3, 2], [20, 20, 3, 3, 2]]) tower(700 + x, 245 + z + (z > -60 && z < 0 ? 22 : 0), nx, nz, [[0, 0, nx, nz, h]], 2);
  // the stadium: stands in three steps round the pitch, with a gate on every side
  odd(-737.5, 162.5, 15, 5, 33, '#8f9aa0', (i, j, k) => { const d = Math.min(i, 14 - i, k, 32 - k), z = 162.5 + (k + .5) * 5, gate = Math.abs(z - 210) < 8.5 || Math.abs(z - 280) < 8.5 || Math.abs(i - 7) < 2; return d < 3 && !gate && j < 5 - d * 1.5; });
  // garden walls in the commons
  for (const [x, z, a] of [[-20, -10, 1], [18, 10, 1], [-26, 14, 0], [26, -14, 0]]) { const b = add(-700 + x - 5, -245 + z - 2.5, a ? 2 : 1, 1, a ? 1 : 2, 3); b.field = 1; }
}""")
r("function coverCity(add, wall) { const [A, B, , D, E] = FLAGS;","function coverCity(add, wall) { const [, , B, D] = FLAGS;")
i=s.index("for (const f of [A, E]) { const s = Math.sign(f.x);"); j=s.index("for (const [x, z] of [[-42, -34]",i); s=s[:i]+s[j:]
r("[[286, -60], [286, -250], [-286, 40], [-286, 230], [-286, 244], [520, -60]]","[[286, -60], [-286, 40], [836, -60], [836, -40], [836, -20], [836, 100], [836, 120], [676, 268], [724, 268], [520, -20]]")
# street furniture
r("for (let a = -750; a <= 750; a += 100) for (let z = -735;","for (let a = -850; a <= 850; a += 100) for (let z = -735;"); r("Math.abs(a) > SHORE && Math.abs(a) < BANK) continue;","Math.abs(a) > SHORE && Math.abs(a) < 540) continue;")
r("Math.hypot(x, z) < EDGE - 4 && !inPark(x, z, -2) &&","offLand(Math.abs(x) + 6, Math.abs(z) + 6) <= 0 && !(x < -655 && x > -745 && z > 150 && z < 340) && !inPark(x, z, -2) &&")
r("for (let x = -790; x < 790; x += 15)","for (let x = -860; x < 860; x += 15)"); r("Math.abs(x) > 262 && Math.abs(x) < BANK) continue;","Math.abs(x) > 262 && Math.abs(x) < 512) continue;")
r("CITY ? 820 : 260","CITY ? 1100 : 260"); s=s.replace("CITY ? 1300 : 620","CITY ? 1800 : 620"); r("CITY ? 240 : 120, tm)]","CITY ? 320 : 120, tm)]"); r("CITY ? 2600 : 900","CITY ? 3200 : 900"); r("CITY ? 1100 : 420","CITY ? 1300 : 420")
r("{ m.count = Math.max(1, m.n); m.instanceMatrix.needsUpdate = true; } }\nconst solidV","""{ m.count = Math.max(1, m.n); m.instanceMatrix.needsUpdate = true; }
  // the blockade: a line of buoys, and warships behind it
  const L = []; for (let a = 0; a < 6.283; ) { let q = 800; while (beyond(Math.sin(a) * q, Math.cos(a) * q) < 0) q += 2; L.push([Math.sin(a) * q, Math.cos(a) * q]); a += 46 / q; } const buoy = new T.InstancedMesh(build([lathe([[.001, -1.4], [1.5, -1.2], [1.7, 0], [1.2, .5], [.3, .7], [.22, 4.2], [.001, 4.3]], '#c43a1e', {}, 14), lathe([[1.72, -.35], [1.74, .1]], '#e8e2d4', {}, 14), cyl(.5, .5, .8, 'X', [0, 4.6, 0], 0, 10)], {}, tm).children[0].geometry, tm, L.length); L.forEach(([x, z], i) => { dm.position.set(x, SEA + .4, z); dm.rotation.set(.06 * Math.sin(i * 2.1), i, .07 * Math.cos(i * 1.7)); dm.scale.setScalar(1.25); dm.updateMatrix(); buoy.setMatrixAt(i, dm.matrix); }); buoy.frustumCulled = false; sc.add(buoy);
  const hull = [loft([[-8, 8, 92, 2.5], [-2, 12, 104, 3], [3, 13, 112, 3, 2], [4, 12, 108, 2, 2]], '#4b555d'), loft([[4, 9, 46, 1.5, -6], [10, 8, 38, 1.5, -6], [11, 7, 34, 1, -6]], '#5b666e'), loft([[11, 6.5, 14, 1, 4], [19, 5.5, 10, 1, 3], [20, 4.5, 8, .6, 3]], '#68737b'), box(5.2, 1.1, 8.2, '#10151a', [0, 17, 3], 0, .2), cyl(.28, .5, 20, '#39424a', [0, 29, 0], 0, 8), box(7, .3, .3, '#39424a', [0, 32, 0], 0, .05), box(4.6, 2.4, .5, '#39424a', [0, 27, 1], [0, 20, 0], .1), loft([[10, 4.2, 6, 1, -14], [17, 3.4, 5, .8, -15]], '#3a4249'), cyl(.5, .5, .6, 'X', [0, 39.2, 0], 0, 8)]; for (const [z, y, s] of [[34, 4, 1], [22, 6.2, 1], [-36, 4, -1]]) hull.push(loft([[y, 7, 8, 1.4, z], [y + 3, 5.4, 6, 1.2, z]], '#59646c'), ...[-1.1, 1.1].map(x => cyl(.42, .5, 11, '#333b42', [x, y + 2.6, z + s * 8], [84 * s, 0, 0], 10)));
  const ship = new T.InstancedMesh(build(hull, {}, tm).children[0].geometry, tm, SHIPS.length); SHIPS.forEach((q, i) => { dm.position.set(q.x, SEA, q.z); dm.rotation.set(0, q.a + Math.PI / 2 + (i % 2 ? Math.PI : 0) + .3 * Math.sin(i * 3), 0); dm.scale.setScalar(1.15); dm.updateMatrix(); ship.setMatrixAt(i, dm.matrix); }); ship.frustumCulled = false; sc.add(ship); }
const solidV""")
open('city.js','w').write(s)
# ---- match
m=open('match.js').read()
def r2(a,b,n=1):
    global m
    assert m.count(a)==n,(m.count(a),a[:100]); m=m.replace(a,b)
r2("RAMPS, CITY } from","RAMPS, CITY, SEA } from"); r2("SIZE = CITY ? 10 : 8;","SIZE = CITY ? 12 : 8;")
i=m.index("const CS = 6, GN"); j=m.index("export const clearSpot")
m=m[:i]+r"""const CS = 6, GX = CITY ? 306 : 190, GZ = CITY ? 256 : 190, HX = GX * CS / 2, HZ = GZ * CS / 2, N2 = GX * GZ, bad = new Uint8Array(N2), wet = new Uint8Array(N2), cell = (x, z) => clamp(Math.floor((z + HZ) / CS), 0, GZ - 1) * GX + clamp(Math.floor((x + HX) / CS), 0, GX - 1);
// 1 is blocked. Water can be waded, but it costs so much that a bridge is taken whenever one stands
const test = q => { const x = (q % GX + .5) * CS - HX, z = (Math.floor(q / GX) + .5) * CS - HZ, f = CITY ? floor(x, 2, z) : ground(x, z), y = f + 3.2; wet[q] = +(f < SEA - 1.5); return +!!(solid(x, y, z) || solid(x + 2.6, y, z) || solid(x - 2.6, y, z) || solid(x, y, z + 2.6) || solid(x, y, z - 2.6)); };
const goals = [...FLAGS, ...HQ], maps = goals.map(() => new Uint16Array(N2)), LN = 1 << 18, line = new Int32Array(LN), STEP = [1, -1, GX, -GX];
function flood(n) { const d = maps[n]; d.fill(65535); const g = goals[n]; let a = 0, b = 0; for (let i = -2; i <= 2; i++) for (let k = -2; k <= 2; k++) { const q = cell(g.x + i * CS, g.z + k * CS); if (!bad[q] && d[q]) { d[q] = 0; line[b++] = q; } } while (a < b) { const q = line[a++ & LN - 1], x = q % GX, z = (q / GX) | 0, e0 = d[q]; for (let s = 0; s < 4; s++) { if (s === 0 && x === GX - 1 || s === 1 && !x || s === 2 && z === GZ - 1 || s === 3 && !z) continue; const t = q + STEP[s], e = e0 + (wet[t] ? 7 : 1); if (!bad[t] && d[t] > e) { d[t] = e; line[b++ & LN - 1] = t; } } } }
let scan = 0, floodT = 0, floodN = 0; export function learnMap() { for (let q = 0; q < N2; q++) bad[q] = test(q); goals.forEach((_, n) => flood(n)); }
function relearn(dt) { for (let i = 0; i < (CITY ? 130 : 60); i++) { bad[scan] = test(scan); scan = (scan + 1) % N2; } if ((floodT -= dt) < 0) { floodT = 1.6; flood(floodN = (floodN + 1) % goals.length); } }
// the next step toward a goal: look a few squares downhill so paths cut corners cleanly
function toward(n, x, z, out) { const d = maps[n]; let q = cell(x, z), gx = 0, gz = 0; if (d[q] === 65535) { let bs = 65535, bq = -1; for (let i = -3; i <= 3; i++) for (let k = -3; k <= 3; k++) { const c = cell(x + i * CS, z + k * CS); if (d[c] < bs) { bs = d[c]; bq = c; } } if (bq < 0) { out.set(goals[n].x - x, 0, goals[n].z - z).normalize(); return 999; } q = bq; gx = (q % GX + .5) * CS - HX - x; gz = (((q / GX) | 0) + .5) * CS - HZ - z; out.set(gx, 0, gz).normalize(); return d[q]; } const start = d[q]; for (let s = 0; s < 4; s++) { const cx = q % GX, cz = (q / GX) | 0; let bs = d[q], bq = q; for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) { const nx = cx + i, nz = cz + k; if (nx < 0 || nz < 0 || nx >= GX || nz >= GZ) continue; const c = nz * GX + nx; if (i && k && (bad[cz * GX + nx] || bad[nz * GX + cx])) continue; const v = d[c] === 65535 ? 65535 : d[c] + (i && k ? .4 : 0); if (v < bs) { bs = v; bq = c; } } if (bq === q) break; q = bq; } out.set((q % GX + .5) * CS - HX - x, 0, (((q / GX) | 0) + .5) * CS - HZ - z); if (start < 3) out.set(goals[n].x - x, 0, goals[n].z - z); out.normalize(); return start; }
"""+m[j:]
r2("if (!bad[cell(px, pz)]) return [px, pz];","if (!bad[cell(px, pz)] && !wet[cell(px, pz)]) return [px, pz];")
r2("'heavy', 'support', 'assault'], ['assault', 'heavy'","'heavy', 'support', 'assault', 'scout', 'assault'], ['assault', 'heavy'"); r2("'support', 'scout', 'assault']][team][k]","'support', 'scout', 'assault', 'heavy', 'assault']][team][k]")
r2("this.flags[1].own = 0; this.flags[1].p = 1; this.flags[3].own = 1; this.flags[3].p = -1;","const [a, b] = CITY ? [2, 3] : [1, 3]; this.flags[a].own = 0; this.flags[a].p = 1; this.flags[b].own = 1; this.flags[b].p = -1;")
r2("want = CITY ? ground(p.x, p.z) + 27","want = CITY ? Math.max(0, ground(p.x, p.z)) + 27")
open('match.js','w').write(m)
# ---- unit
u=open('unit.js').read()
def r3(a,b,n=1):
    global u
    assert u.count(a)==n,(u.count(a),a[:100]); u=u.replace(a,b)
r3("EDGE, CITY } from './city.js'","EDGE, CITY, SEA, beyond } from './city.js'")
r3("const er = Math.hypot(p.x, p.z); if (er > EDGE) { p.x *= EDGE / er; p.z *= EDGE / er; }","""const er = beyond(p.x, p.z), room = CITY && this.me ? 260 : 0; if (er > room) { if (!CITY) { const q = Math.hypot(p.x, p.z); p.x *= EDGE / q; p.z *= EDGE / q; } else { const gx = beyond(p.x + 1, p.z) - er, gz = beyond(p.x, p.z + 1) - er; p.x -= gx * (er - room); p.z -= gz * (er - room); } }
    // wading: the water holds you back, and you throw up spray
    if (CITY && !this.heli && p.y < SEA - 1 && !(this.under > 0)) { const k = clamp((SEA - p.y) / 5, 0, 1), sp = Math.hypot(v.x, v.z); if (this.on || this.climb) { const q = Math.exp(-dt * (.9 + sp * .045) * k); v.x *= q; v.z *= q; if (this.speed) this.speed *= q; } if (!this.wetT) { G.fx.ring(t1.set(p.x, SEA + .2, p.z), 9, '#dff4ff', .7); if (vy < -14) { for (let i = 0; i < 3; i++) G.fx.smoke(t1.set(p.x, SEA + i, p.z), 8, 1.8, '#e6f4fa', 14, 10 + i * 5); G.snd('splash', p, 1, 1); } } this.wetT = .3; if (sp > 3 && (this.sprT = (this.sprT || 0) - dt) < 0) { this.sprT = .09; G.fx.smoke(t1.set(p.x - v.x * .05 + rand(-1.5, 1.5), SEA + .3, p.z - v.z * .05 + rand(-1.5, 1.5)), 1, .7 + sp * .03, '#e6f4fa', 4 + sp * .12, 2 + sp * .06); if ((this.wkT = (this.wkT || 0) - .09) < 0) { this.wkT = .55; G.fx.ring(t1.set(p.x, SEA + .15, p.z), 6 + sp * .12, '#bfe0ee', .9); G.snd('splash', p, 1.5 + Math.random() * .3, .25); } } } else if (this.wetT > 0) this.wetT = Math.max(0, this.wetT - dt);""")
r3("Math.abs(p.y - ground(p.x, p.z)) < .7)","Math.abs(p.y - ground(p.x, p.z)) < .7 && p.y > SEA)")
r3("gr = floor(p.x, p.y, p.z), h = p.y - gr;","gr = Math.max(SEA + 1.5, floor(p.x, p.y, p.z)), h = p.y - gr;")
open('unit.js','w').write(u)
f=open('foes.js').read(); open('foes.js','w').write(f)
# ---- sound
y=open('synth.js').read(); a="  // earth being pushed aside"; assert a in y; y=y.replace(a,"  splash: [3, () => { const s = 1.1, o = buf(s); mix(o, filt(shape(noise(s), t => Math.min(1, t * 40) * dec(t, .22)), t => 1800 * dec(t, .3) + 350, .8), 1.5); mix(o, thump(.5, 130, 46, .09), 1); mix(o, filt(shape(noise(s), t => Math.min(1, t * 6) * dec(t, .4)), 3200, 1, 1), .5, .05); mix(o, grit(.9, 90, 500, 1700, .35), .35, .08); return norm(o, .85); }],\n"+a); open('synth.js','w').write(y)
# ---- game
g=open('game.js').read()
def r4(a,b,n=1):
    global g
    assert g.count(a)==n,(g.count(a),a[:100]); g=g.replace(a,b)
r4("CITY, MAPS, MAPK } from './city.js'","CITY, MAPS, MAPK, SEA, SHIPS, beyond } from './city.js'"); r4("const GH = CITY ? 760 : 590;","const GH = CITY ? 950 : 590;"); r4("const MW = 1700,","const MW = CITY ? 2160 : 1700,"); r4("PerspectiveCamera(60, 1, .3, 2600)","PerspectiveCamera(60, 1, .3, CITY ? 3400 : 2600)")
i=g.index("R_(-850, -850, 850, 850, '#1f4653');"); j=g.index("R_(-138, 182, 138, 518, '#3c5230');",i)
g=g[:i]+"R_(-1080, -1080, 1080, 1080, '#1f4653'); R_(-300, -742, 300, 742, '#4a4e50'); for (const q of [-1, 1]) { R_(q > 0 ? 486 : -888, -504, q > 0 ? 888 : -486, 504, '#4a4e50'); for (const a of [550, 650, 750, 850]) R_(q * a - 12, -504, q * a + 12, 504, '#1d2127'); for (let z = -490; z <= 490; z += 70) R_(q > 0 ? 512 : -862, z - 8, q > 0 ? 862 : -512, z + 8, '#1d2127'); } for (const a of [-250, -150, -50, 50, 150, 250]) R_(a - 12, -742, a + 12, 742, '#1d2127'); for (let z = -700; z <= 700; z += 70) R_(-262, z - 8, 262, z + 8, '#1d2127'); R_(-729, 179, -671, 311, '#2f5a26'); c.strokeStyle = '#ff5a4a'; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); for (let a = 0; a <= 6.3; a += .05) { let q = 800; while (beyond(Math.sin(a) * q, Math.cos(a) * q) < 0) q += 4; c[a ? 'lineTo' : 'moveTo'](640 - mx(Math.sin(a) * q), 640 - mx(Math.cos(a) * q)); } c.stroke(); c.setLineDash([]); "+g[j:]
r4("dig: ['dig', .95, .25],","dig: ['dig', .95, .25], splash: ['splash', .8, .2],")
r4("let overT = 0, wonR = 0; function stepWorld(dt) {","""// ---- past the buoys: a warning, a countdown, then the fleet opens up. Shells get closer the longer you stay
let oobT = 0, oobS = 0, oobN = 0; const oobE = el('div', { id: 'oob', hidden: true }, el('b', { textContent: 'Blockade' }), el('span'), el('i')); $('hud').append(oobE);
function blockade(dt) { const d = CITY && !P.dead && match.live === 1 ? beyond(P.p.x, P.p.z) : -1e9; oobE.hidden = d < -38; if (d < -38) { oobT = Math.max(0, oobT - dt * 2); oobS = 0; return; } if (d < 0) { oobT = Math.max(0, oobT - dt * 2); oobS = 0; put(oobE.children[1], 'The warships have this line ranged. Stay inside the buoys'); put(oobE.lastChild, ''); oobE.className = ''; return; } oobT += dt; const left = 7 - oobT; oobE.className = 'hot'; put(oobE.children[1], left > 0 ? 'Turn back' : 'Incoming fire. Get back inside the buoys'); put(oobE.lastChild, left > 0 ? String(Math.ceil(left)) : ''); const n = Math.ceil(left); if (left > 0 && n !== oobN) { oobN = n; base.horn(1.3, .35); rumble(.2, 60); } if (left > 0 || (oobS -= dt) > 0) return; oobS = Math.max(.55, 1.5 + left * .06);
  const s = SHIPS.reduce((a, b) => Math.hypot(a.x - P.p.x, a.z - P.p.z) < Math.hypot(b.x - P.p.x, b.z - P.p.z) ? a : b), o = new V(s.x, SEA + 14, s.z), miss = Math.max(0, 15 + left * 2.2), T_ = clamp(o.distanceTo(P.p) / 210, .9, 2.4), q = P.mid(new V()).addScaledVector(P.v, T_ * .9).add(t1.set(rand(-miss, miss), rand(-miss, miss) * (P.on ? 0 : .5), rand(-miss, miss))), gr = 12; if (P.on) q.y = Math.max(SEA, floor(q.x, 30, q.z)); fx.light(o, '#ffd9a0', 9, .4); fx.boom(o, 1.6); play('howitzer', { gain: .8, echo: 1, dist: Math.min(150, o.distanceTo(P.p) * .5) }); G.shoot({ rocket: 1, shell: 1, gr, p: o, v: new V((q.x - o.x) / T_, (q.y - o.y) / T_ + gr * T_ / 2, (q.z - o.z) / T_), dmg: 420, splash: 14, wall: 5, by: FLEET, life: T_ + .05 }); }
const FLEET = { name: 'The blockade', team: 1, p: new V(), hits: new Map(), charge() { }, w: { gun: 'naval guns', n: 'Naval' } };
let overT = 0, wonR = 0; function stepWorld(dt) { blockade(dt);""")
open('game.js','w').write(g)
h=open('index.html').read(); a="#cap .hp{height:10px;margin-top:4px}"; assert a in h; h=h.replace(a,a+"#oob{position:absolute;left:50%;top:21%;transform:translateX(-50%);text-align:center;color:#ffd9a0;font-weight:700;font-size:17px;text-shadow:0 1px 4px #000;padding:8px 22px;background:#07090cb0;border:1px solid #ffb13d66}#oob b{display:block;font-style:italic;font-weight:900;font-size:26px;color:#ffb13d}#oob i{display:block;font-size:44px;font-weight:900;line-height:1}#oob i:empty{display:none}#oob.hot{border-color:#ff5a4a;color:#ffc9c0}#oob.hot b,#oob.hot i{color:#ff5a4a}"); open('index.html','w').write(h)
c=open('city.js').read().replace("'A river island packed with skyscrapers'","'Three islands, four bridges and a wall of skyscrapers'"); open('city.js','w').write(c)
