import { Fragment, useEffect, useRef, useState } from 'react';
import { EmblemFallback, type EmblemFallbackHandle } from '../../../shared/emblem/EmblemFallback';
import { DunsBadge } from './DunsBadge';
import { Manifesto } from './Manifesto';
import { gsap, ScrollTrigger } from '../../../shared/lib/gsap';
import { getDeviceProfile } from '../../../shared/lib/device';
import { HOME_COPY, HOME_EMBLEM, HOME_LINE, HOME_PATIENCE, introLeft } from '../../../shared/lib/intro';
import { opensOnHero } from '../../../shared/layout/PageTransition';
import type { HeroExperience } from './webgl/HeroExperience';
import { COMPANY } from '../../../shared/content/company';
import './hero.css';

const TITLE = ['SPRAX', 'GLOBAL'];
let liveStages = 0;

/**
 * The home "stage": the fixed WebGL emblem, the hero copy and the manifesto that
 * the emblem travels alongside. Owns the cinematic opening.
 */
export function HomeStage() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<EmblemFallbackHandle>(null);
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const wrap = wrapRef.current!;
    const hero = heroRef.current!;
    const canvas = canvasRef.current!;
    const stage = stageRef.current!;
    const profile = getDeviceProfile();
    // reloaded further down the page, the veil (IntroVeil) is the whole opening
    const introPending = html.getAttribute('data-intro') === 'pending' && opensOnHero();
    let exp: HeroExperience | null = null;
    let disposed = false;
    let introDone = !introPending;
    let cssStarted = false;
    let textTl: gsap.core.Timeline | null = null;
    let failTimer = 0;
    const ctx = gsap.context(() => {}, wrap);
    liveStages += 1;

    /* ---- hero copy choreography ---------------------------------------- */
    /** the copy arrives over `seconds`; the times below are relative to a 2.15s original */
    const textTimeline = (delay: number, seconds: number) =>
      ctx.add(() => {
        const d = seconds / 2.15;
        const tl = gsap.timeline({ delay });
        tl.fromTo(
          '.hero__char',
          { yPercent: 115, opacity: 0, filter: 'blur(10px)' },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 1.35 * d, ease: 'expo.out', stagger: 0.05 * d },
        )
          .fromTo('.hero__rule', { scaleX: 0 }, { scaleX: 1, duration: 1.3 * d, ease: 'expo.inOut' }, 0.35 * d)
          .fromTo(
            '.hero__tagline-text',
            { opacity: 0, '--track-boost': '0.3em' },
            { opacity: 1, '--track-boost': '0em', duration: 1.6 * d, ease: 'expo.out' },
            0.55 * d,
          )
          .fromTo(
            '.duns-badge__in',
            { opacity: 0, x: 90 },
            { opacity: 1, x: 0, duration: 1.4 * d, ease: 'expo.out' },
            0.6 * d,
          )
          .fromTo('.hero__meta', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.1 * d, ease: 'power3.out', stagger: 0.12 * d }, 0.9 * d);
        return tl;
      });
    /** in the opening, the copy follows the emblem */
    const introText = () => textTimeline(HOME_EMBLEM, HOME_COPY);

    const endIntro = () => {
      if (introDone) return;
      introDone = true;
      window.clearTimeout(failTimer);
      html.removeAttribute('data-intro');
      removeSkipListeners();
    };

    const skip = () => {
      if (introDone) return;
      exp?.finishIntro();
      // skipped during the gold line, the copy has no timeline yet
      (textTl ??= introText()).progress(1);
      hero.classList.remove('is-css-intro');
      endIntro();
    };
    const onKey = (e: KeyboardEvent) => {
      if (['Escape', 'ArrowDown', 'PageDown', ' ', 'End'].includes(e.key)) skip();
    };
    const removeSkipListeners = () => {
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', onKey);
    };
    if (introPending) {
      window.addEventListener('wheel', skip, { passive: true });
      window.addEventListener('touchmove', skip, { passive: true });
      window.addEventListener('keydown', onKey);
    }

    /** opening without WebGL: the CSS emblem rises out of the dark */
    const cssIntro = () => {
      if (cssStarted) return;
      cssStarted = true;
      html.setAttribute('data-intro', 'playing');
      hero.classList.add('is-css-intro');
      textTl = introText();
      window.clearTimeout(failTimer);
      failTimer = window.setTimeout(() => {
        hero.classList.remove('is-css-intro');
        endIntro();
      }, HOME_EMBLEM * 1000);
    };

    /* ---- WebGL boot ------------------------------------------------------ */
    const boot = async () => {
      if (profile.webgl !== 'webgl2') throw new Error('webgl2 unavailable');
      const mod = await import('./webgl/HeroExperience');
      if (disposed) return;
      exp = new mod.HeroExperience(canvas, stage, {
        quality: profile.quality,
        reducedMotion: profile.reducedMotion,
        finePointer: profile.finePointer,
        dpr: profile.dpr,
      });
      await exp.init();
      // a fast load still gets its moment of the gold line
      if (introPending) await new Promise((r) => setTimeout(r, introLeft(HOME_LINE, 0) * 1000));
      if (disposed) {
        exp.dispose();
        return;
      }
      if (introPending && (introDone || cssStarted)) {
        // the opening already ran (or is running) in CSS after a slow load: just settle in
        exp.playSettle();
      } else if (introPending) {
        window.clearTimeout(failTimer);
        exp.prepareIntro();
        html.setAttribute('data-intro', 'playing');
        exp.playIntro(HOME_EMBLEM, endIntro);
        textTl = introText();
      } else {
        exp.playSettle();
        textTl = textTimeline(0.25, 1.5);
      }
      exp.setActive(true);
      setWebgl(true);
      fallbackRef.current?.stop();
      bindScroll();
    };

    /* ---- scroll + visibility -------------------------------------------- */
    let st: ScrollTrigger | null = null;
    let io: IntersectionObserver | null = null;
    const bindScroll = () => {
      st = ScrollTrigger.create({
        trigger: wrap,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => exp?.setScroll(self.progress),
      });
      exp?.setScroll(st.progress);
      io = new IntersectionObserver(
        ([e]) => {
          const on = e.isIntersecting && !document.hidden;
          exp?.setActive(on);
          canvasWrapRef.current?.classList.toggle('is-off', !e.isIntersecting);
        },
        { rootMargin: '0px' },
      );
      io.observe(wrap);
    };
    const onVis = () => {
      if (!exp) return;
      if (document.hidden) exp.setActive(false);
      else {
        const r = wrap.getBoundingClientRect();
        exp.setActive(r.bottom > 0 && r.top < window.innerHeight);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    let raf = 0;
    const onResize = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => exp?.resize());
    };
    window.addEventListener('resize', onResize);

    // hero copy drifts away as the emblem begins its journey
    ctx.add(() => {
      gsap.to(copyRef.current, {
        opacity: 0,
        y: -70,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: '45% top', scrub: true },
      });
      gsap.to(['.hero__meta-wrap', '.duns-badge'], {
        // autoAlpha: once gone, the seal must not take clicks
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: '20% top', scrub: true },
      });
    });

    if (introPending) {
      // never hold the visitor: if WebGL is slow or missing, open with CSS
      failTimer = window.setTimeout(() => {
        if (html.getAttribute('data-intro') === 'pending') cssIntro();
      }, HOME_PATIENCE * 1000);
    }

    boot().catch(() => {
      if (disposed) return;
      if (introPending && !introDone) {
        window.clearTimeout(failTimer);
        cssIntro();
      } else if (!introPending) textTl = textTimeline(0.25, 1.5);
    });

    return () => {
      disposed = true;
      window.clearTimeout(failTimer);
      removeSkipListeners();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
      st?.kill();
      io?.disconnect();
      ctx.revert();
      exp?.dispose();
      liveStages -= 1;
      if (!introDone) {
        if (html.getAttribute('data-intro') === 'pending') {
          // possibly StrictMode's rehearsal unmount: leave the opening to the next mount,
          // but never leave the page stuck in its pre-intro state
          window.setTimeout(() => {
            if (liveStages === 0 && html.getAttribute('data-intro') === 'pending') html.removeAttribute('data-intro');
          }, 80);
        } else endIntro();
      }
    };
  }, []);

  return (
    <div className="home-stage" ref={wrapRef}>
      <div className={`hero-canvas${webgl ? ' is-live' : ''}`} ref={canvasWrapRef} aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>

      <section className="hero" ref={heroRef} aria-labelledby="hero-title">
        <div className="hero__stage" ref={stageRef} role="img" aria-label="The SPRAX GLOBAL emblem — a folded ribbon of navy, gold and silver">
          <EmblemFallback ref={fallbackRef} hidden={webgl} />
        </div>

        <div className="hero__copy" ref={copyRef}>
          <h1 id="hero-title" className="hero__title" aria-label={COMPANY.name}>
            {TITLE.map((word, w) => (
              <Fragment key={word}>
                {/* whitespace between flex items is not rendered, but keeps the text readable to crawlers */}
                {w > 0 && ' '}
                <span className="hero__word" aria-hidden="true">
                  {word.split('').map((ch, i) => (
                    <span className="hero__char" key={i}>
                      {ch}
                    </span>
                  ))}
                </span>
              </Fragment>
            ))}
          </h1>
          <p className="hero__tagline">
            <span className="hero__rule" aria-hidden="true" />
            <span className="hero__tagline-text">{COMPANY.tagline}</span>
            <span className="hero__rule" aria-hidden="true" />
          </p>
        </div>

        <DunsBadge />

        <div className="hero__meta-wrap">
          <div className="hero__meta hero__meta--left">
            <span className="hero__scroll" aria-hidden="true">
              <span />
            </span>
            <span className="t-label">Scroll to explore</span>
          </div>
          <div className="hero__meta hero__meta--right">
            <span className="t-label hero__hint-fine">Move to illuminate</span>
            <span className="hero__hint-dot" aria-hidden="true" />
          </div>
        </div>
      </section>

      <Manifesto />
    </div>
  );
}
