/* ==========================================================================
   GLSL for the hero scene
   ========================================================================== */

/* ---------------------------------------------------------------- emblem -- */
export const emblemVertex = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vObjNormal;
  varying vec2 vUv;
  varying vec2 vObjPos;
  void main() {
    vUv = uv;
    vObjNormal = normal;
    vObjPos = position.xy;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const emblemFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uLightPos;
  uniform float uOpacity;
  uniform float uSweep;
  uniform float uSweepAmt;
  uniform float uExposure;
  uniform float uEnv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vObjNormal;
  varying vec2 vUv;
  varying vec2 vObjPos;

  // Procedural studio: what the metal reflects. Mirrors the background's
  // architecture (top softbox, warm left slit, cool right slit, horizon).
  vec3 studio(vec3 r) {
    vec3 c = vec3(0.0);
    float top = smoothstep(0.2, 0.85, r.y) * smoothstep(1.05, 0.3, abs(r.x + 0.08));
    c += top * vec3(1.0, 0.95, 0.88) * 0.95;
    c += exp(-pow((r.x + 0.6) * 5.5, 2.0)) * smoothstep(-0.75, 0.35, r.y) * vec3(1.0, 0.82, 0.55) * 0.9;
    c += exp(-pow((r.x - 0.62) * 6.5, 2.0)) * smoothstep(-0.55, 0.55, r.y) * vec3(0.7, 0.8, 1.0) * 0.6;
    c += exp(-pow(r.y * 6.0, 2.0)) * vec3(0.95, 0.8, 0.55) * 0.16;
    c += smoothstep(-0.2, -0.9, r.y) * vec3(0.04, 0.06, 0.1);
    return c * uEnv;
  }

  void main() {
    // Side walls and steep bevels sample the artwork a little inside the edge
    // (and slightly blurred), so anti-aliased edge pixels never streak along them.
    float side = 1.0 - step(0.6, abs(vObjNormal.z));
    vec2 nxy = vObjNormal.xy;
    vec2 inward = dot(nxy, nxy) > 1e-8 ? -normalize(nxy) : vec2(0.0);
    vec2 uvSide = vUv + inward * vec2(0.92, 1.0) * 0.009;
    vec3 base = side > 0.5 ? texture2D(uMap, uvSide, 2.0).rgb : texture2D(uMap, vUv).rgb;
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float lum = dot(base, vec3(0.2126, 0.7152, 0.0722));
    float metal = smoothstep(0.03, 0.22, lum);
    float isCap = step(0.6, abs(vObjNormal.z));
    float isFront = step(0.0, vObjNormal.z);

    vec3 L = normalize(uLightPos - vWorldPos);
    vec3 H = normalize(L + V);
    float ndl = max(dot(N, L), 0.0);
    float ndh = max(dot(N, H), 0.0);
    float ndv = max(dot(N, V), 0.0);
    float fres = pow(1.0 - ndv, 4.0);
    vec3 R = reflect(-V, N);
    vec3 env = studio(R);

    float maxc = max(base.r, max(base.g, base.b));
    vec3 hue = base / max(maxc, 1e-3);
    // reflections take each region's own colour: navy stays navy, gold stays gold
    vec3 tint = mix(hue, vec3(0.86, 0.9, 1.0), metal * 0.25);

    // front face: the original artwork, faithfully, under a thin clear coat.
    // The face is flat, so only a tight hotspot (which trails the cursor light)
    // and a faint sheen are allowed: a broad highlight would grey out the navy.
    float hot = pow(ndh, 700.0);
    float sheen = pow(ndh, 70.0);
    vec3 capCol = base * (0.93 + 0.12 * ndl)
                + env * tint * mix(0.03, 0.12, metal)
                + sheen * tint * mix(0.012, 0.09, metal)
                + hot * mix(tint * 0.6 + 0.15, vec3(1.0, 0.96, 0.88), metal) * mix(0.35, 0.9, metal);

    // sides & bevels: polished metal in the region's own colour
    vec3 edgeBase = mix(base * 0.9 + vec3(0.004, 0.01, 0.03), base, metal);
    float spec2 = pow(ndh, 40.0);
    vec3 sideCol = edgeBase * (0.2 + 0.6 * ndl)
                 + env * tint * mix(0.35, 1.0, metal)
                 + spec2 * tint * mix(0.6, 1.4, metal)
                 + fres * mix(vec3(0.25, 0.4, 0.85), vec3(0.5, 0.62, 0.9), metal) * 0.35;

    vec3 col = mix(sideCol, capCol, isCap);
    col = mix(base * 0.22 + env * tint * 0.12, col, max(isFront, 1.0 - isCap));

    // travelling light sweep across the face (tinted, so navy never turns grey)
    float sc = dot(vObjPos, normalize(vec2(1.0, 0.62)));
    float band = exp(-pow((sc - uSweep) * 8.0, 2.0)) + 0.35 * exp(-pow((sc - uSweep + 0.12) * 22.0, 2.0));
    col += band * uSweepAmt * mix(0.08, 1.0, metal) * mix(tint * 0.8 + 0.2, vec3(1.0, 0.93, 0.8), metal);

    col *= uExposure;
    gl_FragColor = vec4(col, uOpacity);
    #include <colorspace_fragment>
  }
`;

/* ------------------------------------------------------------ background -- */
export const bgVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = position.xy * 0.5 + 0.5;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const bgFragment = /* glsl */ `
  precision highp float;
  uniform vec2 uRes;
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointerAmt;
  uniform float uIntro;
  uniform float uStreak;
  uniform vec2 uCenter;
  uniform float uScroll;
  uniform float uOctaves;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      if (float(i) >= uOctaves) break;
      v += a * noise(p);
      p = p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uRes.x / uRes.y;
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 c = uCenter * 0.5 * vec2(aspect, 1.0);
    vec2 ptr = uPointer * 0.5 * vec2(aspect, 1.0);
    float t = uTime;

    // deep navy atmosphere
    vec3 col = mix(vec3(0.010, 0.020, 0.044), vec3(0.040, 0.078, 0.150), smoothstep(-0.65, 0.75, p.y));
    float lift = 1.0 - uScroll * 0.55;

    // fluid haze
    float haze = fbm(p * 1.6 + vec2(t * 0.012, -t * 0.02));
    col += vec3(0.03, 0.055, 0.1) * (haze - 0.45) * 0.9;

    // back-glow behind the emblem (keeps the navy silhouette legible)
    vec2 dcv = (p - c) * vec2(0.8, 1.0);
    float dc = dot(dcv, dcv);
    col += vec3(0.09, 0.16, 0.29) * exp(-dc * 4.2) * 0.95 * uIntro * lift;
    col += vec3(0.20, 0.18, 0.14) * exp(-dc * 14.0) * 0.22 * uIntro * lift;

    // volumetric cone of light from above, with drifting dust
    float cx = p.x - c.x * 0.7 - ptr.x * 0.05;
    float w = 0.07 + max(0.62 - p.y, 0.0) * 0.36;
    float cone = smoothstep(1.0, 0.0, abs(cx) / w) * smoothstep(-0.62, 0.42, p.y);
    float dust = fbm(vec2(p.x * 3.4, p.y * 2.2 - t * 0.05));
    cone *= 0.45 + 0.85 * dust;
    col += vec3(0.66, 0.6, 0.48) * cone * 0.1 * uIntro * lift;

    // architectural light slits far behind (parallax with pointer)
    for (int k = 0; k < 4; k++) {
      float fk = float(k);
      float side = mod(fk, 2.0) < 1.0 ? -1.0 : 1.0;
      float sx = side * (0.36 + floor(fk / 2.0) * 0.21) * aspect - ptr.x * (0.012 + fk * 0.004);
      float vfade = smoothstep(-0.48, -0.05, p.y) * smoothstep(0.62, 0.12, p.y);
      float core = exp(-pow((p.x - sx) * 260.0, 2.0));
      float glow = exp(-pow((p.x - sx) * 18.0, 2.0));
      vec3 tint = side < 0.0 ? vec3(0.85, 0.7, 0.46) : vec3(0.6, 0.68, 0.85);
      col += tint * (core * 0.16 + glow * 0.04) * vfade * uIntro * lift;
    }

    // horizon of the floor
    float hy = c.y - 0.44;
    float hz = exp(-pow((p.y - hy) * 55.0, 2.0)) * smoothstep(0.95, 0.0, abs(p.x) / (aspect * 0.5));
    col += vec3(0.8, 0.66, 0.42) * hz * 0.07 * uIntro * lift;

    // cursor spotlight lighting the haze
    vec2 dp = (p - ptr) * vec2(1.0, 1.1);
    float spot = exp(-dot(dp, dp) * 7.5) * uPointerAmt;
    col += vec3(0.5, 0.45, 0.36) * spot * (0.04 + 0.09 * dust) * uIntro;

    // intro: a golden horizon line opening from the centre, then diagonal streaks
    float ls = exp(-pow((p.y - c.y) * 420.0, 2.0)) * smoothstep(uStreak * aspect * 0.62, uStreak * aspect * 0.62 - 0.25, abs(p.x - c.x));
    float lb = exp(-pow((p.y - c.y) * 26.0, 2.0)) * smoothstep(uStreak * aspect * 0.7, 0.0, abs(p.x - c.x)) * 0.12;
    float streakFade = sin(min(uStreak, 1.0) * 3.14159);
    col += vec3(1.0, 0.85, 0.58) * (ls * 0.9 + lb) * streakFade;
    for (int k = 0; k < 3; k++) {
      float fk = float(k);
      float prog = clamp(uStreak * 1.35 - fk * 0.17, 0.0, 1.0);
      vec2 dir = normalize(vec2(1.0, -0.62 + fk * 0.08));
      vec2 nrm = vec2(-dir.y, dir.x);
      float off = (fk - 1.0) * 0.23;
      float dist = dot(p - c, nrm) - off;
      float along = dot(p - c, dir);
      float head = mix(-aspect, aspect, prog);
      float trail = smoothstep(head - 0.9, head, along) * step(along, head);
      col += vec3(1.0, 0.86, 0.6) * exp(-pow(dist * 380.0, 2.0)) * trail * sin(prog * 3.14159) * 0.55;
    }

    // vignette
    float vig = smoothstep(1.3, 0.2, length(p * vec2(0.85, 1.15)));
    col *= mix(0.5, 1.0, vig);

    // dither against banding
    col += (hash(gl_FragCoord.xy + fract(t) * 17.0) - 0.5) * (1.6 / 255.0);
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

/* ----------------------------------------------------------------- floor -- */
export const floorVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const floorFragment = /* glsl */ `
  uniform vec2 uCenter;
  uniform float uTime;
  uniform float uRing;
  uniform float uIntro;
  uniform float uLift;
  uniform float uScale;
  varying vec3 vWorld;

  float ringLine(float r, float R, float w) {
    float fw = fwidth(r) * 1.1;
    return 1.0 - smoothstep(w, w + fw, abs(r - R));
  }

  void main() {
    vec2 q = (vWorld.xz - uCenter) / uScale;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float a01 = fract(ang / 6.28318 + 0.25);
    float drawn = step(a01, uRing);

    float rings = 0.0;
    rings += ringLine(r, 0.62, 0.0015) * 0.9;
    rings += ringLine(r, 0.98, 0.0012) * 0.55;
    rings += ringLine(r, 1.5, 0.0012) * 0.45;
    rings += ringLine(r, 2.3, 0.001) * 0.3;
    rings += ringLine(r, 3.4, 0.001) * 0.18;
    // engraved ticks on the third ring
    float ticks = step(0.94, abs(cos(ang * 36.0))) * (1.0 - smoothstep(0.0, 0.06, abs(r - 1.56)));
    float majors = step(0.995, abs(cos(ang * 6.0))) * (1.0 - smoothstep(0.0, 0.14, abs(r - 1.62)));
    rings += (ticks * 0.35 + majors * 0.5);
    // a slow glint travelling around the inner ring
    float glintA = fract(uTime * 0.045);
    float gd = abs(a01 - glintA);
    gd = min(gd, 1.0 - gd);
    float glint = exp(-gd * gd * 900.0) * ringLine(r, 0.98, 0.004);

    float fade = exp(-r * 0.5) * smoothstep(5.5, 2.0, r);
    vec3 gold = vec3(0.78, 0.62, 0.38);
    vec3 col = gold * rings * drawn * fade * 0.55 + vec3(1.0, 0.9, 0.7) * glint * 1.4 * drawn;

    // light pool + soft contact shadow under the floating emblem
    float pool = exp(-r * r * 0.85) * 0.06;
    float shadow = exp(-r * r * 5.0) * (0.55 - uLift * 1.6);
    col += vec3(0.55, 0.5, 0.42) * pool;
    float alpha = clamp(max(max(rings * drawn * fade * 0.55, glint), pool * 2.0), 0.0, 1.0) * uIntro;
    alpha = max(alpha, clamp(shadow, 0.0, 0.6) * uIntro);
    col = mix(col, vec3(0.0), clamp(shadow, 0.0, 0.6) * 0.85);
    gl_FragColor = vec4(col, alpha);
  }
`;

/* ------------------------------------------------------------------ halo -- */
export const haloFragment = /* glsl */ `
  uniform float uTime;
  uniform float uRing;
  uniform float uIntro;
  varying vec2 vUv;
  void main() {
    vec2 q = vUv * 2.0 - 1.0;
    float r = length(q);
    float ang = atan(q.y, q.x);
    float a01 = fract(-ang / 6.28318 + 0.25);
    float fw = fwidth(r) * 1.2;
    float line = 1.0 - smoothstep(0.0015, 0.0015 + fw, abs(r - 0.92));
    float line2 = (1.0 - smoothstep(0.0008, 0.0008 + fw, abs(r - 0.985))) * 0.5;
    float ticks = step(0.985, abs(cos(ang * 60.0))) * step(abs(r - 0.955), 0.018) * 0.6;
    float majors = step(0.9995, abs(cos(ang * 4.0))) * step(abs(r - 0.94), 0.045);
    float drawn = step(a01, uRing);
    // brightness varies around the ring like light catching a bezel
    float catchLight = 0.35 + 0.65 * pow(0.5 + 0.5 * cos(ang - 2.2 + sin(uTime * 0.2) * 0.4), 3.0);
    float glintA = fract(uTime * 0.06);
    float gd = abs(a01 - glintA);
    gd = min(gd, 1.0 - gd);
    float glint = exp(-gd * gd * 1600.0) * line;
    float v = (line + line2 + ticks + majors) * catchLight * drawn;
    vec3 col = vec3(0.86, 0.72, 0.48) * v * 0.55 + vec3(1.0, 0.93, 0.78) * glint * 1.6 * drawn;
    float a = clamp(v * 0.55 + glint, 0.0, 1.0) * uIntro;
    gl_FragColor = vec4(col, a);
  }
`;

export const haloVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/* ------------------------------------------------------------- particles -- */
export const particleVertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uIntro;
  uniform vec2 uPointer;
  uniform float uPointerAmt;
  uniform float uFocus;
  uniform float uScroll;
  attribute float aSeed;
  attribute float aSize;
  varying float vAlpha;
  varying float vBlur;
  varying float vWarm;
  void main() {
    vec3 p = position;
    float t = uTime * (0.025 + aSeed * 0.035);
    p.y = mod(p.y + t + uScroll * (0.6 + aSeed * 1.4) + 2.4, 4.8) - 2.4;
    p.x += sin(uTime * 0.16 + aSeed * 31.0) * 0.14;
    p.z += cos(uTime * 0.13 + aSeed * 17.0) * 0.14;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec2 ndc = clip.xy / clip.w;
    vec2 d = ndc - uPointer;
    float infl = exp(-dot(d * vec2(1.5, 1.0), d * vec2(1.5, 1.0)) * 14.0) * uPointerAmt;
    clip.xy += normalize(d + 1e-5) * infl * 0.05 * clip.w;
    gl_Position = clip;
    float depth = -mv.z;
    float blur = clamp(abs(depth - uFocus) / 3.2, 0.0, 1.0);
    vBlur = blur;
    float tw = 0.65 + 0.35 * sin(uTime * (0.8 + aSeed * 1.7) + aSeed * 40.0);
    gl_PointSize = aSize * uPixelRatio * (1.0 + blur * 6.0) * (7.0 / max(depth, 0.5));
    vAlpha = (0.3 + 0.7 * aSeed) * mix(1.0, 0.16, blur) * uIntro * tw * (1.0 + infl * 2.5);
    vWarm = step(0.28, fract(aSeed * 7.31));
  }
`;

export const particleFragment = /* glsl */ `
  varying float vAlpha;
  varying float vBlur;
  varying float vWarm;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float edge = mix(0.12, 0.48, vBlur);
    float a = smoothstep(0.5, edge * 0.5, d);
    if (vBlur > 0.35) a *= 0.7 + 0.3 * smoothstep(0.3, 0.48, d); // bokeh rim
    vec3 col = mix(vec3(0.82, 0.86, 0.95), vec3(1.0, 0.86, 0.6), vWarm);
    gl_FragColor = vec4(col * a * vAlpha, 1.0);
  }
`;
