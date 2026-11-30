import { Link } from 'react-router-dom';
import { ArrowLeftIcon } from './Icons.jsx';

/**
 * Reusable studio Widget Frame shell with stacked hairline deck plates,
 * subtle obsidian surface, and modular split grid shared by the landing pages
 * of the 6 opening showcase cards.
 */
export function WidgetFrame({
  kicker,
  title,
  controls = null,
  actions = null,
  backTo = '/',
  backLabel = '3D Stage',
  aspect169 = true,
  panelKey,
  className = '',
  children,
}) {
  return (
    <div className={`wf-shell ${className}`.trim()}>
      <div className="wf-bar">
        <div className="wf-bar__left">
          {kicker && <span className="wf-bar__kicker">{kicker}</span>}
          {title && <span className="wf-bar__title">{title}</span>}
        </div>

        {controls && <div className="wf-bar__controls">{controls}</div>}

        <div className="wf-bar__right">
          {actions}
          {backTo && (
            <Link className="btn btn--ghost btn--sm" to={backTo}>
              <ArrowLeftIcon /> {backLabel}
            </Link>
          )}
        </div>
      </div>

      <div className="wf-stack">
        <div className="wf-plate wf-plate--back" aria-hidden="true" />
        <div className="wf-plate wf-plate--mid" aria-hidden="true" />

        <div className={`wf-card${aspect169 ? ' wf-card--169' : ''}`}>
          <div className="wf-card__inner" key={panelKey}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
