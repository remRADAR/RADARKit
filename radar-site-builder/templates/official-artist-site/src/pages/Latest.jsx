import { Link } from 'react-router-dom';
import { PageTitle } from '../components/MotionKit.jsx';
import { ExternalIcon, ArrowIcon } from '../components/Icons.jsx';
import { ReleaseArtwork } from '../components/ReleaseArtwork.jsx';
import { allReleases, catalogStats, latestRelease } from '../lib/catalog.js';
import { artist } from '../content/artist.js';

export default function Latest() {
  const latest = latestRelease();
  const links = latest?.links ?? [];

  return (
    <main id="main" className="latest-page">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow">Latest release</p>
        <div className="page-head__row">
          <PageTitle accent=".">{latest?.title ?? 'Latest'}</PageTitle>
          <div className="page-head__stats" aria-label="Latest release summary">
            <div><p className="stat__n">{latest?.year ?? '—'}</p><p className="stat__l">Release year</p></div>
            <div><p className="stat__n">{links.length}</p><p className="stat__l">Verified destinations</p></div>
            <div><p className="stat__n">{catalogStats.total}</p><p className="stat__l">Catalogue entries</p></div>
          </div>
        </div>
      </div>

      <section className="section section--widget" aria-labelledby="latest-heading">
        <div className="wrap">
          <div className="latest-panel">
            <div className="latest-panel__art"><ReleaseArtwork release={latest} /></div>
            <div className="latest-panel__copy">
              <p className="eyebrow eyebrow--plain">{latest?.kind} · {latest?.year}</p>
              <h2 className="latest-panel__title" id="latest-heading">{latest?.title}</h2>
              <p className="latest-panel__writing">{latest?.summary}</p>
              {latest?.note && <p className="latest-panel__note">{latest.note}</p>}
              <div className="latest-panel__actions">
                {links.map((link) => (
                  <a className="btn btn--sm" key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.platform} <ExternalIcon />
                  </a>
                ))}
                <Link className="btn btn--ghost btn--sm" to={`/catalog/${latest?.id}`}>Release details <ArrowIcon /></Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="latest-context-heading">
        <div className="wrap latest-context">
          <div>
            <p className="eyebrow">Stream context</p>
            <h2 className="h2" id="latest-context-heading">One latest panel, one full catalogue.</h2>
            <p className="lede">Use the verified platform destinations above for the current project, then move through the complete artist-owned archive below.</p>
          </div>
          <div className="latest-context__list">
            {allReleases.map((release, index) => (
              <Link className={`latest-context__row${release.id === latest?.id ? ' is-latest' : ''}`} key={release.id} to={`/catalog/${release.id}`}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <strong>{release.title}</strong>
                <small>{release.kind} · {release.year ?? 'Undated'}{release.credit ? ` · ${release.credit}` : ''}</small>
                <ArrowIcon />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--flush" aria-label="Latest release link status">
        <div className="wrap">
          <p className="disclosure"><strong>Source status</strong>{artist.displayName}&apos;s latest release panel shows only catalogue links already present in the checked source record. Upcoming release links are staged in the local artist dashboard until authenticated persistence is connected.</p>
        </div>
      </section>
    </main>
  );
}
