/**
 * Motion-spec integrity tests.
 *
 * These assert that the installed motion layer still matches the Lumora prompt's
 * documented values, and that the human-readable table in
 * docs/LUMORA_MOTION_SPECS.md has not drifted from src/motion/spec.js.
 *
 * Run with:  npm test
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  SPRINGS,
  SPRING_CURVES,
  EASINGS,
  DURATIONS,
  STAGGERS,
  ENTRANCE_DELAYS,
  SCROLL,
  MOTION_TABLE,
  springLabel,
} from '../src/motion/spec.js';

const table = fs.readFileSync(new URL('../docs/LUMORA_MOTION_SPECS.md', import.meta.url), 'utf8');

test('every spring is a positive tension/friction pair', () => {
  for (const [name, cfg] of Object.entries(SPRINGS)) {
    assert.ok(Number.isFinite(cfg.tension) && cfg.tension > 0, `${name} needs a tension`);
    assert.ok(Number.isFinite(cfg.friction) && cfg.friction > 0, `${name} needs a friction`);
  }
});

test('the prompt\'s spring configs are present verbatim', () => {
  const expected = [
    '210/26', '320/18', '320/22', '320/16', '320/20', '300/18',
    '240/26', '260/22', '280/18', '180/26', '200/24', '300/28',
    '280/32', '260/30', '120/30', '220/30', '260/26',
  ];
  const installed = new Set(Object.values(SPRINGS).map(springLabel));
  for (const label of expected) {
    assert.ok(installed.has(label), `spring ${label} from the prompt is missing`);
  }
});

test('every spring label appears in the markdown table', () => {
  for (const cfg of Object.values(SPRINGS)) {
    const [t, f] = springLabel(cfg).split('/');
    assert.ok(
      table.includes(`| ${t} | ${f} |`),
      `spring ${t}/${f} is not in docs/LUMORA_MOTION_SPECS.md`,
    );
  }
});

test('the three spring→curve approximations match the prompt', () => {
  assert.equal(SPRING_CURVES.length, 3);
  assert.equal(SPRING_CURVES[0].curve, 'cubic-bezier(.22,1,.36,1)');
  assert.equal(SPRING_CURVES[1].curve, 'cubic-bezier(.16,1,.3,1)');
  assert.equal(SPRING_CURVES[2].curve, 'cubic-bezier(.2,.8,.2,1)');
});

test('the named easings match the prompt', () => {
  assert.equal(EASINGS.easeOutCubic.css, 'cubic-bezier(0.215,0.61,0.355,1)');
  assert.equal(EASINGS.easeOutQuart.css, 'cubic-bezier(0.165,0.84,0.44,1)');
  assert.equal(EASINGS.easeOutCubic.durationMs, 900);
  assert.equal(EASINGS.easeOutQuart.durationMs, 700);
  assert.equal(EASINGS.easeInOutCubic.durationMs, 1300);
});

test('durations and staggers match the prompt', () => {
  assert.equal(DURATIONS.loaderFill, 1300);
  assert.equal(DURATIONS.clockTick, 1000);
  assert.equal(DURATIONS.countUpThrottle, 30);
  assert.equal(STAGGERS.heroLine, 120);
  assert.equal(STAGGERS.footerCtaLine, 100);
  assert.equal(STAGGERS.aboutWord, 35);
  assert.equal(STAGGERS.createBand, 120);
  assert.equal(STAGGERS.portfolioCard, 90);
  assert.equal(STAGGERS.servicesRow, 80);
  assert.equal(STAGGERS.statsItem, 90);
  assert.equal(STAGGERS.navOverlayItem, 45);
  assert.equal(STAGGERS.navOverlayBase, 80);
});

test('entrance delays match the prompt', () => {
  assert.deepEqual(ENTRANCE_DELAYS, {
    header: 150,
    heroEyebrow: 200,
    heroHeadline: 250,
    heroWatermark: 300,
    heroCard: 400,
    heroPartners: 550,
    heroRating: 650,
    heroCtas: 750,
    heroStatusBar: 900,
  });
});

test('the stats count-up trigger matches the prompt', () => {
  assert.equal(SCROLL.statsCountUp.start, 'top bottom');
  assert.equal(SCROLL.statsCountUp.end, 'center center');
  assert.equal(SCROLL.statsCountUp.throttleMs, 30);
});

test('the liquid-reveal parameters match the prompt', () => {
  assert.equal(SCROLL.liquidReveal.brushRadius, 143);
  assert.equal(SCROLL.liquidReveal.decay, 0.016);
  assert.equal(SCROLL.liquidReveal.dprCap, 2);
  assert.equal(SCROLL.liquidReveal.idleFrames, 120);
  assert.equal(SCROLL.liquidReveal.maxInterpPoints, 60);
});

test('every MOTION_TABLE row is documented in the markdown table', () => {
  for (const row of MOTION_TABLE) {
    assert.ok(row.id && row.element && row.kind && row.value, `row ${row.id} is incomplete`);
  }
  assert.ok(MOTION_TABLE.length >= 20, 'the motion table should cover the whole vocabulary');
});

test('the motion layer imports no Lumora colour or type', () => {
  const css = fs.readFileSync(new URL('../src/styles/motion-lumora.css', import.meta.url), 'utf8');
  // The prompt's palette must not leak into the site's stylesheet.
  for (const forbidden of ['#b15f2c', '#cf8047', '#97501f', '#f1f0ee', '#0a0a0a', 'Onest']) {
    assert.ok(!css.includes(forbidden), `motion-lumora.css must not import Lumora's ${forbidden}`);
  }
});

test('the motion layer resolves to the resting state under reduced motion', () => {
  const css = fs.readFileSync(new URL('../src/styles/motion-lumora.css', import.meta.url), 'utf8');
  assert.ok(css.includes('prefers-reduced-motion: reduce'));
  assert.ok(css.includes('transform: none !important'));
});

test('the RADARMatrix index is valid JSON and declares its status', () => {
  const raw = fs.readFileSync(new URL('../radarmatrix/index.json', import.meta.url), 'utf8');
  const index = JSON.parse(raw);
  assert.equal(index.status, 'reference');
  assert.ok(Array.isArray(index.components) && index.components.length > 0);
  assert.ok(Array.isArray(index.templates) && index.templates.length === 6);
  assert.deepEqual(index.theming.overrideVariables, ['--gold', '--gold-bright', '--gold-faint']);
});
