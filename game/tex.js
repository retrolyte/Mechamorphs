// The baked sheets: armour relief, wear and markings, and the ground and wall surfaces
import * as T from 'three';
import { LITE } from './lite.js';
// the sheets decode in the background (createImageBitmap) instead of on the main thread during the first frame, which was most of a second on start-up
const wait = [], L = new T.TextureLoader(), B = typeof createImageBitmap === 'function' && T.ImageBitmapLoader ? new T.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : null, load = f => { let done; wait.push(new Promise(r => done = r)); const url = new URL('./' + f + (LITE ? '_s' : '') + '.webp', import.meta.url).href; let t; if (B) { t = new T.Texture(); t.flipY = false; B.load(url, bmp => { t.image = bmp; t.needsUpdate = true; done(); }, undefined, () => { L.load(url, x => { t.image = x.image; t.flipY = true; t.needsUpdate = true; done(); }, undefined, done); }); } else t = L.load(url, done, undefined, done); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = LITE ? 2 : 8; t.colorSpace = T.NoColorSpace; return t; };
export const TX = {}; for (const k of ['armor_n', 'armor_m', 'armor_d', 'concrete', 'asphalt', 'rock', 'dirt']) TX[k] = { value: load(k) };
// bends the surface by a bump map without needing stored tangents
export const BUMP = 'vec3 bump(vec3 P,vec2 uv,vec3 N,vec2 b){vec3 a=dFdx(P),c=dFdy(P);vec2 s=dFdx(uv),t=dFdy(uv);vec3 p=cross(c,N),q=cross(N,a),X=p*s.x+q*t.x,Y=p*s.y+q*t.y;float d=max(dot(X,X),dot(Y,Y));float k=d<=0.?0.:inversesqrt(d);return normalize(N+(X*b.x+Y*b.y)*k);}';

export const ready = Promise.all(wait);

{ const C = T.ShaderChunk;
  C.skinbase_vertex = '#ifdef USE_SKINNING\nmat4 boneMatX=getBoneMatrix(skinIndex.x);\n#endif'; C.skinnormal_vertex = '#ifdef USE_SKINNING\nobjectNormal=mat3(boneMatX)*objectNormal;\n#endif'; C.skinning_vertex = '#ifdef USE_SKINNING\ntransformed=(boneMatX*vec4(transformed,1.)).xyz;\n#endif'; }
if (LITE) { const C = T.ShaderChunk;
  // soft enough shadow edges from four looks instead of seventeen
  const p = C.shadowmap_pars_fragment, a = p.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), b = p.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a); if (a > 0 && b > a) C.shadowmap_pars_fragment = p.slice(0, a) + '#if defined( SHADOWMAP_TYPE_PCF )\nvec2 tz=.75/shadowMapSize;shadow=(texture2DCompare(shadowMap,shadowCoord.xy+vec2(-tz.x,-tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(tz.x,-tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+vec2(-tz.x,tz.y),shadowCoord.z)+texture2DCompare(shadowMap,shadowCoord.xy+tz,shadowCoord.z))*.25;\n' + p.slice(b); 
  // One-pass picture: every surface finishes its own colour, so nothing has to be copied from picture to picture afterwards
  C.tonemapping_pars_fragment += '\nvec3 grade(vec3 c){c=max(c,vec3(0.))*toneMappingExposure;float l=dot(c,vec3(.2126,.7152,.0722));c*=mix(vec3(.95,.97,1.08),vec3(1.05,.99,.93),smoothstep(.02,.6,l))*.82;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);l=dot(c,vec3(.3,.6,.1));c=mix(vec3(l),c,1.14);c=mix(c,c*c*(3.-2.*c),.22);return pow(max(c,vec3(0.)),vec3(1./2.2));}';
  // a lighter highlight formula, and no sums for reflections that are always zero
  { const p = C.lights_physical_pars_fragment, k = 'BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )'; if (p.includes(k)) C.lights_physical_pars_fragment = p.replace(k, 'quickSpec( directLight.direction, geometryViewDir, geometryNormal, material )').replace('void RE_Direct_Physical(', 'vec3 quickSpec(vec3 l,vec3 v,vec3 n,PhysicalMaterial m){vec3 h=normalize(l+v);float a=m.roughness*m.roughness,a2=a*a,nh=saturate(dot(n,h)),lh=saturate(dot(l,h)),d=nh*nh*(a2-1.)+1.00001;return m.specularColor*(a2/(d*d*max(.1,lh*lh)*(m.roughness*4.+2.)))*RECIPROCAL_PI;}\nvoid RE_Direct_Physical('); const e = C.lights_fragment_end, i = e.indexOf('#if defined( RE_IndirectSpecular )'); if (i > 0) C.lights_fragment_end = e.slice(0, i); }
  C.tonemapping_fragment = ''; C.colorspace_fragment = '#ifndef TONE_MAPPING\ngl_FragColor=linearToOutputTexel(gl_FragColor);\n#endif';
  C.fog_fragment += '\n#ifdef TONE_MAPPING\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*.95,(1.-exp(-vFogDepth*.0022))*.45);\n#endif\ngl_FragColor.rgb=grade(gl_FragColor.rgb);\n#endif';
  T.ShaderMaterial.prototype.onBeforeCompile = function (s) { const f = s.fragmentShader, i = f.lastIndexOf('}'); s.fragmentShader = f.slice(0, i) + '\n#ifdef TONE_MAPPING\n' + (this.blending === T.CustomBlending ? 'gl_FragColor.rgb=grade(gl_FragColor.rgb/max(gl_FragColor.a,.02))*gl_FragColor.a;' : 'gl_FragColor.rgb=grade(gl_FragColor.rgb);') + '\n#endif\n}'; };
}
