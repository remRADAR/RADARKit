/** Site-level copy and navigation. */
export const site = {
  title: 'Chudy Almeida',
  tagline: 'Official artist portfolio',
  description: 'The official portfolio of Chudy Almeida — a Mozambican singer and songwriter from Maputo. Catalogue, press, media and artist profile.',
  url: 'https://chudyalmeida.com',
  artDirectionNote: 'Editorial study for the artist. Portraits and release artwork remain placeholders until cleared assets are supplied by the artist or management.',
};
export const nav = [
  { to: '/', label: 'Home', index: '01' },
  { to: '/catalog', label: 'Catalog', index: '02' },
  { to: '/press', label: 'Press', index: '03' },
  { to: '/media', label: 'Media', index: '04' },
  { to: '/artist', label: 'Artist', index: '05' },
];
export const homeCopy = {
  eyebrow: 'Maputo · Mozambique · Global citizen',
  catalogLabel: 'Latest release',
  mediaHeading: 'On screen',
  mediaLede: 'Official visuals and uploads from Chudy Almeida’s public channel.',
  pressHeading: 'In print',
  pressLede: 'Selected public profiles and coverage.',
  marqueeItems: ['Chudy Almeida', 'Marrabenta', 'Afrobeat', 'Amapiano', 'Maputo', 'Unshakable'],
};
export default { site, nav, homeCopy };
