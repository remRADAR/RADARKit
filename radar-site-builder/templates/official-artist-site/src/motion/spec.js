/**
 * Lumora motion specification — transcribed from the design prompt.
 *
 * Source: "Recreate this site as a single HTML file: Lumora — Design &
 * Engineering Studio" (getlayers.ai), read in full from
 * https://docs.google.com/document/d/18zODH9bxrWlilLO6rXseDlXFfwMIWYWqRaz-Wg-yGs8
 *
 * The prompt's own closing note scopes it: "We want this to just influence the
 * animation css (scroll, flow and interaction of the portal)". So this module
 * carries MOTION ONLY. No colour, type, layout or copy from Lumora is imported
 * here — those stay RADARSite's, per docs/DESIGN_SYSTEM.md.
 *
 * Every number below is traceable to the prompt's "Fixed parameters" section or
 * to a per-section spec. The human-readable table is docs/LUMORA_MOTION_SPECS.md
 * and tests/motion.test.mjs asserts the two agree.
 *
 * Consumed by:
 *   - src/motion/spring.js          (rAF integrator + easing functions)
 *   - src/motion/hooks.js           (React bindings)
 *   - src/styles/motion-lumora.css  (CSS custom properties)
 *   - src/components/MotionKit.jsx  (components)
 */

/**
 * The prompt's spring configs, as { tension, friction}.
 * Prompt: "Spring configs (tension/friction): header 210/26; hovers
 * (logo/menu/badges/pills) 320/18; nav-item & link lifts 320/22; social icon
 * 320/16; partner 320/20; create tile 300/18; service row fill 240/26, service
 * arrow 300/18; portfolio card 260/22 + badge 280/18; portfolio reveal 180/26;
 * create/partners/heroCard/stats-item reveal 200/24; stats panel 180/26; hero
 * card carousel 300/28; nav overlay fade 280/32; modal 260/30."
 */
export const SPRINGS = {
  // Chrome
  header: { tension: 210, friction: 26 },
  navOverlayFade: { tension: 280, friction: 32 },
  modal: { tension: 260, friction: 30 },

  // Hovers
  hover: { tension: 320, friction: 18 }, // logo, menu, badges, pills
  navLift: { tension: 320, friction: 22 }, // nav items, animated links
  socialIcon: { tension: 320, friction: 16 },
  partner: { tension: 320, friction: 20 },
  createTile: { tension: 300, friction: 18 },
  serviceRowFill: { tension: 240, friction: 26 },
  serviceArrow: { tension: 300, friction: 18 },
  portfolioCard: { tension: 260, friction: 22 },
  portfolioBadge: { tension: 280, friction: 18 },

  // Reveals
  portfolioReveal: { tension: 180, friction: 26 },
  statsPanel: { tension: 180, friction: 26 },
  reveal: { tension: 200, friction: 24 }, // create band, partners, hero card, stats items
  watermark: { tension: 120, friction: 30 },

  // Loader
  loaderExit: { tension: 220, friction: 30 },
  loaderContentFade: { tension: 260, friction: 26 },

  // Carousel
  carouselSwap: { tension: 300, friction: 28 },
};

/**
 * The prompt's own spring → curve approximations. It states these with "≈", so
 * they are recorded as approximations, not as exact equivalents.
 * Prompt: "{210,26} ≈ cubic-bezier(.22,1,.36,1) ~0.7s;
 *          {200,24} / {180,26} ≈ cubic-bezier(.16,1,.3,1) ~0.8s;
 *          {320,18} (hovers) ≈ snappy ~0.35s cubic-bezier(.2,.8,.2,1)".
 */
export const SPRING_CURVES = [
  { spring: '210/26', curve: 'cubic-bezier(.22,1,.36,1)', durationMs: 700, note: 'prompt: "~0.7s"' },
  { spring: '200/24 and 180/26', curve: 'cubic-bezier(.16,1,.3,1)', durationMs: 800, note: 'prompt: "~0.8s"' },
  { spring: '320/18', curve: 'cubic-bezier(.2,.8,.2,1)', durationMs: 350, note: 'prompt: "snappy ~0.35s"' },
];

