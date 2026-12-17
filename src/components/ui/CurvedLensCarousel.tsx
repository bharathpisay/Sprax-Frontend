import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowLink } from './ArrowLink';
import './curved-lens-carousel.css';

/**
 * Cards seen through a curved lens, all on one WebGL canvas: the middle card reads
 * flat, and the further a card travels from the centre, the taller and more bent it
 * grows, with a chromatic fringe at the rim. Drag, flick, arrow keys or the buttons;
 * it settles on a spring and loops. Optional autoplay holds while hovered, focused,
 * dragged or off screen. Images may be transparent: they sit on a navy glass card.
 *
 * Adapted from the "3d-curved-carousel" reference: no counter (the site shows no
 * numbers), the site's own type, and a link per slide.
 */

export type LensSlide = {
  title: string;
  /** small line above the title, e.g. a category */
  kicker?: string;
  /** one short line under the title */
  caption?: string;
  /** square or portrait image, transparent allowed */
  image: string;
  href?: string;
};

type Props = {
  slides: LensSlide[];
  /** index shown first */
  start?: number;
  /** milliseconds between slides; 0 turns autoplay off */
  autoplay?: number;
  /** how hard the lens bends the outer cards; 0 is flat */
  bend?: number;
  linkLabel?: string;
  ariaLabel?: string;
};

// #region motion
const wrap = (i: number, n: number) => (n > 0 ? ((i % n) + n) % n : 0);
/** signed distance of slide i from the scroll position, the short way round a loop of n */
const offsetOf = (i: number, pos: number, n: number) => (n > 0 ? wrap(i - pos + n / 2, n) - n / 2 : 0);
/** where a flick comes to rest: the nearest whole slide past the release, at most `max` away */
const restFor = (pos: number, velocity: number, max = 3) => Math.round(pos + Math.max(-max, Math.min(max, velocity * 0.18)));
/** one step of a critically damped spring (slides, slides/s, seconds) */
function springStep(pos: number, vel: number, target: number, dt: number, omega = 11): [number, number] {
  const a = (target - pos) * omega * omega - vel * 2 * omega;
  const v = vel + a * dt;
  return [pos + v * dt, v];
}
/** portrait cards: a smaller share of a wide stage */
function cardSize(w: number, h: number): [number, number] {
  const cw = Math.min(w < 640 ? w * 0.56 : w * 0.2, h * 0.3);
  return [Math.round(cw), Math.round(cw * 1.25)];
}
// #endregion

const VERT = `
attribute vec2 aPos;
uniform vec2 uRes; uniform vec2 uSize; uniform float uX; uniform float uBend; uniform float uVel; uniform float uIntro; uniform float uLift;
varying vec2 vUv; varying float vX;
void main(){
  vec2 p = vec2(uX + (aPos.x - .5) * uSize.x, (aPos.y - .5) * uSize.y);
  p.y -= (1. - uIntro) * uSize.y * .9;
  vec2 n = p / (uRes * .5);
  float x = clamp(n.x, -1.4, 1.4);
  n.y *= 1. + uBend * x * x;
  n.y += uVel * .05 * sin(aPos.x * 3.14159) * (aPos.y - .5);
  n.x *= 1. - .06 * uBend * x * x; n.y += uLift;
  vUv = aPos; vX = x;
  gl_Position = vec4(n, 0., 1.);
}`;

