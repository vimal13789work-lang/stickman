// सीन इंजन के चित्र बनाने का औज़ार: बनावट, ज़मीन, पेड़, घास, पत्थर, मकान। सब कोड से; पेड़ @dgreenheck/ez-tree (MIT) से।
import * as THREE from "three";
import { Tree } from "ez";
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 1; export const reseed = s => { seed = s >>> 0 || 1; };
export const R = (a = 1, b) => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); const v = ((t ^ t >>> 14) >>> 0) / 4294967296; return b === undefined ? v * a : a + v * (b - a); };
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y, s = 0, wrap = 0){ const xi = Math.floor(x), yi = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - xi), v = f(y - yi), w = n => wrap ? ((n % wrap) + wrap) % wrap : n; const a = h2(w(xi), w(yi), s), b = h2(w(xi + 1), w(yi), s), c = h2(w(xi), w(yi + 1), s), d = h2(w(xi + 1), w(yi + 1), s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export function fbm(x, y, o = 5, s = 0, wrap = 0){ let v = 0, a = .5, t = 0; for (let i = 0; i < o; i++){ v += a * noise(x, y, s + i, wrap); t += a; a *= .5; x *= 2; y *= 2; wrap *= 2; } return v / t; }
const mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export { mix, sm };
const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255];
/* fn(u, v) => [रंग1..2 का मेल k, चमक m, ऊँचाई h]; दोहराने पर जोड़ नहीं दिखता */
export function surface(colA, colB, fn, rep = [1, 1], o = {}){
  const n = o.n || 512, c = document.createElement("canvas"), b = document.createElement("canvas"); c.width = c.height = b.width = b.height = n; const cc = c.getContext("2d"), bc = b.getContext("2d"), d = cc.createImageData(n, n), e = bc.createImageData(n, n), A = rgb(colA), B = rgb(colB);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const [k, m, h] = fn(x / n, y / n), i = (y * n + x) * 4; for (let j = 0; j < 3; j++) d.data[i + j] = mix(A[j], B[j], k) * m; d.data[i + 3] = 255; e.data[i] = e.data[i + 1] = e.data[i + 2] = h * 255; e.data[i + 3] = 255; }
  cc.putImageData(d, 0, 0); bc.putImageData(e, 0, 0); const t = q => { const x = new THREE.CanvasTexture(q); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(...rep); x.anisotropy = 8; return x; }; const map = t(c), bumpMap = t(b); map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({map, bumpMap, bumpScale:o.bump ?? 2, roughness:o.rough ?? .92, metalness:o.metal || 0, side:o.side || THREE.FrontSide});
}
const F = (u, v, f, o, s) => fbm(u * f, v * f, o, s, f);
export const MAT = {
  plaster:(a, b, rep, o) => surface(a, b, (u, v) => { const n = F(u, v, 4, 6, 3), g = F(u, v, 32, 3, 9), st = sm(.55, .8, F(u, v, 3, 5, 21)); return [st * .75, .8 + n * .22 + g * .1, .4 + g * .4 + n * .2]; }, rep, {bump:1.5, ...o}),
  mud:(rep) => surface(0xb98a5c, 0x8a5f3c, (u, v) => { const n = F(u, v, 5, 6, 7), g = F(u, v, 40, 3, 5); return [n, .75 + g * .35, n * .5 + g * .5]; }, rep, {bump:3}),
  soil:(a, b, rep) => surface(a, b, (u, v) => { const n = F(u, v, 6, 6, 11), g = F(u, v, 64, 3, 5); return [sm(.3, .7, n), .72 + g * .42, n * .4 + g * .6]; }, rep, {bump:3, n:1024}),
  asphalt:rep => surface(0x55565a, 0x6f6e6c, (u, v) => { const n = F(u, v, 5, 5, 4), g = F(u, v, 128, 2, 5), cr = Math.abs(F(u, v, 5, 6, 40) - .5) < .006 ? .55 : 1; return [n, (.72 + g * .45) * cr, g * cr]; }, rep, {bump:1.6, n:1024, rough:.88}),
  brick:(a, b, rep) => surface(a, b, (u, v) => { const r = Math.floor(v * 16), x = u * 8 + (r % 2) * .5, bx = x % 1, by = v * 16 % 1, m = bx < .035 || by < .09, q = h2(Math.floor(x) % 8, r, 3), g = F(u, v, 48, 3, 5); return m ? [0, 1.05 * (.8 + g * .3), .1] : [q, .7 + g * .45, .7 + g * .3]; }, rep, {bump:4}),
  tile:rep => surface(0xa8553a, 0x7c3a28, (u, v) => { const x = u * 12 % 1, y = v * 12 % 1, q = h2(Math.floor(u * 12), Math.floor(v * 12), 6), s = Math.sin(x * Math.PI); return [q, (.45 + s * .6) * (y < .12 ? .45 : 1), s * (.4 + y * .6)]; }, rep, {bump:8}),
  thatch:rep => surface(0xb79a63, 0x7a6137, (u, v) => { const n = noise(u * 160, v * 7, 3, 0), l = v * 7 % 1; return [n * .8 + (1 - l) * .3, .5 + n * .55 + l * .15, n]; }, rep, {bump:6}),
  wood:(a, b, rep, planks = 6, o) => surface(a, b, (u, v) => { const p = Math.floor(u * planks), x = u * planks % 1, off = h2(p, 0, 7), g = fbm(u * planks * 9, v * 3 + off * 30, 4, p), r = Math.sin((g * 9 + x * 3) * 3) * .5 + .5; return [r * .55 + off * .45, (.8 + g * .3) * (x < .02 ? .35 : 1), x < .02 ? 0 : .5 + r * .2]; }, rep, {bump:1.5, rough:.55, n:1024, ...o}),
  floor:(a, b, rep, n = 4) => surface(a, b, (u, v) => { const x = u * n % 1, y = v * n % 1, m = x < .012 || y < .012, q = h2(Math.floor(u * n), Math.floor(v * n), 2), g = F(u, v, 6, 6, 8); return [m ? 1 : g * .5 + q * .15, m ? .7 : .92 + g * .1, m ? 0 : 1]; }, rep, {bump:.8, rough:.28, n:1024}),
  cloth:(a, b, rep) => surface(a, b, (u, v) => { const w = (Math.sin(u * 400) * Math.sin(v * 400)) * .5 + .5, g = F(u, v, 6, 4, 2); return [g * .6, .82 + w * .2, w]; }, rep, {bump:1, rough:1}),
  rock:(a = 0x8d877e, b = 0x5f5a53, rep = [2, 2]) => surface(a, b, (u, v) => { const n = F(u, v, 5, 7, 7), c = Math.abs(F(u, v, 6, 5, 33) - .5) * 5; return [sm(.3, .7, n), (.65 + n * .5) * (.7 + Math.min(.35, c)), n]; }, rep, {bump:6}),
  flat:(c, o = {}) => new THREE.MeshStandardMaterial({color:c, roughness:.7, ...o})
};
export const cast = m => { m.castShadow = m.receiveShadow = true; return m; };
export const box = (w, h, d, mat, x, y, z, ry = 0) => { const m = cast(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)); m.position.set(x, y + h / 2, z); m.rotation.y = ry; return m; };
export const cyl = (r1, r2, h, mat, x, y, z, n = 20) => { const m = cast(new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), mat)); m.position.set(x, y + h / 2, z); return m; };
export const soft = (w, h, d, mat, x, y, z, r = .08, ry = 0) => { // गोल किनारे वाला डिब्बा
  const g = new THREE.BoxGeometry(w, h, d, 14, 10, 14), p = g.attributes.position, v = V(), q = V(); r = Math.min(r, w / 2, h / 2, d / 2);
  for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); q.set(Math.max(-w / 2 + r, Math.min(w / 2 - r, v.x)), Math.max(-h / 2 + r, Math.min(h / 2 - r, v.y)), Math.max(-d / 2 + r, Math.min(d / 2 - r, v.z))); v.sub(q); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); v.add(q); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const m = cast(new THREE.Mesh(g, mat)); m.position.set(x, y + h / 2, z); m.rotation.y = ry; return m; };

