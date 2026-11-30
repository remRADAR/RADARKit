/**
 * React bindings for the Lumora motion spec.
 *
 * These are additive primitives. They do not replace `useReveal`, `useParallax`
 * or `usePinProgress` in src/lib/motion.js — those stay the site's scroll
 * vocabulary. What is added here is the part the Lumora prompt specifies and the
 * site did not have: spring-driven hover, a scroll-triggered count-up, a
 * word-level reveal, and the live clock.
 *
 * Every hook resolves to the RESTING state under `prefers-reduced-motion`, which
 * is the rule docs/INTERACTION_AND_MOTION.md §9 already sets for this project.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { onScroll } from '../lib/scrollBus.js';
import { createSpring, tween, easeInOutCubic, curves, prefersReducedMotion } from './spring.js';
import { SPRINGS, DURATIONS, STAGGERS, SCROLL } from './spec.js';

/** Live `prefers-reduced-motion`, matching the existing hook's contract. */
export function useReduced() {
  const [reduced, setReduced] = useState(prefersReducedMotion);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * Spring-driven hover, for the prompt's hover vocabulary.
 *
 * Returns `{ ref, bind }`. Spread `bind` onto the element; the hook writes
 * `--spring` (0 → 1) onto it every frame, and CSS decides what that means
 * (translate, scale, rotate). That keeps the transform in the stylesheet where
 * the design tokens live, and keeps the JS to one number.
 *
 * `trigger` lets a parent drive a child's spring (the prompt does this for the
 * portfolio badge and the services arrow).
 */
export function useSpringHover(config = SPRINGS.hover, { trigger = 'self' } = {}) {
  const ref = useRef(null);
  const springRef = useRef(null);
  const reduced = useReduced();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return undefined;

    const spring = createSpring({
      from: 0,
      to: 0,
      tension: config.tension,
      friction: config.friction,
      onUpdate: (v) => el.style.setProperty('--spring', v.toFixed(4)),
    });
    springRef.current = spring;

    const host = trigger === 'parent' ? el.parentElement ?? el : el;
    const on = () => spring.set(1);
    const off = () => spring.set(0);

    host.addEventListener('pointerenter', on);
    host.addEventListener('pointerleave', off);
    host.addEventListener('focusin', on);
    host.addEventListener('focusout', off);

    return () => {
      host.removeEventListener('pointerenter', on);
      host.removeEventListener('pointerleave', off);
      host.removeEventListener('focusin', on);
      host.removeEventListener('focusout', off);
      spring.stop();
    };
  }, [config.tension, config.friction, trigger, reduced]);

  return { ref, reduced };
}

/**
 * Scroll-triggered count-up, exactly as the prompt specifies it:
 * start "top bottom" → end "center center", value = round(progress * target),
 * throttled to ~30ms.
 *
 * Progress is 0 when the element's top edge meets the viewport bottom and 1 when
 * its centre meets the viewport centre.
 */
export function useCountUp(target, { suffix = '', throttleMs = SCROLL.statsCountUp.throttleMs } = {}) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  const reduced = useReduced();

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (reduced) {
      setValue(target);
      return undefined;
    }

    let lastWrite = 0;

    return onScroll(({ vh }) => {
      const now = performance.now();
      if (now - lastWrite < throttleMs) return;
      lastWrite = now;

      const rect = el.getBoundingClientRect();
      const startY = vh; // element top at viewport bottom
      const endY = vh / 2 - rect.height / 2; // element centre at viewport centre
      const span = startY - endY;
      const p = span <= 0 ? 1 : Math.min(1, Math.max(0, (startY - rect.top) / span));
      setValue(Math.round(p * target));
    });
  }, [target, throttleMs, reduced]);

  return { ref, value, display: `${value}${suffix}` };
}

/**
 * Reveal a container's children once, when it first enters the viewport.
 *
 * Deliberately a geometry check on the shared scroll bus rather than an
 * IntersectionObserver, for the reason src/components/Img.jsx documents: a fast
 * programmatic scroll or an instant `#hash` jump can beat the observer's async
 * delivery and leave the nodes permanently hidden. A container that has already
 * been carried above the viewport is revealed too, never stranded.
 */
