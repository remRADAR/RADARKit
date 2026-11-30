/** Official media confirmed from Chudy Almeida’s public YouTube channel and promotional assets. */
import { artist } from './artist.js';

export const promoReel = {
  id: 'promo-stage-reel',
  title: 'Live Stage & Visual Reel',
  subtitle: 'Promotional reel · Chudy Almeida',
  src: '/media/promo/promo-reel.mp4',
  poster: '/media/promo/image-1.jpg',
};

export const videos = [
  { id: 'matimba-official', title: 'Matimba', subtitle: 'Official video · Unshakable · 2026', kind: 'Official video', year: 2026, currentProject: true, provider: 'youtube', videoId: 'tzdEEsPFtIA', url: 'https://www.youtube.com/watch?v=tzdEEsPFtIA', confirmedBy: 'Chudy Almeida official YouTube channel' },
  { id: 'catch-your-vibe', title: 'Catch Your Vibe', subtitle: 'Official upload · featuring Benzin Bushman', kind: 'Official upload', year: 2022, provider: 'youtube', videoId: 'P16HarTR3bo', url: 'https://www.youtube.com/watch?v=P16HarTR3bo', confirmedBy: 'Chudy Almeida official YouTube channel' },
  { id: 'if-i-have-you', title: 'If I Have You', subtitle: 'Official video', kind: 'Official video', year: 2020, provider: 'youtube', videoId: 'TFPedU-0fs0', url: 'https://www.youtube.com/watch?v=TFPedU-0fs0', confirmedBy: 'Chudy Almeida official YouTube channel' },
  { id: 'nakurandza', title: 'Nakurandza', subtitle: 'Official upload', kind: 'Official upload', year: 2019, provider: 'youtube', videoId: 'J8xVcNZlkF4', url: 'https://www.youtube.com/watch?v=J8xVcNZlkF4', confirmedBy: 'Chudy Almeida official YouTube channel' },
];

export const channels = artist.profileLinks;

export const photography = [
  { id: 'promo-1', title: 'Stage Performance I', caption: 'Live vocal performance · Cobalt series', src: '/media/promo/image-1.jpg', ratio: '2 / 3', isPlaceholder: false },
  { id: 'promo-2', title: 'Stage Performance II', caption: 'Broadcast studio appearance', src: '/media/promo/image-2.jpg', ratio: '2 / 3', isPlaceholder: false },
  { id: 'promo-3', title: 'Television Spotlight', caption: 'Live set · Silver series', src: '/media/promo/image-3.jpg', ratio: '2 / 3', isPlaceholder: false },
  { id: 'promo-4', title: 'Studio Interview', caption: 'On-air conversation & acoustic session', src: '/media/promo/image-4.jpg', ratio: '2 / 3', isPlaceholder: false },
  { id: 'promo-5', title: 'Stage Performance III', caption: 'Live vocal set · Silver series', src: '/media/promo/image-5.jpg', ratio: '2 / 3', isPlaceholder: false },
];

export const mediaDisclosure = 'Videos are listed from Chudy Almeida’s public YouTube channel alongside promotional stage photography and reel supplied for the portfolio.';
export default { promoReel, videos, channels, photography, mediaDisclosure };
