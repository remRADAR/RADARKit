import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogDisclosure } from '../content/releases.js';
import { catalogStats, featuredRelease, sortedSolo, sortedCollaborations } from '../lib/catalog.js';
import { getDashboardData } from '../lib/dashboard.js';
import { useRevealOnMount } from '../components/Img.jsx';
import { PageTitle } from '../components/MotionKit.jsx';
import { WidgetFrame } from '../components/WidgetFrame.jsx';
import { ReleaseRow, Verified } from '../components/ReleaseRow.jsx';
import { ArrowIcon, ExternalIcon } from '../components/Icons.jsx';

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'solo', label: 'Solo' },
  { id: 'collaboration', label: 'Features' },
  { id: 'ep', label: 'Projects' },
];

export default function Catalog() {
  const ref = useRevealOnMount();
  const [filter, setFilter] = useState('all');
  const [spotifyLoaded, setSpotifyLoaded] = useState(false);
  const [embedIdx, setEmbedIdx] = useState(0);

  const dash = useMemo(() => getDashboardData(), []);
  const latest = useMemo(() => featuredRelease(), []);
  const activeSpotify = dash.spotifyModes[embedIdx] ?? dash.spotifyModes[0];

  // Each filter maps to an explicitly built list — collaborations can never leak
  // into the solo view, and ordering is applied by the shared sorter.
  const view = useMemo(() => {
    if (filter === 'solo') return { solo: sortedSolo, collab: [] };
    if (filter === 'collaboration') return { solo: [], collab: sortedCollaborations };
    if (filter === 'ep') return { solo: sortedSolo.filter((r) => r.kind === 'EP'), collab: [] };
    return { solo: sortedSolo, collab: sortedCollaborations };
  }, [filter]);

  const count = view.solo.length + view.collab.length;

  return (
    <main ref={ref} id="main">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow" data-reveal>Body of work</p>
        <div className="page-head__row">
          <PageTitle accent=".">Catalogue</PageTitle>
          <div className="page-head__stats" data-reveal data-reveal-delay="2">
            <div>
              <p className="stat__n">{catalogStats.solo}</p>
              <p className="stat__l">Solo releases</p>
            </div>
            <div>
              <p className="stat__n">{catalogStats.collaborations}</p>
              <p className="stat__l">Collaborations</p>
            </div>
            <div>
              <p className="stat__n">
                {catalogStats.years.min}–{String(catalogStats.years.max).slice(2)}
              </p>
              <p className="stat__l">Documented span</p>
            </div>
          </div>
        </div>
      </div>

      <section className="section section--widget" aria-labelledby="catalog-body">
        <div className="wrap">
          <WidgetFrame
            kicker="04 · Catalogue"
            title={`${count} ${count === 1 ? 'release' : 'releases'} indexed`}
            panelKey={`${filter}-${activeSpotify?.id}`}
            controls={(
              <div className="dash-tabs" role="group" aria-label="Filter the catalogue">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={filter === f.id}
                    className={`dash-tab${filter === f.id ? ' is-active' : ''}`}
                    onClick={() => setFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            )}
            actions={(
              <Link className="btn btn--sm" to={`/catalog/${latest.id}`}>
                {latest.title} EP <ArrowIcon />
              </Link>
            )}
          >
            <div className="wf-split wf-split--portrait">
              <div className="wf-media-portrait">
                <img
                  src="/media/promo/image-3.jpg"
                  alt="Chudy Almeida catalogue showcase portrait"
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
                    {catalogStats.years.min}–{catalogStats.years.max} Archive
                  </span>
                  <p className="dash-release__title">{latest.title}</p>
                </div>
              </div>

              <div className="wf-panel">
                <div className="dash-cell__head">
                  <div className="dash-cell__title-group">
                    <span className="eyebrow eyebrow--plain">Spotify Live Stream</span>
                    <h2 className="dash-cell__title">
                      {activeSpotify?.label ?? 'Streaming Audio'}
                    </h2>
                  </div>

                  <div className="dash-tabs" role="tablist" aria-label="Spotify player source">
                    {dash.spotifyModes.map((mode, idx) => (
                      <button
                        key={mode.id}
                        type="button"
                        role="tab"
                        aria-selected={embedIdx === idx}
                        className={`dash-tab${embedIdx === idx ? ' is-active' : ''}`}
                        onClick={() => {
                          setEmbedIdx(idx);
                          setSpotifyLoaded(false);
                        }}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>

                {activeSpotify && (
                  <div className={`dash-spotify-shell${spotifyLoaded ? ' is-loaded' : ''}`}>
                    <iframe
                      key={activeSpotify.embedUrl}
                      src={activeSpotify.embedUrl}
                      height="152"
                      title={`${activeSpotify.label} — Spotify player`}
                      loading="lazy"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      onLoad={() => setSpotifyLoaded(true)}
                    />
                  </div>
                )}

                <div className="dash-mini-catalog">
                  <div className="dash-mini-catalog__row">
                    {dash.recentReleases.slice(0, 4).map((rel) => (
                      <Link key={rel.id} to={`/catalog/${rel.id}`} className="dash-mini-rel">
                        <strong>{rel.title}</strong>
                        <span>{rel.kind} · {rel.year}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                {activeSpotify && (
                  <div className="wf-panel__foot">
                    <a
                      className="btn btn--ghost btn--sm"
                      href={activeSpotify.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Spotify <ExternalIcon />
                    </a>
                    <span className="micro">Newest first · verified sources flagged</span>
                  </div>
                )}
              </div>
            </div>
          </WidgetFrame>
        </div>
      </section>

      <section className="section section--flush" aria-labelledby="catalog-body">
        <div className="wrap">
          <h2 className="visually-hidden" id="catalog-body">Releases</h2>

          {view.solo.length > 0 && (
            <section aria-labelledby="solo-heading" data-reveal>
              <div className="group-head">
                <h2 id="solo-heading">Solo releases</h2>
                <p>{view.solo.length} entries · newest first</p>
              </div>
              <ul className="rel-list">
                {view.solo.map((r) => (
                  <ReleaseRow key={r.id} release={r} showTracks={r.kind === 'EP'} />
                ))}
              </ul>
            </section>
          )}

          {view.collab.length > 0 && (
            <section aria-labelledby="collab-heading" id="collaborations" data-reveal>
              <div className="group-head">
                <h2 id="collab-heading">Collaborations &amp; features</h2>
                <p>{view.collab.length} entries · newest first</p>
              </div>
              <ul className="rel-list">
                {view.collab.map((r) => (
                  <ReleaseRow key={r.id} release={r} />
                ))}
              </ul>
            </section>
          )}

          {count === 0 && (
            <p className="empty-note">No releases match this filter.</p>
          )}

          <div className="disclosure" data-reveal>
            <strong>Catalog status</strong>
            {catalogDisclosure}
          </div>

          <div className="disclosure" data-reveal>
            <strong>How to read the badges</strong>
            <span style={{ display: 'inline-flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Verified verified>Confirmed</Verified>
              <span>Official destination reachable and matched to the record.</span>
            </span>
            <br />
            <span style={{ display: 'inline-flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Verified verified={false}>Needs review</Verified>
              <span>Credits, month or exact split-artist listing still to be confirmed with the distributor.</span>
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
