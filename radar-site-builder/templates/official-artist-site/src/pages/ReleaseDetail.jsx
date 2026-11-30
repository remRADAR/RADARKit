import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { artist } from '../content/artist.js';
import { allReleases } from '../lib/catalog.js';
import { extractSpotifyEmbed, buildYouTubeEmbedUrl, buildYouTubeThumbUrl } from '../lib/dashboard.js';
import { PlayableReleaseArtwork } from '../components/PlayableReleaseArtwork.jsx';
import { videos } from '../content/media.js';
import { ExtLink, Verified } from '../components/ReleaseRow.jsx';
import { PageTitle } from '../components/MotionKit.jsx';
import { WidgetFrame } from '../components/WidgetFrame.jsx';
import { ArrowIcon, DiscIcon, ExternalIcon, PlayIcon } from '../components/Icons.jsx';
import { useRevealOnMount } from '../components/Img.jsx';

export default function ReleaseDetail() {
  const { id } = useParams();
  const ref = useRevealOnMount();
  const release = allReleases.find((item) => item.id === id);
  const video = release?.videoId ? videos.find((item) => item.videoId === release.videoId) : null;
  const spotifyUrl = release?.links?.find((l) => l.platform === 'Spotify')?.url ?? null;
  const spotifyEmbed = extractSpotifyEmbed(spotifyUrl, 'dark');
  const [spotifyLoaded, setSpotifyLoaded] = useState(false);
  const [ytActive, setYtActive] = useState(false);

  if (!release) {
    return (
      <main id="main" className="wrap page-head release-missing">
        <p className="eyebrow">Catalogue / Not found</p>
        <PageTitle>No release here</PageTitle>
        <p className="lede" style={{ marginTop: '1.5rem' }}>That entry is not in the current artist catalogue.</p>
        <Link className="btn" to="/catalog" style={{ marginTop: '1.5rem' }}>Return to catalogue</Link>
      </main>
    );
  }

  const isFeaturedPortrait = release.id === 'unshakable';

  return (
    <main ref={ref} id="main">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow" data-reveal>Catalogue / {release.kind} · {release.year}</p>
        <div className="page-head__row">
          <PageTitle accent=".">{release.title}</PageTitle>
          <div className="page-head__stats" data-reveal data-reveal-delay="2">
            <div>
              <p className="stat__n">{release.trackCount ?? release.tracks?.length ?? 1}</p>
              <p className="stat__l">{(release.tracks?.length ?? 1) > 1 ? 'Tracks' : 'Single'}</p>
            </div>
            <div>
              <p className="stat__n">{release.year}</p>
              <p className="stat__l">Release year</p>
            </div>
            <div>
              <p className="stat__n">{release.links?.length ?? 0}</p>
              <p className="stat__l">Destinations</p>
            </div>
          </div>
        </div>
      </div>

      <section className="section section--widget" aria-label={`${release.title} release showcase`}>
        <div className="wrap">
          <WidgetFrame
            kicker={`02 · ${release.kind}`}
            title={`${release.title} — ${artist.displayName}`}
            backTo="/catalog"
            backLabel="All Releases"
            panelKey={release.id}
            actions={release.links?.[0] ? (
              <a
                className="btn btn--sm"
                href={release.links[0].url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Listen on {release.links[0].platform} <ExternalIcon />
              </a>
            ) : null}
          >
            <div className="wf-split wf-split--portrait">
              <div className={isFeaturedPortrait ? 'wf-media-portrait' : 'wf-media-art'}>
                {isFeaturedPortrait ? (
                  <>
                    <img
                      src="/media/promo/image-5.jpg"
                      alt={`${artist.displayName} — ${release.title} promotional portrait`}
                      decoding="async"
                      ref={(el) => {
                        if (el?.complete) el.classList.add('is-loaded');
                      }}
                      onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                      onError={(e) => e.currentTarget.classList.add('is-loaded')}
                    />
                    <div className="dash-release__scrim" aria-hidden="true" />
                    <div className="dash-release__overlay">
                      <span className="eyebrow eyebrow--plain">
                        <DiscIcon width="12" height="12" style={{ marginRight: 6 }} />
                        {release.kind} · {release.year}
                      </span>
                      <p className="dash-release__title">{release.title}</p>
                    </div>
                  </>
                ) : (
                  <PlayableReleaseArtwork release={release} video={video} />
                )}
              </div>

              <div className="wf-panel">
                <div className="wf-panel__head">
                  <div className="release-detail__status">
                    <Verified verified={release.verified}>
                      {release.verified ? 'Confirmed destination' : 'Needs review'}
                    </Verified>
                    <span className="micro">{release.kind} · {release.year}</span>
                  </div>
                  {release.summary && <p className="dash-focus-summary">{release.summary}</p>}
                  {release.credit && <p className="micro" style={{ marginTop: '0.25rem' }}>{release.credit}</p>}
                </div>

                {spotifyEmbed ? (
                  <div className={`dash-spotify-shell${spotifyLoaded ? ' is-loaded' : ''}`}>
                    <iframe
                      key={spotifyEmbed.embedUrl}
                      src={spotifyEmbed.embedUrl}
                      height="152"
                      title={`${release.title} — Spotify dark player`}
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      onLoad={() => setSpotifyLoaded(true)}
                    />
                  </div>
                ) : video ? (
                  <div className="dash-visual-stage" style={{ minHeight: 168 }}>
                    {ytActive ? (
                      <iframe
                        className="dash-iframe"
                        src={buildYouTubeEmbedUrl(video.videoId, { autoplay: true })}
                        title={`${release.title} official video`}
                        allow="autoplay; encrypted-media; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    ) : (
                      <button
                        type="button"
                        className="player player--facade dash-yt-facade"
                        onClick={() => setYtActive(true)}
                        aria-label={`Play ${release.title} YouTube visual`}
                      >
                        <img
                          src={buildYouTubeThumbUrl(video.videoId)}
                          alt=""
                          decoding="async"
                          ref={(el) => {
                            if (el?.complete) el.classList.add('is-loaded');
                          }}
                          onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                          onError={(e) => e.currentTarget.classList.add('is-loaded')}
                        />
                        <span className="player__play" aria-hidden="true">
                          <PlayIcon />
                        </span>
                      </button>
                    )}
                  </div>
                ) : null}

                {release.tracks?.length > 0 && (
                  <ol className="dash-tracks" aria-label="Track listing">
                    {release.tracks.map((track, idx) => (
                      <li className="dash-track" key={track}>
                        <span className="dash-track__num">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="dash-track__name">{track}</span>
                        <span className="dash-track__dur">Track</span>
                      </li>
                    ))}
                  </ol>
                )}

                <div className="wf-panel__foot">
                  <div className="dash-release__links">
                    {release.links?.length ? (
                      release.links.map((link) => (
                        <ExtLink
                          key={link.platform}
                          href={link.url}
                          label={`${release.title} on ${link.platform}`}
                          className="dash-chip-link"
                        >
                          {link.platform}
                        </ExtLink>
                      ))
                    ) : (
                      <span className="micro">No verified destination is available.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </WidgetFrame>

          {release.note && (
            <p className="disclosure" style={{ marginTop: '1.75rem' }} data-reveal>
              <strong>Source note</strong>
              {release.note}
            </p>
          )}

          <div style={{ marginTop: '1.75rem' }} data-reveal>
            <Link className="link-arrow" to="/catalog">
              Explore full catalogue <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
