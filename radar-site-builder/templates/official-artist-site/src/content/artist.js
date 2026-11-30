/**
 * Chudy Almeida identity and source-aware artist file.
 * Public claims are kept close to the source records in src/content/sources.js.
 */
export const artist = {
  displayName: 'Chudy Almeida',
  monogram: 'CA',
  roleLine: 'Singer · Songwriter · Vocalist',
  originLine: 'Maputo, Mozambique · 🇲🇿 🇳🇱 🇳🇬',
  genreLine: 'Marrabenta · Afrobeat · Amapiano',
  label: 'Independent artist',
  shortBio:
    'Mozambican singer and songwriter Chudy Almeida makes music across marrabenta, Afrobeat and Amapiano, with a voice rooted in Maputo and open to the world.',
  longBio: [
    'Piedade Almeida Tamele, known professionally as Chudy Almeida, is a Mozambican singer and songwriter from Maputo. Public biographies say her love of singing began early, after she watched the TVM1 programme Masseve at age seven.',
    'Her public catalogue moves across marrabenta, Afrobeat and Amapiano. The 2026 Unshakable EP brings together five songs — Matimba, Guilty Pleasure, Wine Me Slow, Soulmate and Mama — while her official channels continue to document a distinctly cross-border artist identity.',
  ],
  genres: ['Marrabenta', 'Afrobeat', 'Amapiano', 'Afrosounds'],
  themes: ['Strength', 'Love', 'Self-belief', 'Home', 'Global movement'],
  links: {
    appleMusic: 'https://music.apple.com/us/artist/chudy-almeida/1582666047',
    audiomack: 'https://audiomack.com/chudy-almeida',
    spotify: 'https://open.spotify.com/artist/54kz1EebHk1XuxnIp51aw8',
    youtube: 'https://www.youtube.com/@chudyalmeida',
    instagram: 'https://www.instagram.com/chudyalmeidaa/',
    facebook: 'https://www.facebook.com/chudy.tamele',
  },
  profileLinks: [
    { id: 'spotify', label: 'Spotify', handle: 'Chudy Almeida', role: 'Streaming' },
    { id: 'appleMusic', label: 'Apple Music', handle: 'Chudy Almeida', role: 'Streaming and releases' },
    { id: 'audiomack', label: 'Audiomack', handle: '@chudy-almeida', role: 'Streaming and releases' },
    { id: 'youtube', label: 'YouTube', handle: '@chudyalmeida', role: 'Official videos' },
    { id: 'instagram', label: 'Instagram', handle: '@chudyalmeidaa', role: 'Visuals and updates' },
    { id: 'facebook', label: 'Facebook', handle: 'Chudy Almeida', role: 'Public updates' },
  ],
  contact: {
    booking: null,
    press: null,
    management: 'radarcharts@icloud.com',
    note: 'The management email is reproduced from Chudy Almeida’s public Instagram bio. Booking and press contacts remain unpublished until separately confirmed.',
  },
};

artist.profileLinks = artist.profileLinks.map((profile) => ({ ...profile, url: artist.links[profile.id] }));

export const career = [
  { id: 'origin', year: null, label: 'Origin', title: 'Maputo, Mozambique', body: 'Portal da Música Moçambicana and Music In Africa identify Chudy Almeida with Maputo, Mozambique.', status: 'confirmed', sourceIds: ['portal-da-musica', 'musicinafrica'] },
  { id: 'early-love', year: null, label: 'Early musical life', title: 'Singing became a calling at seven', body: 'Two public biographies say Chudy’s passion for music grew after watching the Masseve programme on TVM1 at age seven.', status: 'confirmed', sourceIds: ['portal-da-musica', 'moz-entretenimento'] },
  { id: 'first-catalogue', year: 2017, label: 'Discography', title: 'Sonho e Vida', body: 'Portal da Música lists Sonho e Vida, released through Vidisco in 2017.', status: 'confirmed', sourceIds: ['portal-da-musica'] },
  { id: 'self-love', year: 2021, label: 'Single', title: 'Self Love', body: 'Apple Music and Spotify list Self Love among Chudy Almeida’s early platform releases.', status: 'confirmed', sourceIds: ['apple', 'spotify'] },
  { id: 'unshakable', year: 2026, label: 'EP', title: 'Unshakable — five songs', body: 'Audiomack lists Unshakable as a five-song release dated 4 July 2026, including Matimba, Guilty Pleasure, Wine Me Slow, Soulmate and Mama.', status: 'confirmed', sourceIds: ['audiomack-ep', 'apple'] },
];

export const openQuestions = [
  { id: 'birth-year', question: 'Birth year and age', detail: '30 September 1983 is reported by two Mozambican biographies, but current age displays vary by site. The site uses the reported date and does not calculate an age.', },
  { id: 'management', question: 'Management scope', detail: 'The public Instagram bio lists radarcharts@icloud.com as “Mgnt”. The role and remit of that address are not independently documented.', },
  { id: 'catalogue-completeness', question: 'Catalogue completeness', detail: 'The release list is assembled from Apple Music, Spotify and Audiomack platform listings plus the Portal da Música entry. It should be reconciled against the distributor account.', },
  { id: 'credits', question: 'Production credits', detail: 'Producer, mixing and mastering credits are omitted until a primary credit sheet or distributor record is supplied.', },
];

export default artist;