// the image is premultiplied on upload and laid over a navy card with a gold rim
const FRAG = `
precision highp float;
uniform sampler2D uTex; uniform vec2 uSize; uniform float uAspect; uniform float uVel; uniform float uIntro; uniform float uShift; uniform float uReady;
varying vec2 vUv; varying float vX;
float box(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + r; return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r; }
vec4 tap(vec2 uv){
  float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  return texture2D(uTex, clamp(uv, 0., 1.)) * inside;
}
void main(){
  vec3 gold = vec3(.80, .66, .45);
  vec3 bg = mix(vec3(.027, .051, .094), vec3(.055, .094, .157), vUv.y);
  bg += gold * .07 * max(0., 1. - length((vUv - vec2(.5, .55)) * vec2(1., 1.25)) * 1.8);
  float a = uSize.x / uSize.y; vec2 uv = vUv - .5;
  if (uAspect > a) uv.y *= uAspect / a; else uv.x *= a / uAspect;
  uv = uv / .9 + .5; uv.x += uShift;
  float ca = (.0012 + .0045 * vX * vX) * (1. + abs(uVel) * 1.2);
  vec4 r = tap(uv + vec2(ca, 0.)), g = tap(uv), b = tap(uv - vec2(ca, 0.));
  vec3 img = vec3(r.r, g.g, b.b);
  float ia = (r.a + g.a + b.a) / 3.;
  vec3 c = bg * (1. - ia * uReady) + img * uReady;
  c *= 1. - .42 * min(1., vX * vX);
  float d = box((vUv - .5) * uSize, uSize * .5, 18.);
  c += smoothstep(-6., 0., d) * gold * .32;
  c += .05 * smoothstep(.6, 1., vUv.y) * (1. - abs(vX));
  float al = smoothstep(.75, -.75, d) * uIntro;
  gl_FragColor = vec4(c * al, al);
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  return s;
}

/** a (segX × segY) grid of quads as triangles, positions 0..1 */
function grid(segX: number, segY: number) {
  const out: number[] = [];
  for (let y = 0; y < segY; y++)
    for (let x = 0; x < segX; x++) {
      const x0 = x / segX, x1 = (x + 1) / segX, y0 = y / segY, y1 = (y + 1) / segY;
      out.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  return new Float32Array(out);
}

function Chars({ text }: { text: string }) {
  let n = 0;
  return (
    <>
      {text.split(' ').map((word, w, all) => (
        <Fragment key={w}>
          <span className="clc-word">
            {word.split('').map((ch, i) => (
              <span key={i} className="clc-ch" style={{ transitionDelay: `${60 + n++ * 24}ms` }}>
                {ch}
              </span>
            ))}
          </span>
          {w < all.length - 1 ? (n++, ' ') : null}
        </Fragment>
      ))}
    </>
  );
}

/** the caption block: mounted fresh per slide, then flipped on the next frame so the letters rise */
function Copy({ slide, shown, live, linkLabel }: { slide: LensSlide; shown: boolean; live: boolean; linkLabel: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!shown) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setOn(true)));
    return () => cancelAnimationFrame(id);
  }, [shown]);
  return (
    <div className={`clc-copy${on ? ' clc-in' : ''}`} aria-live={live ? 'polite' : 'off'}>
      {slide.kicker && <span className="clc-kicker">{slide.kicker}</span>}
      <h3 className="clc-title" aria-label={slide.title}>
        <span className="clc-line" aria-hidden="true">
          <Chars text={slide.title} />
        </span>
      </h3>
      {slide.caption && <span className="clc-cap">{slide.caption}</span>}
      {slide.href && (
        <ArrowLink to={slide.href} className="clc-link" aria-label={`${linkLabel}: ${slide.title}`}>
          {linkLabel}
        </ArrowLink>
      )}
    </div>
  );
}

export function CurvedLensCarousel({ slides, start = 0, autoplay = 0, bend = 0.55, linkLabel = 'Explore', ariaLabel = 'Carousel' }: Props) {
  const n = slides.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(wrap(start, n));
  const [shown, setShown] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const api = useRef({ go: (_dir: number) => {} });

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root || n === 0) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: true, alpha: true });
    const fail = () => {
      setNoGL(true);
      setShown(true);
    };
    if (!gl) return fail();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('curved-lens-carousel: ' + gl.getProgramInfoLog(prog));
      return fail();
    }
    gl.useProgram(prog);
    const mesh = grid(36, 12);
    const buf = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u: Record<string, WebGLUniformLocation | null> = {};
    for (const k of ['uRes', 'uSize', 'uX', 'uBend', 'uVel', 'uIntro', 'uTex', 'uAspect', 'uShift', 'uReady', 'uLift']) u[k] = gl.getUniformLocation(prog, k);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    let disposed = false;
    const tex = slides.map(() => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
      for (const [p, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, p, v);
      return { t, aspect: 1, ready: false };
    });
    // images load the first time the stage comes into view
    let loading = false;
    const loadImages = () => {
      if (loading) return;
      loading = true;
      slides.forEach((s, i) => {
        const img = new Image();
        if (!s.image.startsWith('data:')) img.crossOrigin = 'anonymous';
        img.decoding = 'async';
        img.onload = () => {
          if (disposed) return;
          gl.bindTexture(gl.TEXTURE_2D, tex[i].t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          tex[i].aspect = img.naturalWidth / img.naturalHeight;
          tex[i].ready = true;
          kick();
        };
        img.src = s.image;
      });
    };

    // stage size is measured on resize only; the frame loop reads these numbers
    let W = 1, H = 1, cw = 1, ch = 1, gap = 1;
    let pos = wrap(start, n), vel = 0, target = pos;
    let intro = reduced.matches ? 1 : 0;
    let introStart = -1;
    let dragging = false, dragX = 0, dragPos = 0, lastX = 0, lastT = 0, flick = 0;
    let raf = 0, last = 0, visible = false, current = pos;
    let hovered = false, idleSince = performance.now();

    const resize = (w: number, h: number) => {
      W = Math.max(1, w);
      H = Math.max(1, h);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      [cw, ch] = cardSize(W, H);
      gap = cw * 0.14;
      gl.viewport(0, 0, canvas.width, canvas.height);
      kick();
    };

    const draw = () => {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(u.uRes, W, H);
      gl.uniform2f(u.uSize, cw, ch);
      gl.uniform1f(u.uBend, bend);
      gl.uniform1f(u.uVel, reduced.matches ? 0 : Math.max(-1, Math.min(1, vel * 0.12)));
      gl.uniform1f(u.uLift, W < 640 ? 0.3 : 0.24);
      const step = cw + gap;
      for (let i = 0; i < n; i++) {
        const d = offsetOf(i, pos, n);
        const x = d * step;
        if (Math.abs(x) > W * 0.5 + step * 1.5) continue;
        const t = Math.max(0, Math.min(1, (intro - Math.abs(d) * 0.12) / 0.6));
        gl.bindTexture(gl.TEXTURE_2D, tex[i].t);
        gl.uniform1f(u.uX, x);
        gl.uniform1f(u.uIntro, 1 - Math.pow(1 - t, 3));
        gl.uniform1f(u.uAspect, tex[i].aspect);
        gl.uniform1f(u.uReady, tex[i].ready ? 1 : 0);
        gl.uniform1f(u.uShift, Math.max(-0.05, Math.min(0.05, -d * 0.035)));
        gl.drawArrays(gl.TRIANGLES, 0, mesh.length / 2);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (intro < 1) {
        if (introStart < 0) introStart = now;
        intro = Math.min(1, (now - introStart) / 1650);
      }
      if (!dragging) {
        if (reduced.matches) {
          pos = target;
          vel = 0;
        } else [pos, vel] = springStep(pos, vel, target, dt);
      }
      const idx = wrap(Math.round(pos), n);
      if (idx !== current) {
        current = idx;
        setIndex(idx);
      }
      draw();
      const settled = !dragging && Math.abs(target - pos) < 0.0005 && Math.abs(vel) < 0.001 && intro >= 1;
      if (settled) {
        pos = target;
        draw();
        last = 0;
      } else if (visible) raf = requestAnimationFrame(frame);
    };

    function kick() {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
    }

    api.current.go = (dir: number) => {
      target = Math.round(target) + dir;
      idleSince = performance.now();
      kick();
    };

    // autoplay: advance once the stage has been left alone for a full interval
    const timer =
      autoplay > 0
        ? window.setInterval(() => {
            const focused = root.matches(':focus-visible') || !!root.querySelector(':focus-visible');
            if (reduced.matches || !visible || hovered || dragging || focused || document.hidden) {
              idleSince = performance.now();
              return;
            }
            if (performance.now() - idleSince >= autoplay) api.current.go(1);
          }, 250)
        : 0;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      dragX = lastX = e.clientX;
      lastT = e.timeStamp;
      dragPos = pos;
      flick = 0;
      canvas.setPointerCapture(e.pointerId);
      kick();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const step = cw + gap;
      const dts = Math.max(1, e.timeStamp - lastT) / 1000;
      flick = flick * 0.6 + (-(e.clientX - lastX) / step / dts) * 0.4;
      vel = flick;
      lastX = e.clientX;
      lastT = e.timeStamp;
      pos = dragPos - (e.clientX - dragX) / step;
      kick();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      target = restFor(pos, flick);
      vel = flick;
      idleSince = performance.now();
      kick();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') api.current.go(1);
      else if (e.key === 'ArrowLeft') api.current.go(-1);
      else return;
      e.preventDefault();
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hovered = true;
      setEngaged(true);
    };
    const onLeave = () => {
      hovered = false;
      idleSince = performance.now();
      setEngaged(false);
    };
    const onMotion = () => kick();

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    root.addEventListener('keydown', onKey);
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);
    reduced.addEventListener('change', onMotion);

    const ro = new ResizeObserver(([entry]) => resize(entry.contentRect.width, entry.contentRect.height));
    ro.observe(root);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        loadImages();
        setShown(true);
        idleSince = performance.now();
        kick();
      }
    });
    io.observe(root);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearInterval(timer);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      root.removeEventListener('keydown', onKey);
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointerleave', onLeave);
      reduced.removeEventListener('change', onMotion);
      for (const t of tex) gl.deleteTexture(t.t);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [n, slides, bend, start, autoplay]);

  const slide = slides[index] ?? slides[0];
  if (!slide) return null;

  return (
    <div
      ref={rootRef}
      className="clc-root"
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      onFocus={() => setEngaged(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setEngaged(false)}
    >
      <div className="clc-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="clc-canvas" aria-hidden="true" />
      {noGL && <img className="clc-fallback" src={slide.image} alt="" />}
      <span className="clc-hint" aria-hidden="true">
        Drag to explore
      </span>
      <Copy key={index} slide={slide} shown={shown} live={engaged} linkLabel={linkLabel} />
      <div className="clc-btns">
        <button type="button" className="clc-btn" aria-label="Previous" onClick={() => api.current.go(-1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className="clc-btn" aria-label="Next" onClick={() => api.current.go(1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
