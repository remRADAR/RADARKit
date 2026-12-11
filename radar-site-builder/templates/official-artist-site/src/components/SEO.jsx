import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { artist } from '../content/artist.js';
import { site } from '../content/site.js';

const OG_IMAGE = '/media/og-chudyalmeida.jpg';
const OG_IMAGE_ALT = 'Chudy Almeida performing live, with blue hair, holding a microphone';

const pageMeta = {
  '/': {
    title: `${artist.displayName} — Official Artist Portfolio`,
    description: 'Chudy Almeida is a Mozambican singer and songwriter from Maputo. Singing since the age of seven, she moves across marrabenta, Afrobeat and Amapiano — most recently the 2026 Unshakable EP.',
    type: 'website',
  },
  '/latest': {
    title: `Latest Release — ${artist.displayName}`,
    description: `Listen to the latest release from ${artist.displayName} and explore the full catalogue.`,
    type: 'website',
  },
  '/catalog': {
    title: `Music Catalogue — ${artist.displayName}`,
    description: `Explore the official catalogue of ${artist.displayName}, including Unshakable, singles and early releases from the public platform catalogue.`,
    type: 'website',
  },
  '/press': {
    title: `Press & Features — ${artist.displayName}`,
    description: `Verified public profiles and coverage of ${artist.displayName}, including Unshakable, Matimba and her Maputo roots.`,
    type: 'website',
  },
  '/media': {
    title: `Official Videos & Media — ${artist.displayName}`,
    description: `Watch official Chudy Almeida videos including Matimba, Catch Your Vibe, If I Have You and Nakurandza from the artist’s public YouTube channel.`,
    type: 'website',
  },
  '/artist': {
    title: `Artist Profile — ${artist.displayName}`,
    description: `Read the artist profile for ${artist.displayName}, a Mozambican singer and songwriter from Maputo.`,
    type: 'profile',
  },
};

function setMeta(name, content, attribute = 'name') {
  let el = document.head.querySelector(`meta[${attribute}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function SEO() {
  const { pathname } = useLocation();

  useEffect(() => {
    const basePath = pathname.startsWith('/catalog/') ? '/catalog' : pathname;
    const meta = pageMeta[basePath] ?? {
      title: `Page not found — ${artist.displayName}`,
      description: `This page is not part of ${artist.displayName}’s official portfolio.`,
      type: 'website',
    };
    const canonical = `${site.url}${pathname === '/' ? '/' : pathname}`;
    document.title = meta.title;
    setMeta('description', meta.description);
    setMeta('robots', pageMeta[basePath] ? 'index, follow' : 'noindex, follow');
    setMeta('og:type', meta.type, 'property');
    setMeta('og:title', meta.title, 'property');
    setMeta('og:description', meta.description, 'property');
    setMeta('og:url', canonical, 'property');
    setMeta('og:site_name', artist.displayName, 'property');
    setMeta('og:image', `${site.url}${OG_IMAGE}`, 'property');
    setMeta('og:image:alt', OG_IMAGE_ALT, 'property');
    setMeta('og:image:width', '1200', 'property');
    setMeta('og:image:height', '630', 'property');
    setMeta('twitter:card', 'summary_large_image');
    setMeta('twitter:title', meta.title);
    setMeta('twitter:description', meta.description);
    setMeta('twitter:image', `${site.url}${OG_IMAGE}`);
    setMeta('twitter:image:alt', OG_IMAGE_ALT);

    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;
  }, [pathname]);

  return null;
}
