// आसमान: बादलों में से सच में रोशनी गुज़ारकर (volumetric)
import * as THREE from "three";
export const SKIES = {
  day1:{sun:[.45, .62, -.6], top:[.13, .33, .72], low:[.72, .84, .94], cover:.50, light:[1, .97, .9], shade:[.52, .62, .78], seed:3},
  day2:{sun:[-.5, .7, -.4], top:[.10, .29, .68], low:[.74, .85, .94], cover:.40, light:[1, .98, .93], shade:[.55, .65, .8], seed:41},
  morning:{sun:[-.62, .13, -.77], top:[.30, .47, .74], low:[1, .80, .58], cover:.46, light:[1, .80, .60], shade:[.58, .56, .68], seed:17, glow:[1, .75, .45]},
  evening1:{sun:[.42, .055, -.9], top:[.17, .22, .47], low:[.98, .60, .36], cover:.50, light:[1, .50, .25], shade:[.36, .27, .42], seed:71, glow:[1, .55, .2]},
  evening2:{sun:[-.30, .04, -.95], top:[.22, .20, .45], low:[.95, .52, .42], cover:.56, light:[1, .42, .30], shade:[.33, .24, .42], seed:97, glow:[1, .45, .25]},
  night:{sun:[.36, .235, -1], top:[.012, .022, .065], low:[.07, .11, .22], cover:.40, light:[.30, .36, .50], shade:[.035, .05, .10], seed:55, night:1},
  cloudy:{sun:[.1, .8, -.5], top:[.44, .50, .58], low:[.72, .76, .80], cover:.66, light:[.80, .83, .87], shade:[.36, .40, .47], seed:23}
};
const FRAG = `precision highp float; uniform vec3 sun, top, low, lightC, shadeC, glowC; uniform float cover, seed, night, horizon, tanV, aspect, only; varying vec2 vUv;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fb(vec3 p){ float v = 0., a = .5; for (int i = 0; i < 7; i++){ v += a * n3(p); p = p * 2.03 + 1.7; a *= .5; } return v; }
float dens(vec3 p){ float hh = (p.y - 1.5) / 1.3; if (hh < 0. || hh > 1.) return 0.; float b = fb(p * 1.25 + seed) ; float prof = smoothstep(0., .12, hh) * smoothstep(1., .35, hh); return max(0., b - (1. - cover) - (1. - prof) * .28) * 9.; }
void main(){ vec3 d = normalize(vec3((vUv.x * 2. - 1.) * tanV * aspect, (vUv.y - (1. - horizon)) * 2. * tanV, -1.)); float y = max(d.y, 0.); vec3 s = normalize(sun);
  vec3 c = mix(low, top, pow(clamp(y * 2.1, 0., 1.), .62)); float m = max(dot(d, s), 0.); c += glowC * (pow(m, 5.) * .35 + pow(m, 40.) * .5) * (1. - night); if (night < .5) c += lightC * smoothstep(.9992, .9997, m) * 6.;
  if (night > .5){ vec3 q = d * 260.; vec3 i = floor(q); float r = h3(i + 3.); float st = r > .9955 ? smoothstep(.42, .0, length(fract(q) - .5)) : 0.; c += st * (r - .9955) * 260. * vec3(.9, .95, 1.); float md = acos(clamp(m, -1., 1.)); float disc = smoothstep(.026, .0245, md); c += vec3(.55, .6, .7) * exp(-md * 11.) * .5; c = mix(c, vec3(1., .97, .88) * (.8 + .25 * fb(d * 60.)), disc); }
  float T = 1.; vec3 L = vec3(0.); if (d.y > .015){ float t0 = 1.5 / d.y, t1 = 2.8 / d.y; t1 = min(t1, t0 + 14.); const int N = 56; float dt = (t1 - t0) / float(N), t = t0 + dt * h3(vec3(gl_FragCoord.xy, 1.)); float ph = .75 + .9 * pow(m, 6.);
    for (int i = 0; i < N; i++){ vec3 p = d * t; float e = dens(p); if (e > .01){ float l = 0.; for (int j = 1; j < 6; j++) l += dens(p + s * float(j) * .13) * .13; float lit = exp(-l * 2.6); vec3 cc = mix(shadeC, lightC * ph, lit) ; float a = 1. - exp(-e * dt * 2.2); L += T * a * cc; T *= 1. - a; if (T < .01) break; } t += dt; }
    float far = smoothstep(.02, .16, d.y); L = mix(low * (1. - T), L, far); }
  c = c * T + L; c += (h3(vec3(gl_FragCoord.xy, 7.)) - .5) / 255.; gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1.)), 1.); }`;
export function skyMat(k, horizon, tanV, aspect){ const s = SKIES[k], v = a => new THREE.Vector3(...a); return new THREE.ShaderMaterial({uniforms:{sun:{value:v(s.sun)}, top:{value:v(s.top)}, low:{value:v(s.low)}, lightC:{value:v(s.light)}, shadeC:{value:v(s.shade)}, glowC:{value:v(s.glow || [.5, .5, .45])}, cover:{value:s.cover}, seed:{value:s.seed}, night:{value:s.night || 0}, horizon:{value:horizon}, tanV:{value:tanV}, aspect:{value:aspect}, only:{value:0}}, vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader:FRAG, depthTest:false, depthWrite:false}); }
