import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CARD_H,
  CARD_W,
  FOV,
  RIBBON_CARDS,
  computeCameraFov,
  computeGridSlot,
  gridDimensions,
  out,
  sampleRibbonPoint,
  span,
} from '../src/lib/ribbonMath.js';

test('ribbon curve stays shallow on the near pass and reaches ~24 units far', () => {
  const pts = Array.from({ length: 161 }, (_, i) => sampleRibbonPoint(i / 160));
  const depths = pts.map((p) => -p.z);
  const minDepth = Math.min(...depths);
  const maxDepth = Math.max(...depths);

  assert.ok(minDepth >= 5.3 && minDepth <= 5.8, `near pass depth ${minDepth} should be ~5.4`);
  assert.ok(maxDepth >= 23.5 && maxDepth <= 24.1, `far run depth ${maxDepth} should reach ~24`);
});

test('camera FOV stays at 35deg for 16:9+ and widens below 16:9', () => {
  assert.equal(computeCameraFov(16 / 9), FOV);
  assert.equal(computeCameraFov(2.0), FOV);
  const narrow = computeCameraFov(390 / 844);
  assert.ok(narrow > 60, `portrait viewport FOV (${narrow}) should widen to preserve horizontal view`);
});

test('grid switches from 3x2 on desktop to 2x3 below aspect 0.9', () => {
  assert.deepEqual(gridDimensions(1440 / 900), { cols: 3, rows: 2 });
  assert.deepEqual(gridDimensions(390 / 844), { cols: 2, rows: 3 });

  const desktopSlot0 = computeGridSlot(0, 1440 / 900);
  const desktopSlot5 = computeGridSlot(5, 1440 / 900);
  assert.equal(desktopSlot0.c, 0);
  assert.equal(desktopSlot0.r, 0);
  assert.equal(desktopSlot5.c, 2);
  assert.equal(desktopSlot5.r, 1);
  assert.ok(Math.abs(desktopSlot0.w / desktopSlot0.h - CARD_W / CARD_H) < 1e-6);
});

test('grid overlay percentages stay inside the viewport', () => {
  for (const aspect of [1440 / 900, 390 / 844]) {
    for (let i = 0; i < 6; i += 1) {
      const slot = computeGridSlot(i, aspect);
      assert.ok(slot.leftPct > 0 && slot.leftPct + slot.widthPct < 100);
      assert.ok(slot.topPct > 0 && slot.topPct + slot.heightPct < 100);
    }
  }
});

test('easing helpers are bounded and monotonic', () => {
  assert.equal(out(0), 0);
  assert.equal(out(1), 1);
  assert.ok(out(0.5) > 0.5);
  assert.equal(span(0.2, 0.4, 0.8), 0);
  assert.equal(span(0.9, 0.4, 0.8), 1);
});

test('all 8 ribbon cards reference real local assets and valid portfolio menu routes', () => {
  const validRoutes = new Set(['/', '/catalog', '/catalog/unshakable', '/press', '/media', '/artist', '/artist#contact']);
  assert.equal(RIBBON_CARDS.length, 8);
  for (const card of RIBBON_CARDS) {
    assert.ok(validRoutes.has(card.to), `unexpected redirect route ${card.to}`);
    assert.ok(card.focusY >= 0.4 && card.focusY <= 0.85, `focusY out of safe framing range: ${card.focusY}`);
    const fileUrl = new URL(`../public${card.src}`, import.meta.url);
    assert.ok(fs.existsSync(fileUrl), `card asset missing on disk: public${card.src}`);
  }
});
