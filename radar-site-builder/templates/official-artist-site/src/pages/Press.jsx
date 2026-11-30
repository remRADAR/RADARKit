import { Link } from 'react-router-dom';
import { press, pressNote } from '../content/press.js';
import { useRevealOnMount } from '../components/Img.jsx';
import { PageTitle } from '../components/MotionKit.jsx';
import { WidgetFrame } from '../components/WidgetFrame.jsx';
import { ExtLink, Verified } from '../components/ReleaseRow.jsx';
import { ReleaseArtwork } from '../components/ReleaseArtwork.jsx';
import { ArrowIcon, ExternalIcon } from '../components/Icons.jsx';
import { useSpringHover } from '../motion/hooks.js';
import { SPRINGS } from '../motion/spec.js';

/**
 * A press item. The card's lift is driven by the prompt's card spring (260/22)
 * instead of a fixed 520ms transition; the -4px end state is the site's own.
 */
function PressItem({ item, delay }) {
  const { ref } = useSpringHover(SPRINGS.portfolioCard);

  return (
    <article
      className="press-item"
      ref={ref}
      data-spring="press"
      data-reveal
      data-reveal-delay={delay}
    >
      <div className="press-item__meta">
        <p className="press-item__outlet">{item.outlet}</p>
        <p className="press-item__date">{item.dateLabel}</p>
        <p className="micro">{item.kind}</p>
      </div>

      <div className="press-item__image" aria-hidden="true">
        <ReleaseArtwork release={{ title: item.outlet, kind: item.kind, year: item.published?.slice(0, 4) }} compact />
      </div>

      <div>
        <h3 className="press-item__title">{item.title}</h3>
        <p className="press-item__summary">{item.summary}</p>
        {item.verificationNote && (
          <p className="press-item__note">{item.verificationNote}</p>
        )}
      </div>

      <div className="press-item__tail">
        {item.url ? (
          <>
            <ExtLink
              href={item.url}
              label={`${item.title} — ${item.outlet}`}
              className="btn btn--ghost btn--sm"
            >
              Read
            </ExtLink>
            <Verified verified={item.verified}>
              {item.verified ? 'Verified' : 'Awaiting check'}
            </Verified>
          </>
        ) : (
          <span className="badge">Archive only</span>
        )}
      </div>
    </article>
  );
}

export default function Press() {
  const ref = useRevealOnMount();
  const linked = press.filter((p) => p.url);
  const archived = press.length - linked.length;

  return (
    <main ref={ref} id="main">
      <div className="wrap page-head page-head--compact">
        <p className="eyebrow" data-reveal>Editorial</p>
        <div className="page-head__row">
          <PageTitle accent=".">Press</PageTitle>
          <div className="page-head__stats" data-reveal data-reveal-delay="2">
            <div>
              <p className="stat__n">{press.length}</p>
              <p className="stat__l">Featured items</p>
            </div>
            <div>
              <p className="stat__n">{linked.length}</p>
              <p className="stat__l">With verified link</p>
            </div>
            <div>
              <p className="stat__n">{archived}</p>
              <p className="stat__l">Archive only</p>
            </div>
          </div>
        </div>
      </div>

      <section className="section section--widget" aria-label="Press highlights">
        <div className="wrap">
          <WidgetFrame
            kicker="05 · Editorial"
            title="Verified Interviews & Profiles"
            panelKey="press-frame"
            actions={(
              <Link className="btn btn--sm" to="/artist">
                Artist EPK <ArrowIcon />
              </Link>
            )}
          >
            <div className="wf-split wf-split--portrait">
              <div className="wf-media-portrait">
                <img
                  src="/media/promo/image-2.jpg"
                  alt="Chudy Almeida press feature portrait"
                  decoding="async"
                  ref={(el) => {
                    if (el?.complete) el.classList.add('is-loaded');
                  }}
                  onLoad={(e) => e.currentTarget.classList.add('is-loaded')}
                  onError={(e) => e.currentTarget.classList.add('is-loaded')}
                />
                <div className="dash-release__scrim" aria-hidden="true" />
                <div className="dash-release__overlay">
                  <span className="eyebrow eyebrow--plain">Editorial Archive</span>
                  <p className="dash-release__title">Press &amp; Media</p>
                </div>
              </div>

              <div className="wf-panel">
                <div className="wf-panel__head">
                  <p className="eyebrow eyebrow--plain">Selected coverage</p>
                  <p className="dash-focus-summary">
                    Media features and profiles published in their original wording, newest first.
                  </p>
                </div>

                <div className="dash-press-cards">
                  {press.map((item) => {
                    const Tag = item.url ? 'a' : 'div';
                    const props = item.url
                      ? { href: item.url, target: '_blank', rel: 'noopener noreferrer' }
                      : {};
                    return (
                      <Tag key={item.id} className="dash-press-card" {...props}>
                        <div className="dash-press-card__top">
                          <span className="eyebrow eyebrow--plain">
                            {item.outlet} · {item.dateLabel}
                          </span>
                          {item.url ? (
                            <ExternalIcon />
                          ) : (
                            <span className="micro">Archive only</span>
                          )}
                        </div>
                        <strong>{item.title}</strong>
                        <p>{item.summary}</p>
                      </Tag>
                    );
                  })}
                </div>

                <div className="wf-panel__foot">
                  <Link className="btn btn--ghost btn--sm" to="/media">
                    Media Archive <ArrowIcon />
                  </Link>
                  <a className="btn btn--ghost btn--sm" href="#press-list-heading">
                    Full citations
                  </a>
                </div>
              </div>
            </div>
          </WidgetFrame>
        </div>
      </section>

      <section className="section section--flush" aria-labelledby="press-list-heading">
        <div className="wrap">
          <h2 className="visually-hidden" id="press-list-heading">Coverage</h2>

          <div className="press-list">
            {press.map((item, i) => (
              <PressItem key={item.id} item={item} delay={String(i % 3)} />
            ))}
          </div>

          <p className="disclosure" data-reveal>
            <strong>Archive policy</strong>
            {pressNote} Coverage is recorded with its original headline; headlines are not rewritten.
          </p>
        </div>
      </section>
    </main>
  );
}
