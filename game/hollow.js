// Hollow buildings: a building drawn as what it is, a concrete shell. Outer walls in panels smaller than a storey, a floor slab at every
// storey, columns, and a roof. Underneath it is still the same grid of blocks the game stands on, collides with and knocks down; this
// is only what you see. A blast takes out the panels it reaches, so it punches a ragged hole: the edges are broken concrete with rebar
// sticking out, the wall round it is scorched, and through it you see the floors, the columns and the room behind.
import * as T from 'three';
import { TX } from './tex.js';
import { U, SKYFN } from './post.js';

// panels across and up each storey's wall (a block's side is 5 m by 4.5 m), and across each way on a roof or floor
const NU = 4, NV = 3, NR = 2, TH = .36;
// what a piece is: outer wall, roof, floor slab, inside wall (shown when the block beside it is gone), column
const EXT = 0, ROOF = 1, SLAB = 2, PART = 3, COL = 4;
// the four wall sides as [outward normal x, z]; then up
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let ctx = null, mat = null; const NONE = new T.Matrix4().makeScale(0, 0, 0).setPosition(0, -500, 0), M = new T.Matrix4(), X_ = new T.Vector3(), Y_ = new T.Vector3(), Z_ = new T.Vector3(), P_ = new T.Vector3(), S_ = new T.Vector3(), Q_ = new T.Quaternion();
const hash = (a, b, c) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };

export function initHollow(c) { ctx = c; }

