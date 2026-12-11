import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { nav, site } from '../content/site.js';
import { artist } from '../content/artist.js';
import { featuredRelease } from '../lib/catalog.js';
import { useScrollLock } from '../lib/motion.js';
import { ArrowUpIcon, CloseIcon, ExternalIcon, MenuIcon } from './Icons.jsx';

function Wordmark() {
  return (
    <Link to="/" className="wordmark" aria-label={`${artist.displayName} — home`}>
      <b>{artist.displayName}</b>
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const location = useLocation();
  const firstRender = useRef(true);
  const latest = featuredRelease() ?? { id: 'catalogue-pending', title: 'Catalogue pending' };

  useScrollLock(open);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer on route change and after the first paint.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className={`hdr${solid || open ? ' hdr--solid' : ''}${open ? ' hdr--open' : ''}`}>
        <div className="wrap hdr__inner">
          <Wordmark />

          <nav className="nav" aria-label="Primary">
            {nav.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav__link">
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hdr__aside">
            <Link className="hdr__latest" to="/latest" aria-label={`Latest release: ${latest.title}`}>
              <span className="hdr__latest-mark" aria-hidden="true">{artist.monogram}</span>
              <span className="hdr__latest-copy"><small>Latest release</small><b>{latest.title}</b></span>
            </Link>
            <button
              className="burger"
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="burger__label">{open ? 'Close' : 'Menu'}</span>
              {open ? <CloseIcon width="13" height="13" /> : <MenuIcon width="14" height="14" />}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div className="drawer" id="mobile-nav">
          <nav aria-label="Mobile">
            <ul className="drawer__list">
              {nav.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    className="drawer__item"
                    onClick={() => setOpen(false)}
                  >
                    <em>{item.index}</em>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="drawer__foot">
            <p className="micro">{artist.originLine}</p>
            <a
              className="btn"
              href={artist.links.appleMusic}
              target="_blank"
              rel="noopener noreferrer"
            >
              Listen on Apple Music <ExternalIcon />
            </a>
          </div>
        </div>
      )}
    </>
  );
}

export function Footer() {
  // The footer index is a disclosure: collapsed by default, opened only on
  // request. Nothing inside it is reachable by keyboard or screen readers
  // while it is closed.
  const [indexOpen, setIndexOpen] = useState(false);

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__bar">
          <p className="foot__name">{artist.displayName}</p>
          <button
            type="button"
            className="foot__toggle"
            aria-expanded={indexOpen}
            aria-controls="footer-index"
            onClick={() => setIndexOpen((v) => !v)}
          >
            <span>{indexOpen ? 'Close' : 'Menu'}</span>
            <span className="foot__toggle-mark" aria-hidden="true">{indexOpen ? '−' : '+'}</span>
          </button>
        </div>

        <div className="foot__index" id="footer-index" hidden={!indexOpen}>
          <nav className="foot__nav" aria-label="Sections">
            {nav.map((item) => (
              <Link key={item.to} to={item.to}>{item.label}</Link>
            ))}
          </nav>

          <nav className="foot__nav" aria-label="Social and music profiles">
            {artist.profileLinks.map((profile) => (
              <a key={profile.id} href={profile.url} target="_blank" rel="noopener noreferrer" className="ext">
                {profile.label} <ExternalIcon />
              </a>
            ))}
          </nav>
        </div>

        <div className="foot__bottom">
          <p>© {new Date().getFullYear()} {artist.displayName}</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Floating back-to-top control. It lives outside the footer and only shows
 * while the end of the site (the footer) is on screen, so it never competes
 * with the content the reader is actually looking at.
 */
export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const end = document.querySelector('.foot');
    if (!end) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      const onScroll = () => {
        const rect = end.getBoundingClientRect();
        setVisible(rect.top < window.innerHeight && rect.bottom > 0);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      return () => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0, rootMargin: '0px 0px -8% 0px' },
    );
    io.observe(end);
    return () => io.disconnect();
  }, []);

  const toTop = () => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      className={`to-top${visible ? ' is-visible' : ''}`}
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      onClick={toTop}
    >
      <span className="to-top__label">Back to top</span>
      <span className="to-top__arrow" aria-hidden="true">
        <ArrowUpIcon width="13" height="13" />
      </span>
    </button>
  );
}
