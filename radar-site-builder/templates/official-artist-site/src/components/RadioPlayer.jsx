import { createContext, useContext, useMemo, useState } from 'react';
import { videos } from '../content/media.js';
import { artist } from '../content/artist.js';
import { ReleaseArtwork } from './ReleaseArtwork.jsx';
import { ArrowIcon, ArrowLeftIcon, CloseIcon, ExternalIcon } from './Icons.jsx';

const RadioContext = createContext(null);

export function RadioProvider({ children }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const queue = useMemo(() => videos.filter((video) => video.videoId && video.confirmedBy), []);
  const active = activeIndex === null ? null : queue[activeIndex] ?? null;

  const play = (video = queue[0]) => {
    const index = queue.findIndex((item) => item.id === video?.id);
    if (index >= 0) setActiveIndex(index);
  };
  const stop = () => setActiveIndex(null);
  const step = (direction) => {
    if (queue.length < 2 || activeIndex === null) return;
    setActiveIndex((activeIndex + direction + queue.length) % queue.length);
  };

  const value = { queue, active, activeIndex, play, stop, step };
  return (
    <RadioContext.Provider value={value}>
      {children}
      <RadioDock {...value} />
    </RadioContext.Provider>
  );
}

export function useRadio() {
  const value = useContext(RadioContext);
  if (!value) throw new Error('useRadio must be used inside RadioProvider');
  return value;
}

function RadioDock({ queue, active, activeIndex, stop, step }) {
  if (!active) return null;
  const position = activeIndex + 1;
  const frameUrl = `https://www.youtube-nocookie.com/embed/${active.videoId}?autoplay=1&controls=1&rel=0&modestbranding=1`;

  return (
    <aside className="radio-dock" aria-label="Chudy Almeida listening player">
      <div className="radio-dock__info">
        <div className="radio-dock__heading">
          <div className="radio-dock__cover">
            <ReleaseArtwork release={{ title: active.title, kind: 'Official video' }} compact />
          </div>
          <div>
            <p className="eyebrow eyebrow--plain">Verified listening · {String(position).padStart(2, '0')} / {String(queue.length).padStart(2, '0')}</p>
            <h2>{active.title}</h2>
            <p>{active.subtitle} · Official YouTube source</p>
          </div>
        </div>
        {queue.length < 2 && <small>Only one confirmed playable source is available. More catalogue audio awaits verified stream URLs.</small>}
        <div className="radio-dock__actions" aria-label="Playlist controls">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(-1)} disabled={queue.length < 2} aria-label="Previous track">
            <ArrowLeftIcon width="13" height="13" /> Prev
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => step(1)} disabled={queue.length < 2} aria-label="Next track">
            Next <ArrowIcon width="13" height="13" />
          </button>
          <a className="btn btn--ghost btn--sm" href={active.url} target="_blank" rel="noopener noreferrer">
            Open <ExternalIcon width="12" height="12" />
          </a>
          <button type="button" className="btn btn--ghost btn--sm" onClick={stop} aria-label="Stop and close player">
            <CloseIcon width="13" height="13" /> Close
          </button>
        </div>
      </div>
      <div className="radio-dock__frame">
        <iframe
          key={active.id}
          src={frameUrl}
          title={`${artist.displayName} — ${active.title} official video player`}
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </aside>
  );
}
