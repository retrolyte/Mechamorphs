// The baked sheets: armour relief, wear and markings, and the ground and wall surfaces
import * as T from 'three';
import { LITE } from './lite.js';
const wait = [], L = new T.TextureLoader(), load = f => { let done; wait.push(new Promise(r => done = r)); const t = L.load(new URL('./' + f + (LITE ? '_s' : '') + '.webp', import.meta.url).href, done, undefined, done); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = LITE ? 2 : 8; t.colorSpace = T.NoColorSpace; return t; };
export const TX = {}; for (const k of ['armor_n', 'armor_m', 'armor_d', 'concrete', 'asphalt', 'rock', 'dirt']) TX[k] = { value: load(k) };
// bends the surface by a bump map without needing stored tangents
export const BUMP = 'vec3 bump(vec3 P,vec2 uv,vec3 N,vec2 b){vec3 a=dFdx(P),c=dFdy(P);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(c,N),q=cross(N,a),X=p*s.x+q*t.x,Y=p*s.y+q*t.y;float d=max(dot(X,X),dot(Y,Y));float k=d<=0.?0.:inversesqrt(d);return normalize(N+(X*b.x+Y*b.y)*k);}';

export const ready = Promise.all(wait);

if (LITE) { const C = T.ShaderChunk;
  // every mech piece follows exactly one bone, so read one, not four
  C.skinbase_vertex = '#ifdef USE_SKINNING\nmat4 boneMatX=getBoneMatrix(skinIndex.x);\n#endif'; C.skinnormal_vertex = '#ifdef USE_SKINNING\nobjectNormal=mat3(boneMatX)*objectNormal;\n#endif'; C.skinning_vertex = '#ifdef USE_SKINNING\ntransformed=(boneMatX*vec4(transformed,1.)).xyz;\n#endif';
  // soft enough shadow edges from four looks instead of seventeen
  const p = C.shadowmap_pars_fragment, a = p.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = p.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a); if (a > 0 && b > a) C.shadowmap_pars_fragment = p.slice(0, a) + '#if defined( SHADOWMAP_TYPE_PCF )\nvec2 tz=.75/shadowMapSize;shadow=(texture2DCompare(shadowMap,shadowCoord.xy+vec2(-tz.x,-tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(tz.x,-tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(-tz.x,tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+tz,shadowCoord.z))*.25;\n' + p.slice(b); }
