/** Chudy Almeida catalogue, newest first. Exact release dates are used only when a platform documents them. */
export const soloReleases = [
  {
    id: 'unshakable', title: 'Unshakable', kind: 'EP', year: 2026, sortDate: '2026-07-04', trackCount: 5, featured: true,
    summary: 'A five-song EP shaped around strength, intimacy and forward motion.',
    tracks: ['Matimba', 'Guilty Pleasure', 'Wine Me Slow', 'Soulmate', 'Mama'], verified: true, videoId: 'tzdEEsPFtIA',
    links: [
      { platform: 'Audiomack', url: 'https://audiomack.com/chudy-almeida/album/unshakable', verified: true },
      { platform: 'Apple Music', url: 'https://music.apple.com/us/album/unshakable-ep/6780721631', verified: true },
      { platform: 'Spotify', url: 'https://open.spotify.com/album/4bhuXgfrnQkj41xdiqRLEh', verified: true },
    ], note: null,
  },
  {
    id: 'issues', title: 'Issues', kind: 'Single', year: 2026, sortDate: '2026-05-05', featured: false,
    summary: 'A 2026 single credited to Chudy Almeida across streaming platforms.', verified: true,
    links: [
      { platform: 'Apple Music', url: 'https://music.apple.com/us/album/issues/1896160343?i=6766006709', verified: true },
      { platform: 'Spotify', url: 'https://open.spotify.com/album/4QcWKOc476J2SqByuaPOi0', verified: true },
      { platform: 'YouTube', url: 'https://www.youtube.com/watch?v=OmsLOmu-hMc', verified: true },
    ], note: null,
  },
  {
    id: 'nobody-do-me-like-you', title: 'Nobody Do Me Like You', kind: 'Single', year: 2024, sortDate: '2024-04-15', featured: false,
    summary: 'A 2024 single listed across Chudy Almeida’s official platform catalogue.', verified: true,
    links: [
      { platform: 'Apple Music', url: 'https://music.apple.com/us/album/nobody-do-me-like-you-single/1741349577', verified: true },
      { platform: 'Spotify', url: 'https://open.spotify.com/album/7fFWYHFvSx7dl16oJeYZuW', verified: true },
    ], note: null,
  },
  {
    id: 'catch-your-vibe', title: 'Catch Your Vibe', kind: 'Single', year: 2022, sortDate: '2022-09-01', featured: false,
    summary: 'A collaboration with Benzine listed on Apple Music and the artist’s official YouTube channel.', verified: true, videoId: 'P16HarTR3bo',
    links: [
      { platform: 'Apple Music', url: 'https://music.apple.com/us/album/catch-your-vibe-feat-benzine-single/1644095733', verified: true },
      { platform: 'YouTube', url: 'https://www.youtube.com/watch?v=P16HarTR3bo', verified: true },
    ], note: null,
  },
  {
    id: 'self-love', title: 'Self Love', kind: 'Single', year: 2021, sortDate: '2021-08-20', featured: false,
    summary: 'Early catalogue material listed on Apple Music and Spotify.', verified: true,
    links: [
      { platform: 'Apple Music', url: 'https://music.apple.com/us/album/self-love-single/1582666045', verified: true },
      { platform: 'Spotify', url: 'https://open.spotify.com/album/5XI7MDpkAApMrXxB0KnZHO', verified: true },
    ], note: null,
  },
  {
    id: 'sonho-e-vida', title: 'Sonho e Vida', kind: 'Album', year: 2017, sortDate: '2017-01-01', featured: false,
    summary: 'Portal da Música lists this release with producer Vidisco in 2017; the full track list is not reproduced here.', verified: false,
    links: [{ platform: 'Portal da Música', url: 'https://www.portaldamusica.org.mz/pt/base-de-dados/musicos/chudy-almeida/', verified: true }],
    note: 'Year is documented; exact release date and full catalogue metadata require distributor confirmation.',
  },
];

export const collaborations = [];
export const catalogDisclosure = 'Catalogue assembled from public Apple Music, Spotify, Audiomack, YouTube and Portal da Música listings. Exact credits, release dates and completeness should be reconciled with the artist or distributor account.';
export default { soloReleases, collaborations, catalogDisclosure };
