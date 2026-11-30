/**
 * Title-mask geometry probe.
 *
 * The masked line reveal puts the page-head title inside an `overflow: hidden`
 * box. That is exactly the kind of thing a unit test cannot see: the DOM is
 * correct, the animation settles, and the glyphs are still shaved off at the
 * top or bottom because the mask is shorter than the ink.
 *
 * For every route that uses PageTitle x every documented width this measures,
 * in the browser:
 *
 *   - the mask's content box vs the line's ink box (getBoundingClientRect of
 *     the line, which is the block that actually holds the glyphs)
 *   - the real ink extents via Range.getClientRects() on the text node, which
 *     reports the glyph boxes rather than the line box
 *   - whether the ink escapes the mask on any side (clipping)
 *   - whether the title overflows the viewport horizontally
 *
 * A line box is taller than its ink, so comparing line-box to mask is not
 * enough: a mask can contain the line box and still cut a descender. The
 * Range rects are the ground truth.
 */
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:4173';

const ROUTES = [
  { path: '/', name: 'home', expect: null },
  { path: '/catalog', name: 'catalog', expect: 'CATALOGUE' },
  { path: '/catalog/unshakable', name: 'release-detail', expect: null },
  // The multi-word case: the longest release title in the catalogue, and the one
  // most likely to wrap to a second line at a narrow width. A wrapped title is
  // the case a single-line probe cannot see, so it is measured explicitly.
  { path: '/catalog/nobody-do-me-like-you', name: 'release-detail-multiword', expect: null },
  { path: '/press', name: 'press', expect: 'PRESS' },
  { path: '/media', name: 'media', expect: 'MEDIA' },
  { path: '/artist', name: 'artist', expect: 'CHUDY' },
];

// The seven widths the design system documents as verified, plus 320px — the
// narrowest width still in use (iPhone SE 1st gen / small Android), which the
// original sweep did not cover.
const WIDTHS = [
  { name: 'w320', width: 320, height: 568, isMobile: true },
  { name: 'w360', width: 360, height: 780, isMobile: true },
  { name: 'w390', width: 390, height: 844, isMobile: true },
  { name: 'w430', width: 430, height: 932, isMobile: true },
  { name: 'w768', width: 768, height: 1024, isMobile: false },
  { name: 'w1024', width: 1024, height: 768, isMobile: false },
  { name: 'w1280', width: 1280, height: 800, isMobile: false },
  { name: 'w1440', width: 1440, height: 900, isMobile: false },
];

const shellCandidates = [
  process.env.CHROME_PATH,
  '/root/.cache/ms-playwright/chromium_headless_shell-1181/chrome-linux/headless_shell',
  ...(existsSync('/root/.cache/ms-playwright')
    ? readdirSync('/root/.cache/ms-playwright')
        .filter((d) => d.startsWith('chromium'))
        .map((d) => `/root/.cache/ms-playwright/${d}/chrome-linux/headless_shell`)
    : []),
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean);

const executablePath = shellCandidates.find((p) => existsSync(p));

const outDir = 'docs/visual-parity/title-mask';
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const rows = [];
const findings = [];

