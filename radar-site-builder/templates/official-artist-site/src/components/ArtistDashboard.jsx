import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { artist } from '../content/artist.js';
import { STACK_CARDS, getDashboardData } from '../lib/dashboard.js';
import { ExternalIcon, PlatformIcon, PlayIcon } from './Icons.jsx';

export function ArtistDashboard({ isOpen = false, onCloseToGrid }) {
  const data = useMemo(() => getDashboardData(), []);
  const {
    latest,
    recentReleases,
    coverImage,
    promoReel,
    spotifyModes,
    officialVideos,
    pressHighlights,
    socialProfiles,
  } = data;

  const [activeCardId, setActiveCardId] = useState(STACK_CARDS[0].id);
  const [spotifyModeId, setSpotifyModeId] = useState(spotifyModes[0]?.id ?? 'unshakable-ep');
  const [spotifyLoaded, setSpotifyLoaded] = useState(false);

  const [visualMode, setVisualMode] = useState('youtube');
  const [activeVideoId, setActiveVideoId] = useState(officialVideos[0]?.videoId ?? 'tzdEEsPFtIA');
  const [ytPlaying, setYtPlaying] = useState(false);

  // Pause active embedded video cleanly if user returns to the 3D stage grid
  useEffect(() => {
    if (!isOpen) setYtPlaying(false);
  }, [isOpen]);

  const activeSpotify =
    spotifyModes.find((m) => m.id === spotifyModeId) ?? spotifyModes[0];
  const activeVideo =
    officialVideos.find((v) => v.videoId === activeVideoId) ?? officialVideos[0];

  const handleSelectVideo = (videoId) => {
    setVisualMode('youtube');
    setActiveVideoId(videoId);
    setYtPlaying(false);
  };

  const handleWatchMatimba = () => {
    setVisualMode('youtube');
    setActiveVideoId('tzdEEsPFtIA');
    setYtPlaying(true);
    if (activeCardId === 'release') {
      setActiveCardId('players');
    }
  };

  const handleCycleStack = () => {
    const idx = STACK_CARDS.findIndex((c) => c.id === activeCardId);
    const next = STACK_CARDS[(idx + 1) % STACK_CARDS.length];
    setActiveCardId(next.id);
  };

  const renderVisualPlayer = (compactTabs = false) => (
    <div className="dash-cell dash-cell--youtube">
      <div className="dash-cell__head">
        <div className="dash-cell__title-group">
          <span className="dash-meta">
            YouTube visual ·{' '}
            {visualMode === 'reel' ? 'Stage reel' : `${activeVideo.year}`}
          </span>
          <h3 className="dash-cell__title">
            {visualMode === 'reel' ? promoReel.title : activeVideo.title}
          </h3>
        </div>
        <div
          className={`dash-tabs${compactTabs ? ' dash-tabs--compact' : ''}`}
          role="tablist"
          aria-label="Select visual video"
        >
          {officialVideos.map((video) => {
            const selected = visualMode === 'youtube' && activeVideo.videoId === video.videoId;
            return (
              <button
                key={video.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={`dash-tab${selected ? ' is-active' : ''}`}
                onClick={() => handleSelectVideo(video.videoId)}
              >
                {video.title}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={visualMode === 'reel'}
            className={`dash-tab${visualMode === 'reel' ? ' is-active' : ''}`}
            onClick={() => {
              setVisualMode('reel');
              setYtPlaying(false);
            }}
          >
            Reel
          </button>
        </div>
      </div>

      <div className="dash-visual-stage">
        {visualMode === 'reel' ? (
          <video
            key={promoReel.src}
            src={promoReel.src}
            poster={promoReel.poster}
            controls
            muted
            loop
            playsInline
            preload="auto"
            className="dash-video-el"
          />
        ) : ytPlaying ? (
          <iframe
            key={activeVideo.videoId}
            src={activeVideo.embedUrl}
            title={`${activeVideo.title} — official Chudy Almeida YouTube visual`}
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="dash-iframe"
          />
        ) : (
          <button
            type="button"
            className="player player--facade dash-yt-facade"
            onClick={() => setYtPlaying(true)}
            aria-label={`Play ${activeVideo.title} official YouTube visual`}
          >
            <img
              key={activeVideo.thumbUrl}
              src={activeVideo.thumbUrl}
              alt={`${activeVideo.title} video preview`}
              decoding="async"
              referrerPolicy="no-referrer"
              ref={(el) => {
                if (el?.complete) el.classList.add('is-loaded');
              }}
              onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
              onError={(e) => {
                if (e.currentTarget.dataset.fallbackApplied) {
                  e.currentTarget.classList.add('is-loaded');
                  return;
                }
                e.currentTarget.dataset.fallbackApplied = '1';
                e.currentTarget.src = activeVideo.fallbackPoster;
              }}
            />
            <span className="player__play" aria-hidden="true">
              <PlayIcon />
            </span>
            <span className="player__label">
              Play {activeVideo.title} · YouTube
            </span>
          </button>
        )}
      </div>
    </div>
  );

  const renderSpotifyPlayer = (tall = false) => (
    <div className={`dash-cell dash-cell--spotify${tall ? ' dash-cell--spotify-tall' : ''}`}>
      <div className="dash-cell__head">
        <div className="dash-cell__title-group">
          <span className="dash-meta">Spotify player</span>
          <h3 className="dash-cell__title">{activeSpotify?.label}</h3>
        </div>
        {activeSpotify && (
          <a
            href={activeSpotify.openUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="dash-ext-link"
            aria-label="Open on Spotify (opens in a new tab)"
          >
            Open <ExternalIcon />
          </a>
        )}
      </div>

      <div className="dash-tabs" role="tablist" aria-label="Select Spotify embed">
        {spotifyModes.map((mode) => {
          const selected = mode.id === activeSpotify?.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={`dash-tab${selected ? ' is-active' : ''}`}
              onClick={() => {
                if (mode.id !== spotifyModeId) {
                  setSpotifyLoaded(false);
                  setSpotifyModeId(mode.id);
                }
              }}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      {activeSpotify && (
        <div
          className={`dash-spotify-shell${tall ? ' dash-spotify-shell--tall' : ''}${spotifyLoaded ? ' is-loaded' : ''}`}
        >
          <iframe
            key={`${activeSpotify.embedUrl}-${tall ? 'tall' : 'compact'}`}
            src={activeSpotify.embedUrl}
            title={`Spotify player — ${activeSpotify.label} by ${artist.displayName}`}
            width="100%"
            height={tall ? '352' : '152'}
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="eager"
            onLoad={() => setSpotifyLoaded(true)}
          />
        </div>
      )}

      <p className="dash-spotify-note">
        {activeSpotify?.subtitle} · Streaming across {artist.genres.slice(0, 3).join(', ')}
      </p>
    </div>
  );

  return (
    <section
      className={`dash-overlay${isOpen ? ' is-open' : ''}`}
      id="dashboard"
      aria-label="Artist smart widget stack"
      aria-hidden={!isOpen}
      data-testid="dashboard-overlay"
    >
      <div className="dash-shell">
        <div className="dash-bar">
          <div className="dash-bar__left">
            <span className="dash-bar__name">{artist.displayName}</span>
            <span className="dash-bar__tag">Smart Stack · {artist.genreLine}</span>
          </div>

          <div className="dash-stack-nav" role="tablist" aria-label="Smart stack cards">
            {STACK_CARDS.map((card) => {
              const selected = activeCardId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`dash-stack-tab${selected ? ' is-active' : ''}`}
                  onClick={() => setActiveCardId(card.id)}
                >
                  <span>{card.index}</span>
                  {card.label}
                </button>
              );
            })}
            <button
              type="button"
              className="dash-stack-cycle"
              onClick={handleCycleStack}
              aria-label="Next stack card"
              title="Next stack card"
            >
              ↻
            </button>
          </div>

          <div className="dash-bar__right">
            <Link className="btn btn--sm" to={`/catalog/${latest.id}`}>
              Full Release →
            </Link>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onCloseToGrid}
              aria-label="Return to 3D stage grid"
            >
              3D Grid ✕
            </button>
          </div>
        </div>

        <div className="dash-stack">
          <div className="dash-stack__plate dash-stack__plate--back" aria-hidden="true" />
          <div
            className="dash-stack__plate dash-stack__plate--mid"
            aria-hidden="true"
            onClick={handleCycleStack}
          />

          <div
            className="dash-widget"
            data-testid="dashboard-widget"
            data-stack-view={activeCardId}
          >
            {activeCardId === 'overview' && (
              <div className="dash-stack__panel dash-stack__panel--overview" key="overview">
                {/* Left Column: Latest Release Spotlight */}
                <article className="dash-col-release">
                  <div className="dash-release__media">
                    <img
                      src={coverImage.src}
                      alt={coverImage.alt}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      ref={(el) => {
                        if (el?.complete) el.classList.add('is-loaded');
                      }}
                      onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                      onError={(e) => e.currentTarget.classList.add('is-loaded')}
                    />
                    <div className="dash-release__scrim" aria-hidden="true" />
                    <div className="dash-release__overlay">
                      <span className="dash-meta">
                        Latest release · {latest.kind} · {latest.year}
                      </span>
                      <h2 className="dash-release__title">{latest.title}</h2>
                    </div>
                  </div>

                  <div className="dash-release__body">
                    <ol className="dash-tracks" aria-label={`${latest.title} track listing`}>
                      {latest.tracks.map((track, idx) => {
                        const hasVideo = track.toLowerCase() === 'matimba';
                        return (
                          <li key={track} className="dash-track">
                            <span className="dash-track__num">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span className="dash-track__name">{track}</span>
                            {hasVideo ? (
                              <button
                                type="button"
                                className="dash-track__play"
                                onClick={handleWatchMatimba}
                                aria-label={`Watch ${track} official visual in YouTube player`}
                              >
                                Visual ▶
                              </button>
                            ) : (
                              <span className="dash-track__dur">Track</span>
                            )}
                          </li>
                        );
                      })}
                    </ol>

                    <div className="dash-release__links">
                      {latest.links.map((link) => (
                        <a
                          key={link.platform}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="dash-chip-link"
                          aria-label={`Listen to ${latest.title} on ${link.platform} (opens in a new tab)`}
                        >
                          {link.platform} <ExternalIcon />
                        </a>
                      ))}
                    </div>
                  </div>
                </article>

                {/* Right Area: Embeds + Featured Media (Press & Social) */}
                <div className="dash-col-main">
                  <div className="dash-band-embeds">
                    {renderVisualPlayer(false)}
                    {renderSpotifyPlayer(false)}
                  </div>

                  <div className="dash-band-media">
                    <div className="dash-cell dash-cell--press">
                      <div className="dash-cell__head">
                        <div className="dash-cell__title-group">
                          <span className="dash-meta">
                            Press · {pressHighlights.length} confirmed
                          </span>
                          <h3 className="dash-cell__title">Editorial Features</h3>
                        </div>
                        <Link to="/press" className="dash-ext-link">
                          All press →
                        </Link>
                      </div>

                      <div className="dash-press-list">
                        {pressHighlights.map((item) => (
                          <a
                            key={item.id}
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dash-press-row"
                            aria-label={`${item.title} — ${item.outlet} (opens in a new tab)`}
                          >
                            <div className="dash-press-row__copy">
                              <span className="dash-meta">
                                {item.outlet} · {item.dateLabel}
                              </span>
                              <strong>{item.title}</strong>
                            </div>
                            <span className="dash-press-row__arrow" aria-hidden="true">
                              <ExternalIcon />
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>

                    <div className="dash-cell dash-cell--social">
                      <div className="dash-cell__head">
                        <div className="dash-cell__title-group">
                          <span className="dash-meta">
                            Social &amp; streaming · {socialProfiles.length} channels
                          </span>
                          <h3 className="dash-cell__title">Media Channels</h3>
                        </div>
                        <Link to="/media" className="dash-ext-link">
                          Media archive →
                        </Link>
                      </div>

                      <div className="dash-social-grid">
                        {socialProfiles.map((profile) => (
                          <a
                            key={profile.id}
                            href={profile.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="dash-social-tile"
                            aria-label={`${profile.label} — ${profile.handle} (opens in a new tab)`}
                          >
                            <span className="dash-social-tile__icon" aria-hidden="true">
                              <PlatformIcon kind={profile.id} />
                            </span>
                            <span className="dash-social-tile__copy">
                              <strong>{profile.label}</strong>
                              <span>{profile.handle}</span>
                            </span>
                            <span className="dash-social-tile__arrow" aria-hidden="true">
                              <ExternalIcon />
                            </span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCardId === 'release' && (
              <div className="dash-stack__panel dash-stack__panel--split" key="release">
                <div className="dash-focus-cover">
                  <img
                    src={coverImage.src}
                    alt={coverImage.alt}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="is-loaded"
                  />
                  <div className="dash-release__scrim" aria-hidden="true" />
                  <div className="dash-release__overlay">
                    <span className="dash-meta">
                      Featured · {latest.kind} · {latest.year} · {latest.trackCount} tracks
                    </span>
                    <h2 className="dash-focus-title">{latest.title}</h2>
                    <p className="dash-focus-summary">{latest.summary}</p>
                  </div>
                </div>

                <div className="dash-focus-detail">
                  <div className="dash-cell__head">
                    <div className="dash-cell__title-group">
                      <span className="dash-meta">Tracklist &amp; Platforms</span>
                      <h3 className="dash-cell__title">{latest.title} EP</h3>
                    </div>
                    <Link to={`/catalog/${latest.id}`} className="dash-ext-link">
                      Open release page →
                    </Link>
                  </div>

                  <ol className="dash-tracks dash-tracks--spacious" aria-label={`${latest.title} tracks`}>
                    {latest.tracks.map((track, idx) => {
                      const hasVideo = track.toLowerCase() === 'matimba';
                      return (
                        <li key={track} className="dash-track">
                          <span className="dash-track__num">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="dash-track__name">{track}</span>
                          {hasVideo ? (
                            <button
                              type="button"
                              className="dash-track__play"
                              onClick={handleWatchMatimba}
                            >
                              Watch Visual ▶
                            </button>
                          ) : (
                            <span className="dash-track__dur">EP Track</span>
                          )}
                        </li>
                      );
                    })}
                  </ol>

                  <div className="dash-release__links">
                    {latest.links.map((link) => (
                      <a
                        key={link.platform}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dash-chip-link"
                      >
                        Listen on {link.platform} <ExternalIcon />
                      </a>
                    ))}
                  </div>

                  <div className="dash-mini-catalog">
                    <span className="dash-meta">Recent discography</span>
                    <div className="dash-mini-catalog__row">
                      {recentReleases.map((rel) => (
                        <Link
                          key={rel.id}
                          to={`/catalog/${rel.id}`}
                          className="dash-mini-rel"
                        >
                          <strong>{rel.title}</strong>
                          <span>
                            {rel.kind} · {rel.year}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeCardId === 'players' && (
              <div className="dash-stack__panel dash-stack__panel--players" key="players">
                {renderVisualPlayer(true)}
                {renderSpotifyPlayer(true)}
              </div>
            )}

            {activeCardId === 'media' && (
              <div className="dash-stack__panel dash-stack__panel--media" key="media">
                <div className="dash-cell dash-cell--press">
                  <div className="dash-cell__head">
                    <div className="dash-cell__title-group">
                      <span className="dash-meta">Editorial coverage &amp; directories</span>
                      <h3 className="dash-cell__title">Press Highlights</h3>
                    </div>
                    <Link to="/press" className="dash-ext-link">
                      All press →
                    </Link>
                  </div>

                  <div className="dash-press-cards">
                    {pressHighlights.map((item) => (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dash-press-card"
                      >
                        <div className="dash-press-card__top">
                          <span className="dash-meta">
                            {item.outlet} · {item.dateLabel}
                          </span>
                          <ExternalIcon />
                        </div>
                        <strong>{item.title}</strong>
                        <p>{item.summary}</p>
                      </a>
                    ))}
                  </div>
                </div>

                <div className="dash-cell dash-cell--social">
                  <div className="dash-cell__head">
                    <div className="dash-cell__title-group">
                      <span className="dash-meta">Verified official channels</span>
                      <h3 className="dash-cell__title">Social &amp; Streaming</h3>
                    </div>
                    <Link to="/media" className="dash-ext-link">
                      Media gallery →
                    </Link>
                  </div>

                  <div className="dash-social-grid dash-social-grid--spacious">
                    {socialProfiles.map((profile) => (
                      <a
                        key={profile.id}
                        href={profile.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dash-social-tile"
                      >
                        <span className="dash-social-tile__icon" aria-hidden="true">
                          <PlatformIcon kind={profile.id} />
                        </span>
                        <span className="dash-social-tile__copy">
                          <strong>{profile.label}</strong>
                          <span>{profile.handle}</span>
                        </span>
                        <span className="dash-social-tile__arrow" aria-hidden="true">
                          <ExternalIcon />
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
