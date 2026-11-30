import { artist, career, openQuestions } from '../content/artist.js';
import { sources } from '../content/sources.js';
import { catalogStats } from '../lib/catalog.js';
import { useRevealOnMount } from '../components/Img.jsx';
import { PageTitle } from '../components/MotionKit.jsx';
import { WidgetFrame } from '../components/WidgetFrame.jsx';
import { Verified } from '../components/ReleaseRow.jsx';
import { ChevronIcon, DownloadIcon, ExternalIcon, PlatformIcon } from '../components/Icons.jsx';
import { SocialCards } from '../components/SocialCards.jsx';
import { art } from '../lib/artwork.js';

const EPK_PATH = '/downloads/chudy-almeida-epk.pdf';

export default function Artist() {
  const ref = useRevealOnMount();

  return (
    <main ref={ref} id="main">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow" data-reveal>Artist profile &amp; press kit</p>
        <div className="page-head__row">
          <PageTitle>{artist.displayName}</PageTitle>
          <div className="page-head__stats" data-reveal data-reveal-delay="2">
            <div>
              <p className="stat__n">{catalogStats.total}</p>
              <p className="stat__l">Catalogued releases</p>
            </div>
            <div>
              <p className="stat__n">{artist.genres.length}</p>
              <p className="stat__l">Primary genres</p>
            </div>
            <div>
              <p className="stat__n">1</p>
              <p className="stat__l">Project (EP)</p>
            </div>
          </div>
        </div>
      </div>

      {/* --------------------------------------------------- studio frame */}
      <section className="section section--widget" aria-labelledby="bio-heading">
        <div className="wrap">
          <WidgetFrame
            kicker="03 · Artist & EPK"
            title={`${artist.displayName} — ${artist.originLine}`}
            panelKey="artist-frame"
            actions={(
              <a className="btn btn--sm" href={EPK_PATH} download>
                Download EPK <DownloadIcon />
              </a>
            )}
          >
            <div className="wf-split wf-split--portrait">
              <div className="wf-media-portrait">
                <img
                  src={art.profilePortrait.src}
                  alt={art.profilePortrait.alt}
                  width={art.profilePortrait.width}
                  height={art.profilePortrait.height}
                  decoding="async"
                  fetchpriority="high"
                  ref={(el) => {
                    if (el?.complete) el.classList.add('is-loaded');
                  }}
                  onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                  onError={(e) => e.currentTarget.classList.add('is-loaded')}
                />
                <div className="dash-release__scrim" aria-hidden="true" />
                <div className="dash-release__overlay">
                  <span className="eyebrow eyebrow--plain">Maputo · Independent</span>
                  <p className="dash-release__title">{artist.displayName}</p>
                </div>
              </div>

              <div className="wf-panel">
                <div className="wf-panel__head">
                  <p className="eyebrow eyebrow--plain" id="bio-heading">Artist dossier</p>
                  <p className="dash-focus-summary">{artist.longBio[0]}</p>
                </div>

                <dl className="wf-facts">
                  <div>
                    <dt>Based</dt>
                    <dd>{artist.originLine}</dd>
                  </div>
                  <div>
                    <dt>Label</dt>
                    <dd>{artist.label}</dd>
                  </div>
                  <div>
                    <dt>Genres</dt>
                    <dd>{artist.genres.join(' · ')}</dd>
                  </div>
                  <div>
                    <dt>Management</dt>
                    <dd>{artist.contact.management}</dd>
                  </div>
                </dl>

                <div className="dash-social-grid" aria-label="Verified channels">
                  {artist.profileLinks.map((profile) => (
                    <a
                      key={profile.id}
                      href={profile.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="dash-social-tile"
                    >
                      <span className="dash-social-tile__icon" aria-hidden="true">
                        <PlatformIcon kind={profile.id} width="15" height="15" />
                      </span>
                      <div className="dash-social-tile__copy">
                        <strong>{profile.label}</strong>
                        <span>{profile.handle}</span>
                      </div>
                      <ExternalIcon className="dash-social-tile__arrow" width="11" height="11" />
                    </a>
                  ))}
                </div>

                <div className="wf-panel__foot">
                  <a className="btn btn--ghost btn--sm" href="#contact">
                    Management &amp; Enquiries
                  </a>
                  <a className="btn btn--ghost btn--sm" href={EPK_PATH} target="_blank" rel="noopener noreferrer">
                    View PDF <ExternalIcon />
                  </a>
                </div>
              </div>
            </div>
          </WidgetFrame>

          <div className="bio" style={{ marginTop: '2.5rem' }} data-reveal>
            {artist.longBio.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
          </div>

          <div className="tag-row" style={{ marginTop: '1.5rem' }} data-reveal>
            {artist.themes.map((t) => (
              <span className="badge" key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- career */}
      <section className="section" aria-labelledby="career-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Career</p>
              <h2 className="h2" id="career-heading">The record so far</h2>
            </div>
            <p className="micro">Oldest to newest · source-backed entries flagged</p>
          </div>

          <div className="timeline" data-reveal data-reveal-delay="1">
            {career.map((item) => (
              <article className="timeline__row" key={item.id}>
                <div className="timeline__when">
                  <span className="timeline__year">{item.year ?? '—'}</span>
                  <span className="timeline__label">{item.label}</span>
                </div>
                <div>
                  <h3 className="timeline__title">
                    {item.title}
                    <Verified verified={item.status === 'confirmed'}>
                      {item.status === 'confirmed' ? 'Confirmed' : 'Needs review'}
                    </Verified>
                  </h3>
                  <p className="timeline__body">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- EPK ---- */}
      <section className="section" aria-labelledby="epk-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Press kit</p>
              <h2 className="h2" id="epk-heading">Electronic press kit</h2>
            </div>
          </div>

          <div className="epk-download" data-reveal data-reveal-delay="1">
            <div>
              <h3>{artist.displayName} — Artist Profile &amp; EPK</h3>
              <p>
                Biography, career chronology, catalogue summary, official links and the open items awaiting
                artist confirmation. Generated from the same content files that drive this site, so it can
                never drift from the page.
              </p>
            </div>
            <div className="epk-download__actions">
              <a className="btn" href={EPK_PATH} download>
                Download PDF <DownloadIcon />
              </a>
              <a className="btn btn--ghost" href={EPK_PATH} target="_blank" rel="noopener noreferrer">
                View in browser <ExternalIcon />
              </a>
            </div>
          </div>

          <p className="disclosure" data-reveal>
            <strong>Press kit scope</strong>
            The PDF contains only published, sourced information. Booking contact, approved high-resolution
            photography and confirmed production credits are outstanding and are listed as such inside the
            document rather than filled in.
          </p>
        </div>
      </section>

      {/* --------------------------------------------------- open questions */}
      <section className="section" aria-labelledby="pending-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Awaiting confirmation</p>
              <h2 className="h2" id="pending-heading">Deliberately not published</h2>
            </div>
          </div>

          <dl className="pending-list" data-reveal data-reveal-delay="1">
            {openQuestions.map((q) => (
              <div className="pending" key={q.id}>
                <dt>{q.question}</dt>
                <dd>{q.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------------- links */}
      <section className="section" id="contact" aria-labelledby="links-heading">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <div className="section-head__title">
              <p className="eyebrow">Follow &amp; connect</p>
              <h2 className="h2" id="links-heading">Social, music &amp; enquiries</h2>
            </div>
          </div>

          <SocialCards profiles={artist.profileLinks} />

          <p className="disclosure" data-reveal>
            <strong>Booking and press enquiries</strong>
            {artist.contact.note}
          </p>

          <details className="verify" data-reveal style={{ marginTop: '2.5rem' }}>
            <summary>
              Sources &amp; verification notes <ChevronIcon />
            </summary>
            {sources.map((s) => (
              <div className="src-row" key={s.id}>
                <span className={`src-row__status${s.reachable ? '' : ' src-row__status--unchecked'}`}>
                  {s.status}
                </span>
                <div>
                  <strong>{s.title}</strong>
                  <small>
                    {s.publisher} · {s.date}
                    {!s.reachable ? ' · destination not machine-verified' : ''}
                  </small>
                </div>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer">Open</a>
                ) : (
                  <span className="micro">No link</span>
                )}
              </div>
            ))}
          </details>
        </div>
      </section>
    </main>
  );
}
