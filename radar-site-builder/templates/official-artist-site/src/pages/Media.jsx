import { useMemo, useState } from 'react';
import { promoReel, videos, channels, photography, mediaDisclosure } from '../content/media.js';
import { artist } from '../content/artist.js';
import { buildYouTubeEmbedUrl, buildYouTubeThumbUrl } from '../lib/dashboard.js';
import { useRevealOnMount } from '../components/Img.jsx';
import { PageTitle } from '../components/MotionKit.jsx';
import { WidgetFrame } from '../components/WidgetFrame.jsx';
import { ExternalIcon, PlayIcon } from '../components/Icons.jsx';
import { SocialCards } from '../components/SocialCards.jsx';

function VideoPlayer({ video, poster = true }) {
  const [active, setActive] = useState(!poster);

  if (!active) {
    return (
      <button
        type="button"
        className="player player--facade"
        onClick={() => setActive(true)}
        aria-label={`Play ${video.title} — official Chudy Almeida video`}
      >
        <img
          src={buildYouTubeThumbUrl(video.videoId)}
          alt=""
          width="480"
          height="360"
          decoding="async"
          ref={(el) => {
            if (el?.complete) el.classList.add('is-loaded');
          }}
          onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
          onError={(e) => e.currentTarget.classList.add('is-loaded')}
        />
        <span className="player__play" aria-hidden="true"><PlayIcon /></span>
        <span className="player__label">{video.title}</span>
      </button>
    );
  }

  return (
    <div className="player">
      <iframe
        src={buildYouTubeEmbedUrl(video.videoId, { autoplay: true })}
        title={`${video.title} — official Chudy Almeida video`}
        loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; web-share; compute-pressure"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}

const SHORT_TITLES = {
  'matimba-official': 'Matimba',
  'unshakable-ep-channel': 'Unshakable',
  'issues-official': 'Issues',
  'kuma-official': 'Kuma',
};

export default function Media() {
  const ref = useRevealOnMount();
  const [selectedVisual, setSelectedVisual] = useState('reel');
  const [ytActive, setYtActive] = useState(false);

  const activeVideo = useMemo(
    () => videos.find((v) => v.id === selectedVisual) ?? null,
    [selectedVisual],
  );

  const selectVisual = (id) => {
    setSelectedVisual(id);
    setYtActive(false);
  };

  return (
    <main ref={ref} id="main">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow" data-reveal>Visual world</p>
        <div className="page-head__row">
          <PageTitle accent=".">Media</PageTitle>
          <div className="page-head__stats" data-reveal data-reveal-delay="2">
            <div>
              <p className="stat__n">{videos.length + 1}</p>
              <p className="stat__l">Video works</p>
            </div>
            <div>
              <p className="stat__n">{photography.length}</p>
              <p className="stat__l">Promo stills</p>
            </div>
            <div>
              <p className="stat__n">{channels.length}</p>
              <p className="stat__l">Official channels</p>
            </div>
          </div>
        </div>
      </div>

      <section className="section section--widget" aria-labelledby="reel-heading">
        <div className="wrap">
          <WidgetFrame
            kicker="01 · Visual World"
            title={activeVideo ? activeVideo.title : promoReel.title}
            panelKey={selectedVisual}
            controls={(
              <div className="dash-tabs" role="tablist" aria-label="Featured visual selector">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedVisual === 'reel'}
                  className={`dash-tab${selectedVisual === 'reel' ? ' is-active' : ''}`}
                  onClick={() => selectVisual('reel')}
                >
                  Stage Reel
                </button>
                {videos.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="tab"
                    aria-selected={selectedVisual === v.id}
                    className={`dash-tab${selectedVisual === v.id ? ' is-active' : ''}`}
                    onClick={() => selectVisual(v.id)}
                  >
                    {SHORT_TITLES[v.id] ?? v.title}
                  </button>
                ))}
              </div>
            )}
            actions={(
              <a
                className="btn btn--sm"
                href={activeVideo ? activeVideo.url : artist.links.youtube}
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube <ExternalIcon />
              </a>
            )}
          >
            <div className="wf-split wf-split--stage">
              <div className="wf-stage-media">
                {selectedVisual === 'reel' || !activeVideo ? (
                  <div className="dash-visual-stage dash-visual-stage--fill">
                    <video
                      className="dash-video-el"
                      src={promoReel.src}
                      poster={promoReel.poster}
                      controls
                      muted
                      loop
                      playsInline
                      preload="auto"
                      onLoadedData={(e) => e.currentTarget.classList.add('is-loaded')}
                    />
                  </div>
                ) : (
                  <div className="dash-visual-stage dash-visual-stage--fill">
                    {ytActive ? (
                      <iframe
                        className="dash-iframe"
                        src={buildYouTubeEmbedUrl(activeVideo.videoId, { autoplay: true })}
                        title={`${activeVideo.title} — official Chudy Almeida YouTube visual`}
                        allow="autoplay; encrypted-media; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    ) : (
                      <button
                        type="button"
                        className="player player--facade dash-yt-facade"
                        onClick={() => setYtActive(true)}
                        aria-label={`Play ${activeVideo.title} YouTube visual`}
                      >
                        <img
                          src={buildYouTubeThumbUrl(activeVideo.videoId)}
                          alt={`${activeVideo.title} thumbnail`}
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
                )}
              </div>

              <div className="wf-panel">
                <div className="wf-panel__head">
                  <p className="eyebrow eyebrow--plain">
                    {activeVideo ? `${activeVideo.kind} · ${activeVideo.year}` : 'Promotional Reel · HD'}
                  </p>
                  <h2 className="dash-focus-title wf-panel__heading" id="reel-heading">
                    {activeVideo ? activeVideo.title : promoReel.title}
                  </h2>
                  <p className="dash-focus-summary">
                    {activeVideo
                      ? `${activeVideo.subtitle}. Confirmed via ${activeVideo.confirmedBy}.`
                      : `${promoReel.subtitle}. Official stage and studio cuts from Maputo.`}
                  </p>
                </div>

                <ol className="dash-tracks dash-tracks--spacious" aria-label="Official visual queue">
                  <li className="dash-track">
                    <span className="dash-track__num">00</span>
                    <span className="dash-track__name">{promoReel.title}</span>
                    <button
                      type="button"
                      className={`dash-track__play${selectedVisual === 'reel' ? ' is-active' : ''}`}
                      onClick={() => selectVisual('reel')}
                    >
                      Reel
                    </button>
                  </li>
                  {videos.map((v, idx) => (
                    <li className="dash-track" key={v.id}>
                      <span className="dash-track__num">{String(idx + 1).padStart(2, '0')}</span>
                      <span className="dash-track__name">{v.title}</span>
                      <button
                        type="button"
                        className={`dash-track__play${selectedVisual === v.id ? ' is-active' : ''}`}
                        onClick={() => {
                          setSelectedVisual(v.id);
                          setYtActive(true);
                        }}
                      >
                        Play
                      </button>
                    </li>
                  ))}
                </ol>

                <div className="wf-panel__foot">
                  <a className="btn btn--ghost btn--sm" href="#all-videos-heading">
                    Full archive
                  </a>
                  <a className="btn btn--ghost btn--sm" href="#gallery-heading">
                    {photography.length} Promo stills
                  </a>
                </div>
              </div>
            </div>
          </WidgetFrame>
        </div>
      </section>

      <section className="section section--flush" aria-labelledby="all-videos-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Official YouTube</p>
              <h2 className="h2" id="all-videos-heading">The video archive</h2>
            </div>
            <p className="lede">Current-project visuals first, followed by the verified archive.</p>
          </div>
          <div className="video-grid" data-reveal data-reveal-delay="1">
            {videos.map((video) => (
              <article className="video-card" key={video.id}>
                <VideoPlayer video={video} />
                <div className="video-card__copy">
                  <p className="eyebrow eyebrow--plain">{video.kind} · {video.year}</p>
                  <h3>{video.title}</h3>
                  {video.currentProject && <span className="badge">Unshakable</span>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="gallery-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Photography</p>
              <h2 className="h2" id="gallery-heading">Promotional stills</h2>
            </div>
            <span className="badge badge--gold">Artist supplied</span>
          </div>

          <div className="promo-gallery" data-reveal data-reveal-delay="1">
            {photography.map((shot) => (
              <figure className="promo-gallery__card" key={shot.id}>
                <div className="promo-gallery__frame">
                  <img
                    src={shot.src}
                    alt={`${shot.title} — ${shot.caption}`}
                    decoding="async"
                    ref={(el) => {
                      if (el?.complete) el.classList.add('is-loaded');
                    }}
                    onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                    onError={(e) => e.currentTarget.classList.add('is-loaded')}
                  />
                </div>
                <figcaption className="promo-gallery__cap">
                  <b>{shot.title}</b>
                  <span>{shot.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="channels-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Follow &amp; listen</p>
              <h2 className="h2" id="channels-heading">Social &amp; music profiles</h2>
            </div>
          </div>

          <SocialCards profiles={channels} />

          <p className="disclosure" data-reveal>
            <strong>Media policy</strong>
            {mediaDisclosure}
          </p>
        </div>
      </section>
    </main>
  );
}