function material() {
  if (mat) return mat; mat = new T.MeshStandardMaterial({ roughness: .9, side: T.FrontSide }); mat.onBeforeCompile = s => { Object.assign(s.uniforms, { sky: U.sky, invV: U.invV, tC: TX.concrete });
    s.vertexShader = 'attribute vec4 aK,aD;varying vec4 vK,vD;varying vec3 vO,vN,vW;varying vec2 vS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;vD=aD;vO=position;vN=normal;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vS=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));');
    s.fragmentShader = `varying vec4 vK,vD;varying vec3 vO,vN,vW;varying vec2 vS;uniform mat3 invV;uniform sampler2D tC;float GL=0.,RGH=.9;${SKYFN}
float hh(vec3 p){p=fract(p*vec3(.1031,.1103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
` + s.fragmentShader.replace('#include <color_fragment>', `
  int kind=int(vK.x+.5),sty=int(vK.y+.5),eg=int(vD.x+.5);vec2 uv=vO.xy+.5;bool fr=vN.z>.5,bk=vN.z<-.5;vec3 wn=abs(vN);
  // broken edges: where the panel next door is gone, this one's edge is torn ragged, with rebar left sticking out
  float n1=nn(vW*1.1)*.55+nn(vW*3.1)*.3+nn(vW*7.)*.15,D=.15+1.35*n1*n1+.2*n1,du=9.,dv=9.,rb=0.;vec2 m_=uv*vS;
  if((eg&1)!=0)du=min(du,m_.x);if((eg&2)!=0)du=min(du,vS.x-m_.x);if((eg&4)!=0)dv=min(dv,m_.y);if((eg&8)!=0)dv=min(dv,vS.y-m_.y);float d=min(du,dv);
  if(d<D){float ax=du<dv?m_.y:m_.x;rb=step(abs(fract(ax/.34)-.5),.07)*step(D*.3,d);if(rb<.5)discard;}
  vec3 cc=texture2D(tC,(wn.y>.5?vW.xz:wn.x>.5?vW.zy:vW.xy)/6.).rgb,tint=vColor.rgb,k;float g=0.;
  float gr=nn(vec3(vW.x*.9,vW.y*.06,vW.z*.9))*.6+nn(vW*.35)*.4;
  if(rb>.5){k=vec3(.22,.12,.07)*(.7+.6*n1);RGH=.6;}
  else if(kind==${COL}){k=tint*.78*(.7+.5*cc.r);}else if(kind==${SLAB}&&!fr){k=(vN.z<-.5?tint*.62:vec3(.72,.70,.66))*(.8+.35*cc.r);}
  else if(kind==${SLAB}){k=tint*.72*(.75+.45*cc.r);k*=1.-.25*step(.94,max(abs(vO.x),abs(vO.y))*2.);}
  else if(kind==${PART}){k=vec3(.55,.53,.49)*(.85+.2*cc.r)*(.9+.15*nn(vW*.9));k=mix(k,k*.72,smoothstep(.6,.85,nn(vW*1.3))*.7);k*=1.-.25*smoothstep(.0,.6,vO.y+.5-.85);if(bk)k*=.8;}
  else if(kind==${ROOF}){k=fr?vec3(.25,.25,.26)*(.65+.6*gr)*(.8+.3*cc.r):tint*.7;}
  else{
    // an outer wall panel. Inside face: plaster. Cut edges: raw concrete. Outside: whatever this building's walls are made of
    if(bk)k=vec3(.58,.56,.52)*(.75+.35*cc.r);else if(!fr)k=tint*.62*(.7+.5*cc.r);else{
      int a=int(mod(vK.z+.5,${NU}.)),c=int(mod(vK.w+.5,${NV}.));vec2 q=uv;
      k=tint*(.72+.45*cc.r)*(.78+.34*gr);
      if(sty==0){if(c>0)g=1.;else{k*=1.-.35*smoothstep(.8,.95,q.y);}}
      else if(sty==1){if(c==1&&(a==1||a==2))g=step(abs(q.y-.45),.40)*step(abs(q.x-(a==1?.6:.4)),.42);if(c==0)k*=1.-.3*smoothstep(.86,.97,q.y);}
      else if(sty==2){if(c==2&&a%2==1)g=step(abs(q.y-.5),.28)*step(abs(q.x-.5),.38);k*=.9+.1*step(.5,fract(q.x*6.));}
      else{if(c>0)g=1.;else k=vec3(.12,.13,.14)*(.8+.4*gr);}
      if(g>.5){float mu=step(min(min(q.x,1.-q.x),min(q.y,1.-q.y)),.05);if(mu>.5){g=0.;k=vec3(.16,.17,.18);}}
      // grime: darker down low, streaks under the windows
      k*=.78+.22*smoothstep(0.,10.,vW.y);k*=1.-.35*smoothstep(.55,.85,nn(vec3(vW.x*2.+vW.z*2.,vW.y*.08,0.)))*(1.-g);
    }}
  // soot round a hole
  k*=1.-vD.y*(.45+.4*nn(vW*.8));
  if(g>.5){GL=1.;RGH=.12;k=vec3(.035,.045,.055);}
  if(!fr&&kind!=${SLAB}&&kind!=${ROOF})k*=.7;if(kind!=${EXT}||!fr)k*=.8;
  diffuseColor.rgb=k;`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=RGH;').replace('#include <opaque_fragment>', `if(GL>.5){vec3 vd=normalize(vViewPosition);float fr_=pow(1.-max(dot(vd,normal),0.),3.);vec3 rf=invV*reflect(-vd,normal);rf.y=abs(rf.y)*.9+.02;outgoingLight+=min(skyAt(rf,1.),vec3(9.))*(.12+.8*fr_);}
  #include <opaque_fragment>`); };
  mat.customProgramCacheKey = () => 'hollow'; return mat;
}

// a box on the right face: centre, the two directions it spans and the way it faces, its size across, up and thick
function put(H, kind, i, j, k, gu, gv, p, x, y, z, w, h, t, key) {
  const n = H.n++; X_.copy(x); Y_.copy(y); Z_.copy(z); M.makeBasis(X_, Y_, Z_); Q_.setFromRotationMatrix(M); M.compose(P_.copy(p), Q_, S_.set(w, h, t)); H.m.setMatrixAt(n, M);
  H.K.set([kind, H.sty, gu, gv], n * 4); H.D.set([0, 0, 0, 0], n * 4); if (H.city) { const b = H.b, { C, F } = ctx, c0 = ctx.idx(b, i, j, k), a = b.at[c0], sm = b.ch.m, sa = sm.geometry.attributes.aS; H.C3.set([b.x + (i + .5) * C, b.y + (j + .5) * F, b.z + (k + .5) * C], n * 3); if (sa) H.S2.set([sa.array[a * 2], sa.array[a * 2 + 1]], n * 2); if (sm.instanceColor) H.m.instanceColor.array.set(sm.instanceColor.array.subarray(a * 3, a * 3 + 3), n * 3); } H.cell[n] = ctx.idx(H.b, i, j, k); H.kind[n] = kind; H.alive[n] = 1; H.ctr[n * 3] = p.x; H.ctr[n * 3 + 1] = p.y; H.ctr[n * 3 + 2] = p.z; if (key != null) { H.key.set(key, n); H.keyOf[n] = key; } (H.byCell.get(H.cell[n]) || H.byCell.set(H.cell[n], []).get(H.cell[n])).push(n); return n;
}
// where a wall panel sits on its grid, for finding the one next to it: side, plane, along, up
const wkey = (s, pl, u, v) => ((s * 128 + pl) * 1024 + u) * 1024 + v;

// the walls of one side of one block, as panels
function wall(H, s, i, j, k, kind) { const b = H.b, { C, F } = ctx, [nx, nz] = SIDES[s], x0 = b.x + i * C, y0 = b.y + j * F, z0 = b.z + k * C;
  const out = new T.Vector3(nx, 0, nz), up = new T.Vector3(0, 1, 0), along = new T.Vector3().crossVectors(up, out), pl = nx ? i + (nx > 0 ? 1 : 0) : k + (nz > 0 ? 1 : 0);
  const nu = H.nu, nv = H.nv, cx = x0 + C / 2 + nx * (C / 2 - TH / 2 - (kind === PART ? .02 : 0)), cz = z0 + C / 2 + nz * (C / 2 - TH / 2 - (kind === PART ? .02 : 0)), w = C / nu, h = F / nv;
  for (let a = 0; a < nu; a++) for (let c = 0; c < nv; c++) { const t = (a + .5) / nu - .5, gu = (nx ? k : i) * nu + (along.x + along.z > 0 ? a : nu - 1 - a), gv = j * nv + c; P_.set(cx + along.x * t * C, y0 + (c + .5) * h, cz + along.z * t * C); put(H, kind, i, j, k, gu, gv, P_, along, up, out, w + .01, h + .01, TH, kind === EXT ? wkey(s, pl, gu, gv) : null); } }
// a floor or roof, as panels
function flat(H, i, j, k, kind) { const b = H.b, { C, F } = ctx, nr = H.nr, x0 = b.x + i * C, z0 = b.z + k * C, y = b.y + j * F + (kind === ROOF ? F - .2 : .2), w = C / nr;
  for (let a = 0; a < nr; a++) for (let c = 0; c < nr; c++) { const gu = i * nr + a, gv = k * nr + c; P_.set(x0 + (a + .5) * w, y, z0 + (c + .5) * w); put(H, kind, i, j, k, gu, gv, P_, X_.set(1, 0, 0), Y_.set(0, 0, -1), Z_.set(0, 1, 0), kind === SLAB ? w - .3 : w + .01, kind === SLAB ? w - .3 : w + .01, kind === SLAB ? .55 : .4, wkey(kind === ROOF ? 4 : 5, j, gu, gv)); } }

// build a building's shell. Called once, after the map is laid out
export function hollow(b, sc) {
  const { C, F, idx, has } = ctx, city0 = !!(b.cityH && ctx.cityMat), nu = city0 ? 3 : NU, nv = city0 ? 2 : NV, nr = city0 ? 1 : NR; let n = 0; for (let j = 0; j < b.ny; j++) for (let k = 0; k < b.nz; k++) for (let i = 0; i < b.nx; i++) { if (!has(b, i, j, k)) continue; n += 1 + nr * nr; for (let s = 0; s < 4; s++) { const [a, d] = SIDES[s]; if (!has(b, i + a, j, k + d)) n += nu * nv; } if (!has(b, i, j + 1, k)) n += nr * nr; }
  const city = !!(b.cityH && ctx.cityMat), cap = n + Math.round(n * .5) + 64, g = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(g, city ? ctx.cityMat() : material(), cap), H = { b, m, n: 0, cap, city, nu, nv, nr, sty: b.hst || 0, mat: null, K: new Float32Array(cap * 4), D: new Float32Array(cap * 4), C3: city ? new Float32Array(cap * 3) : null, S2: city ? new Float32Array(cap * 2) : null, cell: new Int32Array(cap), kind: new Uint8Array(cap), alive: new Uint8Array(cap), ctr: new Float32Array(cap * 3), key: new Map(), keyOf: [], byCell: new Map(), parts: new Set() };
  { const cl = new T.Color(b.col || '#999'); for (let q = 0; q < cap; q++) m.setColorAt(q, cl); }
  b.H = H; b.hollow = 1;
  for (let j = 0; j < b.ny; j++) for (let k = 0; k < b.nz; k++) for (let i = 0; i < b.nx; i++) { if (!has(b, i, j, k)) continue;
    flat(H, i, j, k, SLAB); P_.set(b.x + i * C + .35, b.y + j * F + F / 2, b.z + k * C + .35); put(H, COL, i, j, k, 0, 0, P_, X_.set(1, 0, 0), Y_.set(0, 1, 0), Z_.set(0, 0, 1), .7, F, .7, null);
    for (let s = 0; s < 4; s++) { const [nx, nz] = SIDES[s]; if (!has(b, i + nx, j, k + nz)) wall(H, s, i, j, k, EXT); }
    if (!has(b, i, j + 1, k)) flat(H, i, j, k, ROOF); }
  H.base = H.n; for (let q = H.n; q < cap; q++) m.setMatrixAt(q, NONE); H.mat = m.instanceMatrix.array.slice(0, H.n * 16);
  g.setAttribute('aK', new T.InstancedBufferAttribute(H.K, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(H.D, 4)); if (city) { g.setAttribute('aC', new T.InstancedBufferAttribute(H.C3, 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(H.S2, 2)); }
  m.castShadow = m.receiveShadow = true; m.count = H.n; m.computeBoundingSphere(); m.frustumCulled = true; sc.add(m); return H;
}

// the pieces belonging to the blocks within reach of a place
function near(H, x, y, z, r, out = []) { const { C, F, idx } = ctx, b = H.b; out.length = 0; for (let j = Math.max(0, Math.floor((y - r - b.y) / F)); j <= Math.min(b.ny - 1, Math.floor((y + r - b.y) / F)); j++) for (let k = Math.max(0, Math.floor((z - r - b.z) / C)); k <= Math.min(b.nz - 1, Math.floor((z + r - b.z) / C)); k++) for (let i = Math.max(0, Math.floor((x - r - b.x) / C)); i <= Math.min(b.nx - 1, Math.floor((x + r - b.x) / C)); i++) { const l = H.byCell.get(idx(b, i, j, k)); if (l) for (const q of l) out.push(q); } return out; }
const NB = [];
// a piece goes; the pieces round it get torn edges where it was
function drop(H, q) { if (!H.alive[q]) return; H.alive[q] = 0; H.m.setMatrixAt(q, NONE); const key = H.keyOf[q]; if (key == null) return; const s = Math.floor(key / 1024 / 1024 / 128), rest = key - s * 128 * 1024 * 1024, pl = Math.floor(rest / 1024 / 1024), u = Math.floor(rest / 1024) % 1024, v = rest % 1024;
  for (const [du, dv, bit, back] of [[-1, 0, 2, 1], [1, 0, 1, 2], [0, -1, 8, 4], [0, 1, 4, 8]]) { const o = H.key.get(wkey(s, pl, u + du, v + dv)); if (o == null || !H.alive[o]) continue; H.D[o * 4] = (H.D[o * 4] | flip(s, bit)); } }
// on a wall the panel's own left is the grid's left or right depending on which way the side faces
// (walls facing +x or -z run their own left to right the opposite way to the grid; floors run their own bottom to top the opposite way)
const flip = (s, bit) => s >= 4 ? (bit === 4 ? 8 : bit === 8 ? 4 : bit) : bit < 4 && (s === 0 || s === 3) ? (bit === 1 ? 2 : 1) : bit;

// a blast at a place: every piece it reaches goes, the reach ragged; the wall round it is scorched. Small hits chip one panel
export function hollowHit(b, x, y, z, r, pow) { const H = b.H; if (!H) return 0; let n = 0, best = -1, bd = 1e9; const R = Math.max(r, .5), far = (R * 1.7) ** 2;
  for (const q of near(H, x, y, z, R * 1.7 + 1, NB)) { if (!H.alive[q]) continue; const dx = H.ctr[q * 3] - x, dy = H.ctr[q * 3 + 1] - y, dz = H.ctr[q * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > far) continue; const d = Math.sqrt(d2);
    if (r < 1.6) { if (d < bd && H.kind[q] !== COL) { bd = d; best = q; } continue; }
    const reach = R * (.6 + .55 * hash(q, b.x, b.z)) * (H.kind[q] === SLAB ? .7 : H.kind[q] === COL ? .45 : 1) * (pow > 8 ? 1.15 : 1); if (d < reach) { drop(H, q); n++; if (n < 8) ctx.debris(H.ctr[q * 3], H.ctr[q * 3 + 1], H.ctr[q * 3 + 2], 2, 1.1, b.col); } else H.D[q * 4 + 1] = Math.min(1, H.D[q * 4 + 1] + (1 - d / (R * 1.7)) * .7); }
  if (best >= 0 && bd < 2.4) { if (Math.random() < (r >= 1 ? .1 + pow * .05 : .025)) { drop(H, best); n++; ctx.debris(H.ctr[best * 3], H.ctr[best * 3 + 1], H.ctr[best * 3 + 2], 1, .9, b.col); } else H.D[best * 4 + 1] = Math.min(.8, H.D[best * 4 + 1] + .06); }
  H.m.instanceMatrix.needsUpdate = true; H.m.geometry.attributes.aD.needsUpdate = true; return n; }

// a block in the grid is gone: its walls and column go with it, its floor too unless there is still a storey under it,
// and the blocks beside it that still stand show their inside walls
export function hollowKill(b, i, j, k) { const H = b.H; if (!H) return; const { idx, has } = ctx, c = idx(b, i, j, k);
  for (const q of H.byCell.get(c) || []) { if (H.kind[q] === SLAB && j > 0 && has(b, i, j - 1, k)) continue; if (H.kind[q] === SLAB && j === 0) continue; drop(H, q); }
  if (j + 1 < b.ny && !has(b, i, j + 1, k)) for (const q of H.byCell.get(idx(b, i, j + 1, k)) || []) if (H.kind[q] === SLAB) drop(H, q);
  { const { C, F } = ctx, cx = b.x + (i + .5) * C, cy = b.y + (j + .5) * F, cz = b.z + (k + .5) * C; for (const q of near(H, cx, cy, cz, C, NB)) { if (!H.alive[q] || H.cell[q] === c) continue; const dx = Math.abs(H.ctr[q * 3] - cx), dy = Math.abs(H.ctr[q * 3 + 1] - cy), dz = Math.abs(H.ctr[q * 3 + 2] - cz); if (dx > C * .9 || dy > F * .85 || dz > C * .9) continue; const e = Math.max(dx / C, dy / F, dz / C); if (hash(q, i + j * 7, k) < (1.05 - e) * 1.1) drop(H, q); else H.D[q * 4 + 1] = Math.min(1, H.D[q * 4 + 1] + .5); } }
  for (let s = 0; s < 4; s++) { const [nx, nz] = SIDES[s], a = i + nx, d = k + nz; if (!has(b, a, j, d)) continue; const key = idx(b, a, j, d) * 4 + (s ^ 1); if (H.parts.has(key) || H.n + H.nu * H.nv > H.cap) continue; H.parts.add(key); const n0 = H.n; wall(H, s ^ 1, a, j, d, PART); for (let q = n0; q < H.n; q++) H.D[q * 4 + 1] = .05 + .25 * hash(q, i, k) ** 2; H.m.count = H.n; }
  H.m.instanceMatrix.needsUpdate = true; for (const a of ['aD', 'aK', 'aC', 'aS']) if (H.m.geometry.attributes[a]) H.m.geometry.attributes[a].needsUpdate = true; if (H.m.instanceColor) H.m.instanceColor.needsUpdate = true; }

// a falling lump: the pieces of those blocks go with it, drawn the same way. Returns the mesh to hang on the falling group
// copy some pieces of one mesh into a new one: their place (moved by a matrix), every value they carry, their colour
export function copyPieces(src, sel, pre) { const g = new T.BoxGeometry(1, 1, 1), m = new T.InstancedMesh(g, src.material, sel.length), t = new T.Matrix4(), c = new T.Color();
  for (const [nm, at] of Object.entries(src.geometry.attributes)) { if (!at.isInstancedBufferAttribute) continue; const w = at.itemSize, a = new Float32Array(sel.length * w); sel.forEach((q, n) => a.set(at.array.subarray(q * w, q * w + w), n * w)); g.setAttribute(nm, new T.InstancedBufferAttribute(a, w)); }
  sel.forEach((q, n) => { src.getMatrixAt(q, t); m.setMatrixAt(n, t.premultiply(pre)); if (src.instanceColor) { src.getColorAt(q, c); m.setColorAt(n, c); } }); m.castShadow = true; m.frustumCulled = false; return m; }
export function hollowLump(b, list, cx, cy, cz) { const H = b.H; if (!H) return null; const { idx } = ctx, qs = []; for (const { i, j, k } of list) for (const q of H.byCell.get(idx(b, i, j, k)) || []) if (H.alive[q]) qs.push(q); if (!qs.length) return null;
  const m = copyPieces(H.m, qs, new T.Matrix4().makeTranslation(-cx, -cy, -cz)); m.userData.loc = new Float32Array(qs.length * 3); m.userData.out = new Uint8Array(qs.length); qs.forEach((q, n) => m.userData.loc.set([H.ctr[q * 3] - cx, H.ctr[q * 3 + 1] - cy, H.ctr[q * 3 + 2] - cz], n * 3)); return m; }

// between matches: every piece back as it was, the inside walls taken down
export function hollowHeal(b) { const H = b.H; if (!H) return; H.m.instanceMatrix.array.set(H.mat); for (let q = 0; q < H.base; q++) { H.alive[q] = 1; H.D[q * 4] = 0; H.D[q * 4 + 1] = 0; }
  for (let q = H.base; q < H.n; q++) { H.alive[q] = 0; H.m.setMatrixAt(q, NONE); const l = H.byCell.get(H.cell[q]); if (l) { const at = l.indexOf(q); if (at >= 0) l.splice(at, 1); } } H.n = H.base; H.m.count = H.n; H.parts.clear();
  H.m.instanceMatrix.needsUpdate = true; H.m.geometry.attributes.aD.needsUpdate = true; }
// a building put back into the grid somewhere else (it sank): draw its shell again from scratch
export function hollowRebuild(b, sc) { const H = b.H; if (H) { sc.remove(H.m); H.m.geometry.dispose(); } b.H = null; hollow(b, sc); }