/**
 * Named easings.
 * Prompt: "lines easeOutCubic ≈ cubic-bezier(.215,.61,.355,1) 900ms; words
 * easeOutQuart ≈ cubic-bezier(.165,.84,.44,1) 700ms"; loader "easeInOutCubic
 * (t<.5 ? 4t³ : 1-((-2t+2)³)/2)".
 */
export const EASINGS = {
  easeInOutCubic: {
    css: null, // computed in JS for the loader counter
    js: 't<.5 ? 4t^3 : 1-((-2t+2)^3)/2',
    durationMs: 1300,
    use: 'loader progress 0 → 100',
  },
  easeOutCubic: {
    css: 'cubic-bezier(0.215,0.61,0.355,1)',
    durationMs: 900,
    use: 'line reveal',
  },
  easeOutQuart: {
    css: 'cubic-bezier(0.165,0.84,0.44,1)',
    durationMs: 700,
    use: 'word reveal',
  },
};

/** Durations, in ms, exactly as the prompt states them. */
export const DURATIONS = {
  lineReveal: 900, // "easeOutCubic 900ms"
  wordReveal: 700, // "duration 700ms, easeOutQuart"
  loaderFill: 1300, // "FILL_MS = 1300ms"
  loaderProgressWidth: 100, // "transition:width .1s ease-out"
  clockTick: 1000, // "updates every 1s"
  countUpThrottle: 30, // "Throttle ~30ms"
  scrollToDisable: 50, // "after 50ms window.scrollTo(...)"
  scrollToReenable: 100, // "re-enable after 100ms"
  modalFormReset: 300, // "Reset the form ~300ms after the modal closes"
  carouselDot: 300, // "transition:all .3s"
  navItemTransition: 500, // "transition:all .5s ease-out"
  navLabelTransition: 300, // "transition .3s"
  loaderIdleFrames: 120, // "bail once idle > 120"
};

/** Stagger and delay values, in ms. */
export const STAGGERS = {
  heroLine: 120, // "lineStagger 120ms"
  footerCtaLine: 100, // "lineStagger 100ms"
  aboutWord: 35, // "wordStagger 35ms"
  createBand: 120, // "index*120ms"
  portfolioCard: 90, // "index*90ms"
  servicesRow: 80, // "index*80ms"
  statsItem: 90, // "index*90ms"
  navOverlayItem: 45, // "<index*45 + 80>ms"
  navOverlayBase: 80,
};

/** Entrance delays after the intro loader reports ready, in ms. */
export const ENTRANCE_DELAYS = {
  header: 150,
  heroEyebrow: 200,
  heroHeadline: 250,
  heroWatermark: 300,
  heroCard: 400,
  heroPartners: 550,
  heroRating: 650,
  heroCtas: 750,
  heroStatusBar: 900,
};

/** Scroll-driven parameters. */
export const SCROLL = {
  statsCountUp: {
    start: 'top bottom',
    end: 'center center',
    throttleMs: 30,
    value: 'round(progress * target)',
  },
  liquidReveal: {
    brushRadius: 143,
    decay: 0.016,
    dprCap: 2,
    idleFrames: 120,
    idleFadeRamp: 0.004,
    idleFadeCap: 0.5,
    gradientStops: [
      { at: 0, alpha: 1 },
      { at: 0.55, alpha: 0.82 },
      { at: 1, alpha: 0 },
    ],
    stepFactor: 0.3,
    maxInterpPoints: 60,
  },
};

/**
 * The motion vocabulary as a flat list — the machine-readable twin of
 * docs/LUMORA_MOTION_SPECS.md, so a test can assert the two never drift apart.
 */
