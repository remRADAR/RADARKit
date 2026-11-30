import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeThumbUrl,
  extractSpotifyEmbed,
  getDashboardData,
} from '../src/lib/dashboard.js';

test('extractSpotifyEmbed transforms verified open.spotify.com links into dark embed URLs', () => {
  const album = extractSpotifyEmbed('https://open.spotify.com/album/4bhuXgfrnQkj41xdiqRLEh');
  assert.deepEqual(album, {
    kind: 'album',
    id: '4bhuXgfrnQkj41xdiqRLEh',
    openUrl: 'https://open.spotify.com/album/4bhuXgfrnQkj41xdiqRLEh',
    embedUrl: 'https://open.spotify.com/embed/album/4bhuXgfrnQkj41xdiqRLEh?utm_source=generator&theme=0',
  });

  const artistMix = extractSpotifyEmbed('https://open.spotify.com/artist/54kz1EebHk1XuxnIp51aw8');
  assert.equal(artistMix.kind, 'artist');
  assert.equal(artistMix.id, '54kz1EebHk1XuxnIp51aw8');
});

test('extractSpotifyEmbed rejects invalid or non-Spotify URLs', () => {
  assert.equal(extractSpotifyEmbed('not-a-url'), null);
  assert.equal(extractSpotifyEmbed('https://example.com/album/123'), null);
  assert.equal(extractSpotifyEmbed('http://open.spotify.com/album/123'), null);
  assert.equal(extractSpotifyEmbed('https://open.spotify.com/user/abc'), null);
});

test('YouTube embed & thumbnail helpers validate 11-char IDs strictly', () => {
  assert.equal(
    buildYouTubeEmbedUrl('tzdEEsPFtIA', { autoplay: true }),
    'https://www.youtube-nocookie.com/embed/tzdEEsPFtIA?rel=0&modestbranding=1&playsinline=1&autoplay=1',
  );
  assert.equal(
    buildYouTubeThumbUrl('tzdEEsPFtIA'),
    'https://i.ytimg.com/vi/tzdEEsPFtIA/hqdefault.jpg',
  );
  assert.equal(buildYouTubeEmbedUrl('invalid-id'), null);
  assert.equal(buildYouTubeThumbUrl(''), null);
});

test('getDashboardData assembles latest release, embeds, press, and social channels cleanly', () => {
  const data = getDashboardData();
  assert.equal(data.latest.id, 'unshakable');
  assert.equal(data.latest.tracks.length, 5);
  assert.ok(data.recentReleases.length >= 4);
  assert.ok(data.spotifyModes.length >= 2);
  assert.ok(data.spotifyModes.every((m) => m.embedUrl.startsWith('https://open.spotify.com/embed/')));
  assert.equal(data.officialVideos.length, 4);
  assert.equal(data.officialVideos[0].id, 'matimba-official');
  assert.equal(data.pressHighlights.length, 3);
  assert.equal(data.socialProfiles.length, 6);
});
