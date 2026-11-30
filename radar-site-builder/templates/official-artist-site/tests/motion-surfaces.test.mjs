/**
 * Invariants for the page-head reveal and the row/press spring vocabulary.
 *
 * These are static checks on the source, not a browser run — the browser
 * behaviour is covered by scripts/motion-check.mjs. What they protect is the
 * wiring: that the pages actually use the masked title, that the rows actually
 * opt into the spring, and that the two properties the springs write are not
 * also being animated by an older rule (which is how the press lift was
 * silently dead the first time).
 *
 * Run with:  npm test
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (p) => fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

const catalog = read('src/pages/Catalog.jsx');
const artist = read('src/pages/Artist.jsx');
const press = read('src/pages/Press.jsx');
const releaseRow = read('src/components/ReleaseRow.jsx');
const kit = read('src/components/MotionKit.jsx');
const lumoraCss = read('src/styles/motion-lumora.css');
const motionCss = read('src/styles/motion.css');

test('Catalog and Artist use the masked PageTitle, not a plain h1', () => {
  for (const [name, src] of [['Catalog', catalog], ['Artist', artist]]) {
    assert.ok(src.includes('PageTitle'), `${name} must import PageTitle`);
    assert.ok(!/className="page-head__title"/.test(src), `${name} must not hand-roll the page title`);
  }
});

test('PageTitle renders the title inside an overflow-hidden mask', () => {
  assert.ok(kit.includes('export function PageTitle'));
  assert.ok(kit.includes('lum-lines__mask'));
  assert.ok(kit.includes('lum-lines__line'));
  // The accent (the site's italic period) must ride inside the same line.
  assert.ok(/accent \? <span className="serif-italic">/.test(kit));
});

test('the page title keeps its text even if the animation never runs', () => {
  // The rise is a CSS animation with `both`, so the resting state is the
  // painted state. Assert the keyframe exists and is not gated on a class.
  assert.ok(lumoraCss.includes('@keyframes lum-title-rise'));
  assert.ok(/\.lum-title \.lum-lines__line \{\s*animation: lum-title-rise/.test(lumoraCss));
  assert.ok(!/\.lum-title[^{]*\.is-in/.test(lumoraCss), 'the title must not wait for a JS class');
});

test('the legacy title-rise keyframe is switched off for masked titles', () => {
  assert.ok(/\.page-head__title\.lum-title \{\s*animation: none;/.test(lumoraCss));
});

test('every catalogue row opts into the spring vocabulary', () => {
  assert.ok(releaseRow.includes('useSpringHover(SPRINGS.serviceRowFill)'));
  assert.ok(releaseRow.includes('data-spring="row-catalogue"'));
});

test('every press item opts into the spring vocabulary', () => {
  assert.ok(press.includes('useSpringHover(SPRINGS.portfolioCard)'));
  assert.ok(press.includes('data-spring="press"'));
});

test('the row and press springs are defined in the motion layer', () => {
  assert.ok(lumoraCss.includes("[data-spring='row-catalogue']"));
  assert.ok(lumoraCss.includes("[data-spring='press']"));
});

test('the press lift uses translate, not transform', () => {
  // animation.css animates `transform` on .press-item for the scroll entrance.
  // If the spring also wrote transform, one of the two would silently lose.
  const block = lumoraCss.slice(lumoraCss.indexOf("[data-spring='press']"));
  const rule = block.slice(0, block.indexOf('}'));
  assert.ok(rule.includes('translate:'), 'the press lift must use the translate property');
  assert.ok(!/transform:/.test(rule), 'the press lift must not write transform');
});

test('the old CSS-transition hover is scoped away from spring rows', () => {
  assert.ok(motionCss.includes('.rel:not([data-spring]):hover'));
  assert.ok(motionCss.includes('.press-item:not([data-spring]):hover'));
  assert.ok(/\.rel\[data-spring\] \{\s*transition: none;/.test(motionCss));
});

test('the row and press springs resolve to rest under reduced motion', () => {
  const reduced = lumoraCss.slice(lumoraCss.indexOf('prefers-reduced-motion: reduce'));
  assert.ok(reduced.includes("[data-spring='row-catalogue']"));
  assert.ok(reduced.includes("[data-spring='press']"));
  assert.ok(reduced.includes('translate: none !important'));
});

test('the row and press springs are inert on touch', () => {
  const touch = lumoraCss.slice(lumoraCss.indexOf('@media (hover: none)'));
  assert.ok(touch.includes("[data-spring='row-catalogue']"));
  assert.ok(touch.includes("[data-spring='press']"));
});

test('the reveal hooks use the shared scroll bus, not an IntersectionObserver', () => {
  const hooks = read('src/motion/hooks.js');
  assert.ok(hooks.includes('useRevealOnce'));
  assert.ok(!hooks.includes('new IntersectionObserver'), 'a fast scroll can beat an observer and strand content');
  assert.ok(hooks.includes('onScroll(check)'));
});