for (const vp of WIDTHS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.isMobile,
    hasTouch: vp.isMobile,
    reducedMotion: 'no-preference',
  });

  for (const route of ROUTES) {
    const page = await context.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto(`${BASE}${route.path}`, { waitUntil: 'networkidle', timeout: 45000 });
    // Let the title animation finish (900ms) plus a margin.
    await page.waitForTimeout(1400);

    const m = await page.evaluate(() => {
      const title = document.querySelector('h1.page-head__title');
      if (!title) return { missing: true };

      const mask = title.querySelector('.lum-lines__mask');
      const line = title.querySelector('.lum-lines__line');
      if (!mask || !line) return { missing: true, noMask: !mask, noLine: !line };

      const maskRect = mask.getBoundingClientRect();
      const lineRect = line.getBoundingClientRect();

      // How many visual lines the title occupies. PageTitle renders a single
      // mask, so a wrap means the ink box is taller than one line-height —
      // which is exactly the case that can escape the mask vertically.
      const lineHeightPx = parseFloat(getComputedStyle(title).lineHeight) || 0;
      const lineCount = lineHeightPx > 0 ? Math.round(lineRect.height / lineHeightPx) : 1;

      // True glyph ink.
      //
      // A Range over a text node reports the font's em box (ascent + descent
      // reserve), not the drawn glyphs: a 44.8px face reports ~68px of "ink",
      // which is why a naive probe claims every title is clipped. The real
      // question is where the ink actually lands, so measure it with canvas
      // `actualBoundingBox*` metrics, which report the drawn extents.
      //
      // The baseline is found with a zero-size inline-block marker: its bottom
      // edge sits exactly on the text baseline, so it needs no font-metric
      // guesswork and works for the italic accent span too.
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const baselineOf = (el) => {
        const marker = document.createElement('span');
        marker.style.cssText =
          'display:inline-block;width:0;height:0;padding:0;margin:0;border:0;vertical-align:baseline';
        el.appendChild(marker);
        const y = marker.getBoundingClientRect().bottom;
        marker.remove();
        return y;
      };

      let inkTop = Infinity, inkBottom = -Infinity, inkLeft = Infinity, inkRight = -Infinity;
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const parent = node.parentElement;
        const pcs = getComputedStyle(parent);
        ctx.font = `${pcs.fontStyle} ${pcs.fontWeight} ${pcs.fontSize} ${pcs.fontFamily}`;
        const m = ctx.measureText(node.nodeValue);
        const ascent = m.actualBoundingBoxAscent;
        const descent = m.actualBoundingBoxDescent;
        if (!Number.isFinite(ascent) || !Number.isFinite(descent)) continue;

        const baseline = baselineOf(parent);
        const range = document.createRange();
        range.selectNodeContents(node);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0 || r.height > 0);
        if (!rects.length) continue;
        const left = Math.min(...rects.map((r) => r.left));
        const right = Math.max(...rects.map((r) => r.right));

        inkTop = Math.min(inkTop, baseline - ascent);
        inkBottom = Math.max(inkBottom, baseline + descent);
        inkLeft = Math.min(inkLeft, left);
        inkRight = Math.max(inkRight, right);
      }

      const cs = getComputedStyle(mask);
      const padTop = parseFloat(cs.paddingTop) || 0;
      const padBottom = parseFloat(cs.paddingBottom) || 0;
      // The clip box is the padding box: content + padding, minus border.
      const clipTop = maskRect.top;
      const clipBottom = maskRect.bottom;

      const hasInk = Number.isFinite(inkTop) && Number.isFinite(inkBottom);

      return {
        missing: false,
        text: title.textContent.replace(/\s+/g, ' ').trim(),
        mask: { top: maskRect.top, bottom: maskRect.bottom, height: maskRect.height, width: maskRect.width, left: maskRect.left, right: maskRect.right },
        line: { top: lineRect.top, bottom: lineRect.bottom, height: lineRect.height },
        lineCount,
        ink: hasInk ? { top: inkTop, bottom: inkBottom, left: inkLeft, right: inkRight, height: inkBottom - inkTop } : null,
        padTop, padBottom,
        overflow: cs.overflow,
        fontSize: getComputedStyle(title).fontSize,
        lineHeight: getComputedStyle(title).lineHeight,
        // Clipping: ink outside the clip box by more than a sub-pixel.
        clipTopBy: hasInk ? clipTop - inkTop : 0,
        clipBottomBy: hasInk ? inkBottom - clipBottom : 0,
        // Horizontal: does the title escape the viewport?
        docScrollWidth: document.documentElement.scrollWidth,
        docClientWidth: document.documentElement.clientWidth,
        titleRight: lineRect.right,
        viewportWidth: window.innerWidth,
      };
    });

    if (m.missing) {
      // Not every route has a page-head title (home). Those are recorded as n/a
      // rather than failures.
      rows.push({ viewport: vp.name, width: vp.width, route: route.path, status: 'n/a' });
      await page.close();
      continue;
    }

    const topClip = m.clipTopBy > 0.5;
    const bottomClip = m.clipBottomBy > 0.5;
    const hOverflow = m.docScrollWidth - m.docClientWidth > 1;
    const titleEscape = m.titleRight - m.viewportWidth > 1;

    if (topClip) {
      findings.push({ viewport: vp.name, route: route.path, severity: 'error',
        issue: `ink clipped at TOP by ${m.clipTopBy.toFixed(2)}px (ink top ${m.ink.top.toFixed(1)} < mask top ${m.mask.top.toFixed(1)})` });
    }
    if (bottomClip) {
      findings.push({ viewport: vp.name, route: route.path, severity: 'error',
        issue: `ink clipped at BOTTOM by ${m.clipBottomBy.toFixed(2)}px (ink bottom ${m.ink.bottom.toFixed(1)} > mask bottom ${m.mask.bottom.toFixed(1)})` });
    }
    if (hOverflow) {
      findings.push({ viewport: vp.name, route: route.path, severity: 'error',
        issue: `horizontal overflow: scrollWidth ${m.docScrollWidth} > clientWidth ${m.docClientWidth}` });
    }
    if (titleEscape) {
      findings.push({ viewport: vp.name, route: route.path, severity: 'warn',
        issue: `title right edge ${m.titleRight.toFixed(1)} exceeds viewport ${m.viewportWidth}` });
    }
    if (errors.length) {
      findings.push({ viewport: vp.name, route: route.path, severity: 'error', issue: errors.slice(0, 2).join(' || ') });
    }

    rows.push({
      viewport: vp.name,
      width: vp.width,
      route: route.path,
      text: m.text,
      fontSize: m.fontSize,
      lineHeight: m.lineHeight,
      maskH: +m.mask.height.toFixed(1),
      lineH: +m.line.height.toFixed(1),
      lines: m.lineCount,
      inkH: m.ink ? +m.ink.height.toFixed(1) : null,
      padTop: +m.padTop.toFixed(2),
      padBottom: +m.padBottom.toFixed(2),
      clipTopBy: +m.clipTopBy.toFixed(2),
      clipBottomBy: +m.clipBottomBy.toFixed(2),
      status: topClip || bottomClip ? 'CLIPPED' : 'ok',
    });

    await page.screenshot({ path: `${outDir}/${route.name}-${vp.name}.png`, clip: {
      x: 0, y: Math.max(0, m.mask.top - 40), width: vp.width, height: Math.min(vp.height, m.mask.height + 120),
    } });

    await page.close();
  }
  await context.close();
}