function useRevealOnce(ref, apply, deps) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let done = false;
    let off = () => {};

    const check = () => {
      if (done) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh * 0.95 || rect.bottom <= 0) {
        done = true;
        apply();
        off();
      }
    };

    off = onScroll(check);
    check();
    return () => off();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Line reveal: each line rises out of an overflow-hidden mask, staggered.
 * The prompt's line reveal is 900ms easeOutCubic with a per-line stagger.
 */
export function useLineReveal({ stagger = STAGGERS.heroLine, duration = DURATIONS.lineReveal } = {}) {
  const ref = useRef(null);

  useRevealOnce(
    ref,
    () => {
      const el = ref.current;
      if (!el) return;
      [...el.querySelectorAll('[data-line]')].forEach((line, i) => {
        line.style.transitionDelay = `${i * stagger}ms`;
        line.style.transitionDuration = `${duration}ms`;
        line.classList.add('is-in');
      });
    },
    [stagger, duration],
  );

  return ref;
}

/**
 * Word reveal for the About statement: each word rises 24px and fades in,
 * 35ms apart, 700ms easeOutQuart.
 */
export function useWordReveal({ stagger = STAGGERS.aboutWord, duration = DURATIONS.wordReveal } = {}) {
  const ref = useRef(null);

  useRevealOnce(
    ref,
    () => {
      const el = ref.current;
      if (!el) return;
      [...el.querySelectorAll('[data-word]')].forEach((word, i) => {
        word.style.transitionDelay = `${i * stagger}ms`;
        word.style.transitionDuration = `${duration}ms`;
        word.classList.add('is-in');
      });
    },
    [stagger, duration],
  );

  return ref;
}

/**
 * The header clock. The prompt specifies `H:MMam/pm` (no leading hour zero,
 * minutes padded) and `D Month, YYYY`, ticking every second, with the fallbacks
 * `9:41am` / `12 March, 2025` until the first tick.
 */
export function useClock() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, DURATIONS.clockTick);
    return () => window.clearInterval(id);
  }, []);

  if (!now) return { time: '9:41am', date: '12 March, 2025' };

  const hours = now.getHours() % 12 || 12;
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const meridiem = now.getHours() < 12 ? 'am' : 'pm';
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  return {
    time: `${hours}:${minutes}${meridiem}`,
    date: `${now.getDate()} ${months[now.getMonth()]}, ${now.getFullYear()}`,
  };
}

/**
 * The loader counter: 000 → 100 over 1300ms with easeInOutCubic, zero-padded to
 * three digits. Returns `{ progress, label, done }`.
 */
export function useLoaderCount({ duration = DURATIONS.loaderFill, onDone } = {}) {
  const [progress, setProgress] = useState(0);
  const reduced = useReduced();
  const doneRef = useRef(false);

  useEffect(() => {
    if (reduced) {
      setProgress(100);
      if (!doneRef.current) {
        doneRef.current = true;
        onDone?.();
      }
      return undefined;
    }

    const cancel = tween({
      from: 0,
      to: 100,
      duration,
      ease: easeInOutCubic,
      onUpdate: (v) => setProgress(Math.round(v)),
      onDone: () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onDone?.();
      },
    });
    return cancel;
  }, [duration, reduced, onDone]);

  return {
    progress,
    label: String(progress).padStart(3, '0'),
    done: progress >= 100,
  };
}

/**
 * A spring-driven numeric value, for cases that need the number in JS rather
 * than in CSS (the carousel swap offset).
 */
export function useSpringValue(config, initial = 0) {
  const [value, setValue] = useState(initial);
  const springRef = useRef(null);
  const reduced = useReduced();

  useEffect(() => {
    if (reduced) return undefined;
    const spring = createSpring({
      from: initial,
      to: initial,
      tension: config.tension,
      friction: config.friction,
      onUpdate: setValue,
    });
    springRef.current = spring;
    return () => spring.stop();
  }, [config.tension, config.friction, initial, reduced]);

  const to = useCallback((next) => springRef.current?.set(next), []);
  return { value, to };
}

export { curves };
