/**
 * A tiny spring integrator, replacing react-spring for this project.
 *
 * The Lumora prompt specifies its motion as react-spring configs
 * `{ tension, friction }` and asks for them to be reproduced "with plain JS — a
 * tiny rAF spring helper and/or CSS transitions — achieving the same feel".
 * This is that helper.
 *
 * Model (as the prompt states it): mass = 1,
 *   accel = tension * (target - x) - friction * v
 * integrated at dt ≈ 1/60, settling when |target - x| < 0.001 && |v| < 0.001.
 *
 * It is deliberately small and dependency-free: the site already ships a single
 * shared scroll bus, and this adds one rAF loop per animating element only while
 * that element is actually moving.
 */

const REST_DISTANCE = 0.001;
const REST_VELOCITY = 0.001;
const MAX_DT = 1 / 30; // clamp so a backgrounded tab cannot explode the integrator

/**
 * Create a spring bound to a numeric value.
 *
 * @param {object}   opts
 * @param {number}   opts.from      initial value
 * @param {number}   opts.to        target value
 * @param {number}   opts.tension   spring tension (from spec.js)
 * @param {number}   opts.friction  spring friction (from spec.js)
 * @param {(v:number)=>void} opts.onUpdate called every frame with the value
 * @param {()=>void} [opts.onRest]  called once when the spring settles
 * @returns {{ set:(v:number)=>void, stop:()=>void, get:()=>number }}
 */
export function createSpring({ from = 0, to = 0, tension, friction, onUpdate, onRest }) {
  let x = from;
  let v = 0;
  let target = to;
  let raf = 0;
  let last = 0;
  let running = false;

  const step = (now) => {
    if (!last) last = now;
    const dt = Math.min((now - last) / 1000, MAX_DT);
    last = now;

    // Semi-implicit Euler: stable at these stiffnesses and cheap.
    const accel = tension * (target - x) - friction * v;
    v += accel * dt;
    x += v * dt;

    if (Math.abs(target - x) < REST_DISTANCE && Math.abs(v) < REST_VELOCITY) {
      x = target;
      v = 0;
      running = false;
      raf = 0;
      onUpdate?.(x);
      onRest?.();
      return;
    }

    onUpdate?.(x);
    raf = requestAnimationFrame(step);
  };

  const start = () => {
    if (running) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(step);
  };

  return {
    set(next) {
      target = next;
      start();
    },
    stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    },
    get: () => x,
  };
}

/**
 * Drive a value from `from` to `to` over `duration` with an easing function.
 * Used for the loader counter and the text reveals, which the prompt specifies
 * as durations + easings rather than springs.
 */
export function tween({ from = 0, to = 1, duration, ease = (t) => t, onUpdate, onDone }) {
  let raf = 0;
  let startTime = 0;
  let cancelled = false;

  const step = (now) => {
    if (cancelled) return;
    if (!startTime) startTime = now;
    const t = Math.min(1, (now - startTime) / duration);
    onUpdate?.(from + (to - from) * ease(t));
    if (t < 1) {
      raf = requestAnimationFrame(step);
    } else {
      onDone?.();
    }
  };

  raf = requestAnimationFrame(step);

  return () => {
    cancelled = true;
    if (raf) cancelAnimationFrame(raf);
  };
}

/* ------------------------------------------------------------------ easings */

/** The prompt's loader easing, written exactly as it states it. */
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

export const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

/**
 * Cubic-bezier solver, so a curve the prompt gives as CSS can also be used from
 * JS (the count-up and the carousel need a numeric progress, not a CSS
 * transition). Newton-Raphson on x, then evaluate y.
 */
export function cubicBezier(x1, y1, x2, y2) {
  const A = (a, b) => 1 - 3 * b + 3 * a;
  const B = (a, b) => 3 * b - 6 * a;
  const C = (a) => 3 * a;

  const calc = (t, a, b) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t, a, b) => 3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);

  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i += 1) {
      const dx = calc(t, x1, x2) - x;
      const d = slope(t, x1, x2);
      if (Math.abs(dx) < 1e-6) break;
      if (Math.abs(d) < 1e-6) break;
      t -= dx / d;
    }
    return calc(t, y1, y2);
  };
}

/** The prompt's three named curves, as JS functions. */
export const curves = {
  lineReveal: cubicBezier(0.215, 0.61, 0.355, 1),
  wordReveal: cubicBezier(0.165, 0.84, 0.44, 1),
  springApprox: cubicBezier(0.22, 1, 0.36, 1),
  springApproxSoft: cubicBezier(0.16, 1, 0.3, 1),
  springApproxSnappy: cubicBezier(0.2, 0.8, 0.2, 1),
};

/** True when the reader has asked for reduced motion. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