/* ज़मीन: hgt(x, z) से ऊँचाई; पास बारीक, दूर मोटी */
export function land(mat, hgt, o = {}){ const nx = o.nx || 260, nz = o.nz || 260, W = o.w || 900, near = o.near ?? 6, far = o.far || 700, g = new THREE.BufferGeometry(), pos = [], uv = [], col = [], idx = [], k = o.uv || .25;
  for (let j = 0; j <= nz; j++){ const t = j / nz, z = near - (near + far) * Math.pow(t, 2.6); const half = 14 + (near - z) * 1.15; for (let i = 0; i <= nx; i++){ const x = (i / nx * 2 - 1) * Math.min(W, half); pos.push(x, hgt(x, z), z); uv.push(x * k, z * k); const c = o.color ? o.color(x, z, hgt(x, z)) : [1, 1, 1]; col.push(...c); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++){ const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); mat.vertexColors = true; const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; }

/* घास: मुड़ी हुई पत्तियों के गुच्छे */
export function grass(count, place, hgt, o = {}){ const blades = o.blades || 9, pos = [], nor = [], col = [], H = o.h || .13, Wd = o.wd || .009, spread = o.spread || .11;
  for (let b = 0; b < blades; b++){ const a = R(6.28), r = R(spread), x0 = Math.cos(a) * r, z0 = Math.sin(a) * r, h = H * R(.55, 1.15), dir = R(6.28), lean = h * R(.15, .75), s = 4, pt = i => { const t = i / s; return [x0 + Math.cos(dir) * lean * t * t, h * t * (1 - .12 * t), z0 + Math.sin(dir) * lean * t * t, Wd * (1 - t * .92), t]; }; const px = -Math.sin(dir), pz = Math.cos(dir);
    for (let i = 0; i < s; i++){ const A = pt(i), B = pt(i + 1), q = [[A, -1], [A, 1], [B, 1], [A, -1], [B, 1], [B, -1]]; for (const [p, sd] of q){ pos.push(p[0] + px * p[3] * sd, p[1], p[2] + pz * p[3] * sd); nor.push(px * sd * .35, 1, pz * sd * .35); const l = .5 + p[4] * .75; col.push(l, l, l * .9); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({vertexColors:true, side:THREE.DoubleSide, roughness:.75}), count), d = new THREE.Object3D(), c = new THREE.Color(); let n = 0; const cols = (o.colors || [0x5f7f2e, 0x7b9a3a, 0x4e6f28, 0x93a24c]).map(x => new THREE.Color(x));
  for (let i = 0; i < count * 4 && n < count; i++){ const p = place(); if (!p) continue; const s = (p[2] || 1) * R(.7, 1.35); d.position.set(p[0], hgt(p[0], p[1]) - .01, p[1]); d.rotation.set(0, R(6.28), 0); d.scale.set(s * (1 + Math.max(0, -p[1] - 6) * .05), s, s * (1 + Math.max(0, -p[1] - 6) * .05)); d.updateMatrix(); m.setMatrixAt(n, d.matrix); c.copy(cols[Math.floor(R(cols.length))]).lerp(cols[Math.floor(R(cols.length))], R()); m.setColorAt(n, c); n++; }
  m.count = n; m.receiveShadow = true; m.castShadow = !!o.shadow; m.frustumCulled = false; return m; }
// कैमरे के सामने वाली पट्टी में बिखेरना: पास ज़्यादा, दूर कम
export const field = (z0, z1, ok) => () => { const t = Math.pow(R(), 1.9), z = z0 + (z1 - z0) * t, x = R(-1, 1) * (3 + Math.abs(z - 8) * .85); return ok && !ok(x, z) ? null : [x, z]; };

/* पेड़: एक बार बनाकर कई जगह */
const made = new Map();
export async function tree(preset, sd, o = {}){ const key = preset + sd + JSON.stringify(o); if (made.has(key)) return made.get(key); const t = new Tree(); t.loadPreset(preset); t.options.seed = sd; if (o.tweak) o.tweak(t.options); t.generate(); const bm = t.branchesMesh, lm = t.leavesMesh; bm.geometry.computeBoundingBox(); lm.geometry.computeBoundingBox(); const top = Math.max(bm.geometry.boundingBox.max.y, lm.geometry.boundingBox.max.y); const wait = async x => { for (let i = 0; x && !x.image?.width && i < 400; i++) await new Promise(r => setTimeout(r, 25)); };
  for (const x of [bm.material.map, bm.material.normalMap, lm.material.map]) await wait(x);
  const bark = new THREE.MeshStandardMaterial({map:bm.material.map, normalMap:bm.material.normalMap, roughness:.95, color:o.bark ?? bm.material.color}); const leaf = new THREE.MeshStandardMaterial({map:lm.material.map, alphaTest:.45, side:THREE.DoubleSide, roughness:.62, color:o.leaf ?? 0xffffff}); leaf.map.colorSpace = THREE.SRGBColorSpace; leaf.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directDiffuse += diffuseColor.rgb * vec3(.10,.13,.03);"); };
  const r = {b:bm.geometry, l:lm.geometry, bark, leaf, top, bare:o.bare}; made.set(key, r); return r; }
export function plant(scene, t, list, hgt){ // list: [x, z, ऊँचाई मीटर में]
  const mk = (g, m) => { const x = new THREE.InstancedMesh(g, m, list.length); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; scene.add(x); return x; }, a = mk(t.b, t.bark), b = t.bare ? null : mk(t.l, t.leaf), d = new THREE.Object3D(), c = new THREE.Color();
  list.forEach(([x, z, h], i) => { const s = h / t.top; d.position.set(x, hgt(x, z) - .05, z); d.rotation.set(R(-.03, .03), R(6.28), R(-.03, .03)); d.scale.set(s * R(.92, 1.1), s, s * R(.92, 1.1)); d.updateMatrix(); a.setMatrixAt(i, d.matrix); if (b){ b.setMatrixAt(i, d.matrix); b.setColorAt(i, c.setRGB(R(.82, 1.08), R(.88, 1.08), R(.75, 1))); } }); }
export function rocks(scene, mat, list, hgt){ const g = new THREE.IcosahedronGeometry(1, 5), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); const n = fbm(v.x * 1.3 + 9, v.y * 1.3 + v.z * 1.7 + 9, 4, 5), f = fbm(v.x * 5 + 30, v.z * 5 + v.y * 4 + 30, 3, 8); v.multiplyScalar(.62 + n * .7 + f * .1); p.setXYZ(i, v.x, v.y * .72, v.z); } g.computeVertexNormals();
  const m = new THREE.InstancedMesh(g, mat, list.length), d = new THREE.Object3D(), c = new THREE.Color(); list.forEach(([x, z, s], i) => { d.position.set(x, hgt(x, z) + s * .18, z); d.rotation.set(R(-.3, .3), R(6.28), R(-.3, .3)); d.scale.set(s * R(.8, 1.35), s * R(.7, 1.1), s); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.setScalar(R(.8, 1.1))); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
/* पानी: आसमान की परछाईं वाला, हल्की लहरें */
export function water(y, o = {}){ const m = new THREE.MeshPhysicalMaterial({color:o.color || 0x2c5a5c, roughness:o.rough ?? .08, metalness:0, envMapIntensity:1.5, transparent:true, opacity:o.op ?? .93, ior:1.33}); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vWp;\nvoid main() {").replace("#include <project_vertex>", "#include <project_vertex>\nvWp = (modelMatrix * vec4(transformed, 1.)).xyz;"); s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vWp; float hh(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); } float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hh(i), hh(i + vec2(1, 0)), f.x), mix(hh(i + vec2(0, 1)), hh(i + vec2(1, 1)), f.x), f.y); } float wv(vec2 p){ return nn(p) * .55 + nn(p * 2.3 + 7.) * .28 + nn(p * 5.1 + 3.) * .14; }
void main() {`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      vec2 wp = vWp.xz * vec2(${(o.sx || .8).toFixed(3)}, ${(o.sz || 1.7).toFixed(3)}); float e = .06, w0 = wv(wp), dist = length(vWp - cameraPosition); vec3 wn = normalize(vec3((w0 - wv(wp + vec2(e, 0))) / e * ${(o.amp || .16).toFixed(3)}, 1., (w0 - wv(wp + vec2(0, e))) / e * ${(o.amp || .16).toFixed(3)})); wn = normalize(mix(wn, vec3(0, 1, 0), smoothstep(10., 160., dist) * .8)); normal = normalize((viewMatrix * vec4(wn, 0.)).xyz);`); };
  const g = new THREE.PlaneGeometry(o.w || 1600, o.d || 900); g.rotateX(-Math.PI / 2); const w = new THREE.Mesh(g, m); w.position.set(o.x || 0, y, o.z ?? -440); w.receiveShadow = true; return w; }
