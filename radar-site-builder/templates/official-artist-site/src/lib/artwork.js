/**
 * Artwork registry.
 *
 * Promotional photography and stage reel sourced from Chudy Almeida's supplied
 * promotional assets folder. Individual release cover plates continue to render
 * cleanly until dedicated square release sleeves are supplied.
 */

export const PLACEHOLDER_ART = '/media/placeholder-art.svg';

const CLEARED_COVERS = new Map();

export function coverFor(release) {
  return CLEARED_COVERS.get(release?.id) ?? null;
}

export function isCoverPending(release) {
  return coverFor(release) === null;
}

export const art = {
  heroWide: {
    src: '/media/promo/image-1.jpg',
    alt: 'Chudy Almeida performing live on stage with cobalt blue hair and a microphone.',
    width: 1080,
    height: 1620,
  },
  artistPortrait: {
    src: '/media/promo/image-1.jpg',
    alt: 'Chudy Almeida performing live on stage in front of a digital video backdrop.',
    width: 1080,
    height: 1620,
  },
  profilePortrait: {
    src: '/media/promo/image-5.jpg',
    alt: 'Chudy Almeida performing on stage in tailored brown blazer and silver hair.',
    width: 1080,
    height: 1620,
  },
};

export default art;
