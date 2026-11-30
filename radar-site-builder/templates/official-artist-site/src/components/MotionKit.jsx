/**
 * MotionKit — the Lumora motion vocabulary as components.
 *
 * These wrap the hooks in src/motion/hooks.js so a page can opt into a motion
 * behaviour without knowing the spring numbers. Every component degrades to the
 * resting state under `prefers-reduced-motion`, and none of them is required for
 * content to be visible: the text is always in the DOM and painted.
 *
 * Nothing here carries Lumora's colour, type or copy. The classes are the
 * `lum-*` motion classes in src/styles/motion-lumora.css, which read RADARSite
 * tokens.
 */
import { useEffect, useRef, useState } from 'react';
import {
  useSpringHover,
  useLineReveal,
  useWordReveal,
  useCountUp,
  useClock,
  useLoaderCount,
  useReduced,
} from '../motion/hooks.js';
import { SPRINGS } from '../motion/spec.js';

/**
 * Spring-driven hover. `variant` picks the transform from the stylesheet:
 * scale | scale-lg | lift | slide | slide-sm | tile | card | badge | arrow |
 * row | partner.
 */
export function SpringHover({
  as: Tag = 'span',
  variant = 'scale',
  spring = SPRINGS.hover,
  trigger = 'self',
  className = '',
  children,
  ...rest
}) {
  const { ref } = useSpringHover(spring, { trigger });
  return (
    <Tag ref={ref} data-spring={variant} className={className} {...rest}>
      {children}
    </Tag>
  );
}

/**
 * Masked line reveal. Pass the lines as an array; each rises out of its own
 * overflow-hidden mask, staggered by `stagger` (default 120ms, the prompt's hero
 * value).
 */
export function LineReveal({ lines, as: Tag = 'span', stagger, className = '', lineClassName = '' }) {
  const ref = useLineReveal({ stagger });
  return (
    <Tag ref={ref} className={`lum-lines ${className}`.trim()}>
      {lines.map((line, i) => (
        <span className="lum-lines__mask" key={i}>
          <span className={`lum-lines__line ${lineClassName}`.trim()} data-line>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * The page-head title: the prompt's masked line reveal applied to the oversized
 * page title. `children` is the title text; `accent` is an optional trailing
 * fragment (the site's italic period) rendered inside the same mask so it rises
 * with the line rather than popping in after it.
 *
 * The rise is a CSS animation, not a hook: a page head is always above the fold,
 * and motion.css rule 1 says nothing may depend on JS to become visible.
 */
export function PageTitle({ children, accent, className = '' }) {
  return (
    <h1 className={`page-head__title lum-title ${className}`.trim()}>
      <span className="lum-lines">
        <span className="lum-lines__mask">
          <span className="lum-lines__line">
            {children}
            {accent ? <span className="serif-italic">{accent}</span> : null}
          </span>
        </span>
      </span>
    </h1>
  );
}

/**
 * Word reveal. Splits a string into words and staggers them 35ms apart.
 * `emphasis` is an optional trailing fragment rendered in the muted tone, which
 * is how the prompt's About statement is built.
 */
export function WordReveal({ text, emphasis, as: Tag = 'p', stagger, className = '' }) {
  const ref = useWordReveal({ stagger });
  const words = String(text).trim().split(/\s+/);
  const tail = emphasis ? String(emphasis).trim().split(/\s+/) : [];

  return (
    <Tag ref={ref} className={`lum-words ${className}`.trim()}>
      {words.map((word, i) => (
        <span className="lum-word" data-word key={`w-${i}`}>
          {word}
          {i < words.length - 1 ? '\u00a0' : ''}
        </span>
      ))}
      {tail.map((word, i) => (
        <span className="lum-word" data-word key={`t-${i}`} style={{ color: 'var(--bone-faint)' }}>
          {word}
          {i < tail.length - 1 ? '\u00a0' : ''}
        </span>
      ))}
    </Tag>
  );
}

/**
 * Scroll-triggered count-up. Progress runs from the element's top meeting the
 * viewport bottom to its centre meeting the viewport centre, and the displayed
 * value is round(progress * target).
 */
export function CountUp({ value, suffix = '', className = '' }) {
  const { ref, display } = useCountUp(value, { suffix });
  return (
    <span ref={ref} className={`lum-stat__value ${className}`.trim()}>
      {display}
    </span>
  );
}

/** The header clock: H:MMam/pm and D Month, YYYY, ticking every second. */
export function Clock({ className = '' }) {
  const { time, date } = useClock();
  return (
    <span className={`lum-clock ${className}`.trim()} aria-label={`Local time ${time}, ${date}`}>
      <span className="lum-clock__time">{time}</span>
      <span className="lum-clock__sep" aria-hidden="true">•</span>
      <span>{date}</span>
    </span>
  );
}

/**
 * The intro loader. Opt-in only: the site's documented behaviour is a static SPA
 * with no blocking loader, so a page must ask for this explicitly. It counts
 * 000 → 100 over 1300ms, then slides up and calls `onDone`.
 */
export function IntroLoader({ tagline, onDone, brand = 'Chudy Almeida' }) {
  const reduced = useReduced();
  const [exiting, setExiting] = useState(false);
  const [gone, setGone] = useState(false);
  const doneRef = useRef(false);

  const { progress, label } = useLoaderCount({
    onDone: () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setExiting(true);
      window.setTimeout(() => {
        setGone(true);
        onDone?.();
      }, 800);
    },
  });

  useEffect(() => {
    if (reduced) {
      setGone(true);
      onDone?.();
    }
  }, [reduced, onDone]);

  if (gone) return null;

  return (
    <div className={`lum-loader${exiting ? ' is-out' : ''}`} role="status" aria-live="polite">
      <div className="lum-loader__content">
        <span className="poster" style={{ fontSize: '1.5rem' }}>{brand}</span>
        {tagline ? <p className="lum-loader__tagline">{tagline}</p> : null}
      </div>
      <div className="lum-loader__progress">
        <div className="lum-loader__track">
          <div className="lum-loader__fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="lum-loader__meta">
          <span>Loading</span>
          <span className="lum-loader__count">{label}</span>
        </div>
      </div>
    </div>
  );
}