await browser.close();

const report = {
  base: BASE,
  ranAt: new Date().toISOString(),
  widths: WIDTHS.map((w) => `${w.name} (${w.width})`),
  routes: ROUTES.map((r) => r.path),
  rows,
  findings,
  errors: findings.filter((f) => f.severity === 'error').length,
  warnings: findings.filter((f) => f.severity === 'warn').length,
};

await writeFile(`${outDir}/report.json`, JSON.stringify(report, null, 2));

console.log(`\nTitle-mask probe — ${ROUTES.length} routes x ${WIDTHS.length} widths`);
console.log('route                    width  font     lineH   lines  maskH   inkH    clipTop  clipBot  status');
for (const r of rows) {
  if (r.status === 'MISSING') { console.log(`${r.route.padEnd(24)} ${String(r.width).padEnd(6)} MISSING`); continue; }
  console.log(
    `${r.route.padEnd(24)} ${String(r.width).padEnd(6)} ${String(r.fontSize).padEnd(8)} ${String(r.lineH).padEnd(7)} ${String(r.lines).padEnd(6)} ${String(r.maskH).padEnd(7)} ${String(r.inkH).padEnd(7)} ${String(r.clipTopBy).padEnd(8)} ${String(r.clipBottomBy).padEnd(8)} ${r.status}`,
  );
}
console.log(`\nerrors: ${report.errors}   warnings: ${report.warnings}`);
for (const f of findings) console.log(`  [${f.severity}] ${f.viewport} ${f.route}: ${f.issue}`);
console.log(`\nreport: ${outDir}/report.json`);
process.exit(report.errors > 0 ? 1 : 0);
