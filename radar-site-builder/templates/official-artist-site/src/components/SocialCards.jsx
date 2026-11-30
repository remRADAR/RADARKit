import { ExternalIcon, PlatformIcon } from './Icons.jsx';

const CATEGORY_MAP = {
  spotify: 'Streaming',
  appleMusic: 'Streaming',
  audiomack: 'Streaming',
  youtube: 'Video',
  instagram: 'Visuals',
  facebook: 'Community',
};

/**
 * Curated 3-column grid of Chudy Almeida's official streaming and social channels.
 * Ordered so audio streaming occupies row 1 and visual/community channels occupy row 2.
 */
export function SocialCards({ profiles }) {
  return (
    <div className="social-cards" data-reveal data-reveal-delay="1">
      {profiles.map((profile, idx) => (
        <a
          key={profile.id}
          className="social-card"
          href={profile.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${profile.label} — ${profile.handle} (opens in a new tab)`}
        >
          <div className="social-card__top">
            <span className="social-card__icon" aria-hidden="true">
              <PlatformIcon kind={profile.id} />
            </span>
            <span className="social-card__arrow" aria-hidden="true">
              <ExternalIcon />
            </span>
          </div>

          <div className="social-card__body">
            <p className="social-card__kicker">
              {String(idx + 1).padStart(2, '0')} · {CATEGORY_MAP[profile.id] ?? 'Channel'}
            </p>
            <h3 className="social-card__title">{profile.label}</h3>
            <p className="social-card__meta">
              <span>{profile.handle}</span>
              <span aria-hidden="true">·</span>
              <span>{profile.role}</span>
            </p>
          </div>
        </a>
      ))}
    </div>
  );
}
