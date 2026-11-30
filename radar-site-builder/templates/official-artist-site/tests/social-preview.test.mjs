/**
 * Social preview guardrails.
 * Run with:  npm test
 *
 * The link preview is what most people see before they ever open the site, so
 * it is easy to break silently: a renamed asset, a stale path, or a description
 * that drifts from the artist's own bio. These assert the shipped contract.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { artist } from '../src/content/artist.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const OG_IMAGE_PATH = '/media/og-chudyalmeida.jpg';
const OG_IMAGE_URL = `https://chudyalmeida.com${OG_IMAGE_PATH}`;

/** Pull the content of a meta tag by its identifying attribute. */
function metaContent(attr, value) {
  const re = new RegExp(`<meta[^>]*${attr}="${value}"[^>]*content="([^"]*)"`, 'i');
  const alt = new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${value}"`, 'i');
  const match = html.match(re) ?? html.match(alt);
  return match ? match[1] : null;
}

test('og:image and twitter:image point at the same asset', () => {
  assert.equal(metaContent('property', 'og:image'), OG_IMAGE_URL);
  assert.equal(metaContent('name', 'twitter:image'), OG_IMAGE_URL);
});

test('the preview image is actually shipped in public/', () => {
  const file = path.join(root, 'public', OG_IMAGE_PATH);
  assert.ok(fs.existsSync(file), `${OG_IMAGE_PATH} must exist in public/`);
  assert.ok(fs.statSync(file).size > 10_000, 'preview image looks empty or truncated');
});

test('the preview image is a 1200x630 JPEG, the size social platforms expect', () => {
  const buf = fs.readFileSync(path.join(root, 'public', OG_IMAGE_PATH));
  // JPEG SOF marker carries the real pixel dimensions.
  let dims = null;
  for (let i = 0; i < buf.length - 9; i += 1) {
    if (buf[i] === 0xff && (buf[i + 1] === 0xc0 || buf[i + 1] === 0xc2)) {
      dims = { height: buf.readUInt16BE(i + 5), width: buf.readUInt16BE(i + 7) };
      break;
    }
  }
  assert.ok(dims, 'could not read JPEG dimensions');
  assert.equal(dims.width, 1200);
  assert.equal(dims.height, 630);
});

test('og:image declares its type and dimensions', () => {
  assert.equal(metaContent('property', 'og:image:type'), 'image/jpeg');
  assert.equal(metaContent('property', 'og:image:width'), '1200');
  assert.equal(metaContent('property', 'og:image:height'), '630');
});

test('the old portrait is no longer used as the preview image', () => {
  assert.ok(!html.includes('artist-hero.jpeg'), 'index.html still references the retired preview image');
});

test('the link excerpt is a short biography, not a navigation summary', () => {
  const description = metaContent('name', 'description');
  const ogDescription = metaContent('property', 'og:description');
  const twitterDescription = metaContent('name', 'twitter:description');

  assert.ok(description, 'a meta description is required');
  assert.equal(ogDescription, description, 'og:description must match the meta description');
  assert.equal(twitterDescription, description, 'twitter:description must match the meta description');

  // A share card truncates around 200 characters, so the brief must fit.
  assert.ok(description.length <= 200, `description is ${description.length} chars, too long for a share card`);

  // It must read as a biography of the artist, grounded in the site's own bio.
  assert.match(description, /Mozambican singer and songwriter/);
  assert.match(description, /Maputo/);
  assert.ok(description.includes(artist.displayName), 'the excerpt should name the artist');
});

test('the structured data description matches the share excerpt', () => {
  const jsonLd = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(jsonLd, 'JSON-LD block is required');
  const data = JSON.parse(jsonLd[1]);
  assert.equal(data.description, metaContent('name', 'description'));
});
