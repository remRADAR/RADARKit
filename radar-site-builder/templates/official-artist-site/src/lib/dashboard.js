/**
 * Pure dashboard data selectors and embed URL builders for Spotify & YouTube.
 * Decoupled from React/DOM so URL parsing and fallback behavior are unit-tested.
 */
import { artist } from '../content/artist.js';
import { soloReleases } from '../content/releases.js';
import { press } from '../content/press.js';
import { promoReel, videos } from '../content/media.js';
import { featuredRelease } from './catalog.js';

const SPOTIFY_PATH_RE = /^\/(album|track|playlist|artist|episode|show)\/([A-Za-z0-9]+)(?:\/|$)/;
const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/**
 * Converts a canonical Spotify open.spotify.com URL into a dark-themed embed URL.
 * Returns null if the URL is invalid or not a supported Spotify resource.
 */
export function extractSpotifyEmbed(spotifyUrl, theme = 'dark') {
  if (typeof spotifyUrl !== 'string' || !spotifyUrl) return null;
  let parsed;
  try {
    parsed = new URL(spotifyUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.hostname !== 'open.spotify.com') {
    return null;
  }
  const match = parsed.pathname.match(SPOTIFY_PATH_RE);
  if (!match) return null;
  const [, kind, id] = match;
  const themeParam = theme === 'dark' ? '0' : '1';
  return {
    kind,
    id,
    openUrl: spotifyUrl,
    embedUrl: `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=${themeParam}`,
  };
}

/**
 * Builds a privacy-enhanced youtube-nocookie.com embed URL for a verified 11-char video ID.
 */
export function buildYouTubeEmbedUrl(videoId, { autoplay = false } = {}) {
  if (typeof videoId !== 'string' || !YOUTUBE_ID_RE.test(videoId)) return null;
  const base = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1`;
  return autoplay ? `${base}&autoplay=1` : base;
}

/**
 * Builds a high-quality thumbnail URL for a verified 11-char YouTube video ID.
 */
export function buildYouTubeThumbUrl(videoId) {
  if (typeof videoId !== 'string' || !YOUTUBE_ID_RE.test(videoId)) return null;
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

/**
 * Returns the complete structured payload required by the Smart Widget Stack.
 */
export function getDashboardData() {
  const latest = featuredRelease();
  const issuesSingle = soloReleases.find((r) => r.id === 'issues') ?? null;

  const epSpotify = latest.links.find((l) => l.platform === 'Spotify')?.url;
  const issuesSpotify = issuesSingle?.links.find((l) => l.platform === 'Spotify')?.url;

  const spotifyModes = [
    epSpotify
      ? {
          id: 'unshakable-ep',
          label: `${latest.title} EP`,
          subtitle: `${latest.trackCount}-track ${latest.year} EP`,
          ...extractSpotifyEmbed(epSpotify, 'dark'),
        }
      : null,
    issuesSpotify
      ? {
          id: 'issues-single',
          label: issuesSingle.title,
          subtitle: `${issuesSingle.year} Single`,
          ...extractSpotifyEmbed(issuesSpotify, 'dark'),
        }
      : null,
    artist.links.spotify
      ? {
          id: 'artist-mix',
          label: 'Artist Mix',
          subtitle: 'Spotify profile radio',
          ...extractSpotifyEmbed(artist.links.spotify, 'dark'),
        }
      : null,
  ].filter(Boolean);

  const officialVideos = videos
    .map((video) => ({
      ...video,
      embedUrl: buildYouTubeEmbedUrl(video.videoId, { autoplay: true }),
      thumbUrl: buildYouTubeThumbUrl(video.videoId),
      fallbackPoster: promoReel.poster,
    }))
    .filter((video) => video.embedUrl && video.thumbUrl);

  return {
    latest,
    recentReleases: soloReleases.slice(0, 4),
    coverImage: {
      src: '/media/promo/image-5.jpg',
      alt: `${artist.displayName} — ${latest.title} promotional portrait`,
    },
    promoReel,
    spotifyModes,
    officialVideos,
    pressHighlights: press,
    socialProfiles: artist.profileLinks,
  };
}