export const MOTION_TABLE = [
  { id: 'header-entrance', element: 'Header', kind: 'spring', value: '210/26', timing: 'delay 150ms after ready', source: 'Header' },
  { id: 'nav-overlay-fade', element: 'NavMenu overlay', kind: 'spring', value: '280/32', timing: 'open/close fade', source: 'NavMenu' },
  { id: 'modal-panel', element: 'RequestModal panel', kind: 'spring', value: '260/30', timing: 'enter/exit', source: 'RequestModal' },
  { id: 'hover-logo-menu-badge-pill', element: 'Logo, Menu, badges, pills', kind: 'spring', value: '320/18', timing: 'hover scale 1→1.04', source: 'PillButton / Header' },
  { id: 'nav-link-lift', element: 'Nav items, AnimatedLink', kind: 'spring', value: '320/22', timing: 'hover translateY 0→-2px, opacity .8→1', source: 'Header / AnimatedLink' },
  { id: 'social-icon', element: 'Social chips', kind: 'spring', value: '320/16', timing: 'hover scale 1→1.18', source: 'About' },
  { id: 'partner', element: 'Partner names', kind: 'spring', value: '320/20', timing: 'hover translateY 0→-2px, opacity .7→1', source: 'Hero partners' },
  { id: 'create-tile', element: 'CreateBand tiles', kind: 'spring', value: '300/18', timing: 'hover scale 1→1.03', source: 'CreateBand' },
  { id: 'service-row-fill', element: 'Services row', kind: 'spring', value: '240/26', timing: 'hover fill + padding', source: 'Services' },
  { id: 'service-arrow', element: 'Services arrow badge', kind: 'spring', value: '300/18', timing: 'hover translateX 0→5px', source: 'Services' },
  { id: 'portfolio-card', element: 'Portfolio card', kind: 'spring', value: '260/22', timing: 'hover translateY 0→-8px, scale 1→1.012', source: 'Portfolio' },
  { id: 'portfolio-badge', element: 'Portfolio arrow badge', kind: 'spring', value: '280/18', timing: 'hover rotate 0→45deg, scale 1→1.08', source: 'Portfolio' },
  { id: 'portfolio-reveal', element: 'Portfolio card reveal', kind: 'spring', value: '180/26', timing: 'translateY 48px, index * 90ms', source: 'Portfolio' },
  { id: 'reveal-standard', element: 'CreateBand, partners, hero card, stats items', kind: 'spring', value: '200/24', timing: 'index * 120 / 90ms', source: 'multiple' },
  { id: 'stats-panel', element: 'Stats panel reveal', kind: 'spring', value: '180/26', timing: 'translateY 40px, scale .99→1', source: 'Stats' },
  { id: 'carousel-swap', element: 'Hero card carousel', kind: 'spring', value: '300/28', timing: 'item swap ±14px', source: 'HeroCard' },
  { id: 'watermark', element: 'Hero watermark', kind: 'spring', value: '120/30', timing: 'delay 300ms, opacity 0→0.4', source: 'Hero' },
  { id: 'loader-exit', element: 'PageLoader panel', kind: 'spring', value: '220/30', timing: 'translateY 0→-100%', source: 'PageLoader' },
  { id: 'loader-content-fade', element: 'PageLoader content', kind: 'spring', value: '260/26', timing: 'opacity 1→0, translateY 0→-12px', source: 'PageLoader' },
  { id: 'line-reveal', element: 'H1 / H2 line reveal', kind: 'easing', value: 'cubic-bezier(0.215,0.61,0.355,1)', timing: '900ms, lineStagger 120ms (hero) / 100ms (footer)', source: 'Text reveal' },
  { id: 'word-reveal', element: 'About statement', kind: 'easing', value: 'cubic-bezier(0.165,0.84,0.44,1)', timing: '700ms, wordStagger 35ms', source: 'Text reveal' },
  { id: 'loader-count', element: 'Loader counter 000→100', kind: 'easing', value: 'easeInOutCubic', timing: '1300ms', source: 'PageLoader' },
  { id: 'stats-count-up', element: 'Stats numbers', kind: 'scroll', value: 'round(progress * target)', timing: 'start "top bottom" → end "center center", throttle 30ms', source: 'Stats' },
  { id: 'liquid-reveal', element: 'Hero before/after brush', kind: 'scroll', value: 'brushRadius 143, decay 0.016, dpr cap 2', timing: 'idle 120 frames, fade ramp +0.004/frame capped 0.5', source: 'LiquidReveal' },
  { id: 'clock', element: 'Header clock', kind: 'interval', value: 'H:MMam/pm · D Month, YYYY', timing: 'every 1000ms', source: 'Header' },
];

/** Convenience: the spring config as the prompt's "tension/friction" label. */
export function springLabel({ tension, friction }) {
  return `${tension}/${friction}`;
}
