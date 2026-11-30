/**
 * Browser check for the motion layer's page-head reveal and row/press springs.
 *
 * This is a verification script, not a build step. It drives a real Chromium
 * against the preview server and asserts what the CSS/JS actually did, because
 * a green unit suite cannot tell you whether a title is still stuck inside its
 * mask or whether a spring ever moved.
 *
 * Usage:  node scripts/motion-check.mjs [baseUrl]
 */
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:4173';
const results = [];
let failures = 0;

function check(name, ok, detail = '') {
  results.push({ name, ok, detail });
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

const browser = await chromium.launch();

async function open(path, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    reducedMotion: opts.reduced ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle' });
  return { ctx, page, errors };
}

/* ---------------------------------------------------------------- titles -- */

for (const [path, expected] of [
  ['/catalog', 'Catalogue'],
  ['/artist', 'Chudy Almeida'],
  ['/press', 'Press'],
  ['/media', 'Media'],
  ['/catalog/unshakable', 'Unshakable'],
  ['/catalog/nobody-do-me-like-you', 'Nobody Do Me Like You'],
]) {
  const { ctx, page, errors } = await open(path);

  const title = page.locator('h1.page-head__title');
  check(`${path}: exactly one h1`, (await page.locator('h1').count()) === 1);
  check(`${path}: h1 carries the masked-reveal class`, await title.evaluate((el) => el.classList.contains('lum-title')));
  check(`${path}: title text is "${expected}"`,
    (await title.textContent()).replace(/\s+/g, ' ').trim().startsWith(expected));

  // The mask must exist and must actually clip.
  const mask = title.locator('.lum-lines__mask');
  check(`${path}: title sits in an overflow-hidden mask`, (await mask.count()) === 1
    && (await mask.evaluate((el) => getComputedStyle(el).overflow)) === 'hidden');

  // After the 900ms reveal the line must be at rest and fully opaque.
  await page.waitForTimeout(1400);
  const line = title.locator('.lum-lines__line');
  const state = await line.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { opacity: Number(cs.opacity), transform: cs.transform };
  });
  check(`${path}: title line ends fully opaque`, state.opacity === 1, `opacity ${state.opacity}`);
  check(`${path}: title line ends at rest (no residual translate)`,
    state.transform === 'none' || state.transform === 'matrix(1, 0, 0, 1, 0, 0)', state.transform);

  // The old keyframe must not also be running.
  check(`${path}: legacy title-rise keyframe is off`,
    (await title.evaluate((el) => getComputedStyle(el).animationName)) === 'none');

  check(`${path}: no console errors`, errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------------ catalogue -- */

{
  const { ctx, page, errors } = await open('/catalog');

  const rows = page.locator('li.rel[data-spring="row-catalogue"]');
  const rowCount = await rows.count();
  check('/catalog: every release row opts into the spring', rowCount > 0, `${rowCount} rows`);

  const first = rows.first();
  const before = await first.evaluate((el) => ({
    spring: getComputedStyle(el).getPropertyValue('--spring').trim(),
    bg: getComputedStyle(el).backgroundColor,
    pad: getComputedStyle(el).paddingInlineStart,
  }));

  await first.hover();
  await page.waitForTimeout(700);

  const after = await first.evaluate((el) => ({
    spring: Number(getComputedStyle(el).getPropertyValue('--spring')),
    bg: getComputedStyle(el).backgroundColor,
    pad: getComputedStyle(el).paddingInlineStart,
  }));

  check('/catalog: row spring starts at 0', Number(before.spring || 0) === 0, `--spring ${before.spring}`);
  check('/catalog: row spring reaches ~1 on hover', after.spring > 0.9, `--spring ${after.spring}`);
  check('/catalog: row fill appears on hover', after.bg !== before.bg, `${before.bg} → ${after.bg}`);
  check('/catalog: row padding shifts on hover', after.pad !== before.pad, `${before.pad} → ${after.pad}`);

  // Leaving must spring back, not snap.
  await page.mouse.move(5, 5);
  await page.waitForTimeout(700);
  const rest = await first.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--spring')));
  check('/catalog: row spring returns to ~0 on leave', rest < 0.1, `--spring ${rest}`);

  check('/catalog: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ---------------------------------------------------------------- press -- */

{
  const { ctx, page, errors } = await open('/press');

  const items = page.locator('article.press-item[data-spring="press"]');
  const count = await items.count();
  check('/press: every press item opts into the spring', count > 0, `${count} items`);

  const first = items.first();
  await first.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await first.hover();
  await page.waitForTimeout(700);

  const state = await first.evaluate((el) => ({
    spring: Number(getComputedStyle(el).getPropertyValue('--spring')),
    translate: getComputedStyle(el).translate,
  }));
  check('/press: press spring reaches ~1 on hover', state.spring > 0.9, `--spring ${state.spring}`);
  // The lift is on `translate`, not `transform`: animation.css owns transform
  // for the scroll-driven entrance, so the two must not share a property.
  check('/press: press item lifts on hover', state.translate !== 'none' && !/ 0px$/.test(state.translate), state.translate);

  check('/press: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

/* ------------------------------------------------------- reduced motion -- */

{
  const { ctx, page, errors } = await open('/catalog', { reduced: true });

  const title = page.locator('h1.page-head__title .lum-lines__line');
  const t = await title.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { opacity: Number(cs.opacity), transform: cs.transform, animation: cs.animationName };
  });
  check('reduced: title is at rest immediately', t.opacity === 1 && (t.transform === 'none' || t.transform === 'matrix(1, 0, 0, 1, 0, 0)'), JSON.stringify(t));
  check('reduced: title animation is off', t.animation === 'none', t.animation);

  const row = page.locator('li.rel[data-spring="row-catalogue"]').first();
  await row.hover();
  await page.waitForTimeout(500);
  const r = await row.evaluate((el) => ({
    transform: getComputedStyle(el).transform,
    translate: getComputedStyle(el).translate,
    bg: getComputedStyle(el).backgroundColor,
  }));
  check('reduced: row does not move on hover', r.transform === 'none' && (r.translate === 'none' || r.translate === '0px'), `${r.transform} / ${r.translate}`);
  check('reduced: row does not fill on hover', r.bg === 'rgba(0, 0, 0, 0)' || r.bg === 'transparent', r.bg);

  check('reduced: no console errors', errors.length === 0, errors.join(' | '));
  await ctx.close();
}

await browser.close();

console.log(`\n${results.length - failures}/${results.length} checks passed`);
if (failures) {
  console.error(`${failures} check(s) failed`);
  process.exit(1);
}
