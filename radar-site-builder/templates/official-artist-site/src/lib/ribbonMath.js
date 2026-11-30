/**
 * Pure ribbon, camera, grid-layout math and portfolio card manifest.
 * Decoupled from WebGL/DOM so every geometric invariant can be unit-tested.
 */

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);
export const out = (t) => 1 - (1 - t) ** 3;
export const span = (p, a, b) => clamp((p - a) / (b - a));

export const FOV = 35;
export const GZ = 8;
export const PH0 = -1.5;
export const PH1 = Math.PI * 2 + 1.35;

export const CARD_W = 2.1;
export const CARD_H = 1.32;
export const GAP = 0.03;
export const STEP = CARD_W + GAP;
export const NX = 28;
export const NY = 3;

export const RIB_A = 0.14;
export const RIB_B = 0.63;

/**
 * Eight portfolio cards for the 3D ribbon sweep; the first six settle into
 * the 3x2 (or 2x3 on narrow windows) grid, each linking to a highlighted section
 * of the portfolio menu.
 */
export const RIBBON_CARDS = [
  {
    id: 'live-reel',
    indexLabel: '01',
    title: 'Live Stage Reel',
    section: 'Showreel',
    to: '/media',
    kind: 'video',
    src: '/media/promo/promo-reel.mp4',
    poster: '/media/promo/image-5.jpg',
    focusY: 0.5,
  },
  {
    id: 'unshakable-ep',
    indexLabel: '02',
    title: 'Unshakable EP (2026)',
    section: 'Unshakable',
    to: '/catalog/unshakable',
    kind: 'image',
    src: '/media/promo/image-5.jpg',
    focusY: 0.77,
  },
  {
    id: 'artist-profile',
    indexLabel: '03',
    title: 'Biography & EPK',
    section: 'Artist',
    to: '/artist',
    kind: 'image',
    src: '/media/promo/image-2.jpg',
    focusY: 0.77,
  },
  {
    id: 'music-catalog',
    indexLabel: '04',
    title: 'Music Catalogue',
    section: 'Catalog',
    to: '/catalog',
    kind: 'image',
    src: '/media/promo/image-3.jpg',
    focusY: 0.78,
  },
  {
    id: 'press-archive',
    indexLabel: '05',
    title: 'Press & Interviews',
    section: 'Press',
    to: '/press',
    kind: 'image',
    src: '/media/promo/image-4.jpg',
    focusY: 0.61,
  },
  {
    id: 'connect-socials',
    indexLabel: '06',
    title: 'Socials & Booking',
    section: 'Connect',
    to: '/artist#contact',
    kind: 'image',
    src: '/media/promo/image-1.jpg',
    focusY: 0.76,
  },
  {
    id: 'matimba-session',
    indexLabel: '07',
    title: 'Matimba — Unshakable',
    section: 'Unshakable',
    to: '/catalog/unshakable',
    kind: 'image',
    src: '/media/og-chudyalmeida.jpg',
    focusY: 0.62,
  },
  {
    id: 'stage-sessions',
    indexLabel: '08',
    title: 'Stage & Sessions',
    section: 'Media',
    to: '/media',
    kind: 'video',
    src: '/media/promo/promo-reel.mp4',
    poster: '/media/promo/image-3.jpg',
    focusY: 0.5,
  },
];

/**
 * Sample a point along the 3D ribbon rail for normalised parameter t in [0, 1].
 * Near pass sits in a shallow arc ~5.4 to 7.6 units from the camera; far runs
 * extend out to 24 units behind.
 */
export function sampleRibbonPoint(t) {
  const ph = mix(PH0, PH1, t);
  const cs = Math.cos(ph);
  const u = 2 * t - 1;
  const depth = cs > 0 ? 7.6 + 16.4 * cs ** 0.9 : 7.6 + 2.2 * cs;
  const edge = 0.84 + 0.5 * span(0.14 - t, 0, 0.14) + 0.8 * span(t, 0.84, 1);
  return {
    x: edge * Math.sin(ph) * depth * 0.561,
    y: 0.5 * Math.sign(u) * Math.abs(u) ** 1.4 * depth * 0.63,
    z: -depth,
  };
}

/**
 * Below 16:9, widen vertical FOV using atan(.561 / aspect) so horizontal framing
 * stays constant and the ribbon never squashes on narrower windows.
 */
export function computeCameraFov(aspect, baseFov = FOV) {
  if (!(aspect > 0)) return baseFov;
  return aspect < 16 / 9 ? (Math.atan(0.561 / aspect) * 360) / Math.PI : baseFov;
}

export function gridDimensions(aspect) {
  const cols = aspect < 0.9 ? 2 : 3;
  const rows = aspect < 0.9 ? 3 : 2;
  return { cols, rows };
}

/**
 * Compute world-space and normalized screen-space rectangle for grid slot `i`.
 */
export function computeGridSlot(i, aspect, fovDeg = computeCameraFov(aspect)) {
  const { cols, rows } = gridDimensions(aspect);
  const tanH = Math.tan((fovDeg * Math.PI) / 360);
  const vh = 2 * GZ * tanH;
  const vw = vh * aspect;
  const gw = vw * (cols === 3 ? 0.74 : 0.88);
  const gap = gw * 0.017;
  const cw = (gw - gap * (cols - 1)) / cols;
  const ch = cw / (CARD_W / CARD_H);
  const gh = ch * rows + gap * 1.6 * (rows - 1);
  const c = i % cols;
  const r = Math.floor(i / cols);
  const x = -gw / 2 + cw / 2 + c * (cw + gap);
  const y = gh / 2 - ch / 2 - r * (ch + gap * 1.6);

  return {
    x,
    y,
    w: cw,
    h: ch,
    vw,
    vh,
    c,
    r,
    cols,
    rows,
    leftPct: ((x - cw / 2) / vw + 0.5) * 100,
    topPct: (0.5 - (y + ch / 2) / vh) * 100,
    widthPct: (cw / vw) * 100,
    heightPct: (ch / vh) * 100,
  };
}
