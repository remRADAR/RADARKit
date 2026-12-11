import { useMemo, useState } from 'react';
import { artist, openQuestions } from '../content/artist.js';
import { soloReleases, collaborations } from '../content/releases.js';
import { photography, videos } from '../content/media.js';
import { emptyUpcomingRelease, getReleaseWorkflowData, validateReleaseDraft } from '../content/releaseWorkflow.js';

const checks = [
  ['Identity', () => Boolean(artist.displayName && artist.shortBio)],
  ['Biography', () => artist.longBio.length > 0],
  ['Catalogue', () => soloReleases.length + collaborations.length > 0],
  ['Approved photography', () => photography.length > 0],
  ['Verified video destinations', () => videos.some((video) => Boolean(video.videoId && video.url))],
  ['Professional contacts', () => Boolean(artist.contact.booking || artist.contact.press || artist.contact.management)],
  ['Registered media', () => photography.length > 0 && videos.length > 0],
];

export default function Dashboard() {
  const [draftNote, setDraftNote] = useState('');
  const [releaseDraft, setReleaseDraft] = useState(emptyUpcomingRelease);
  const completed = useMemo(() => checks.filter(([, check]) => check()).length, []);
  const releaseErrors = validateReleaseDraft(releaseDraft);
  const workflow = getReleaseWorkflowData(releaseDraft);
  const updateRelease = (field) => (event) => setReleaseDraft((current) => ({ ...current, [field]: event.target.value }));
  return (
    <main id="main" className="wrap page-head" style={{ paddingBottom: '6rem' }}>
      <p className="eyebrow">Artist workspace</p>
      <h1 className="page-head__title">Dashboard<span className="serif-italic">.</span></h1>
      <p className="lede" style={{ marginTop: '1.25rem' }}>
        Review the content record that powers the public portfolio and standalone EPK.
      </p>
      <div className="section" style={{ paddingInline: 0 }}>
        <div className="disclosure" role="status">
          <strong>Local draft mode</strong>
          Changes on this screen are held in browser state only. No authenticated persistence layer is connected, so nothing is described as saved.
        </div>
        <div className="page-head__stats" style={{ marginTop: '2rem' }}>
          <div><p className="stat__n">{completed}/{checks.length}</p><p className="stat__l">Content areas complete</p></div>
          <div><p className="stat__n">{openQuestions.length}</p><p className="stat__l">Open approval questions</p></div>
          <div><p className="stat__n">HTML</p><p className="stat__l">EPK export</p></div>
        </div>
      </div>
      <section className="section" style={{ paddingInline: 0 }} aria-labelledby="completeness-heading">
        <div className="section-head"><div><p className="eyebrow">Completeness</p><h2 className="h2" id="completeness-heading">Portfolio readiness</h2></div></div>
        <ul className="pending-list">
          {checks.map(([label, check]) => <li className="pending" key={label}><strong>{label}</strong><span>{check() ? 'Ready' : 'Needs approved content'}</span></li>)}
        </ul>
      </section>
      <section className="section" style={{ paddingInline: 0 }} aria-labelledby="draft-heading">
        <div className="section-head"><div><p className="eyebrow">Biography draft</p><h2 className="h2" id="draft-heading">Working note</h2></div></div>
        <label className="visually-hidden" htmlFor="draft-note">Working note</label>
        <textarea id="draft-note" value={draftNote} onChange={(event) => setDraftNote(event.target.value)} rows="6" placeholder="Add an internal draft note. It remains local until persistence is implemented." style={{ width: '100%', padding: '1rem', color: 'inherit', background: 'var(--ink-panel)', border: '1px solid var(--ink-line-strong)', font: 'inherit' }} />
      </section>
      <section className="section" style={{ paddingInline: 0 }} aria-labelledby="release-draft-heading">
        <div className="section-head">
          <div><p className="eyebrow">Release workflow</p><h2 className="h2" id="release-draft-heading">Stage the next drop</h2></div>
          <span className="badge">Local draft only</span>
        </div>
        <div className="release-builder">
          <div className="release-builder__fields">
            <label>Release title<input value={releaseDraft.title} onChange={updateRelease('title')} placeholder="Next release title" /></label>
            <label>Release date<input type="date" value={releaseDraft.releaseDate} onChange={updateRelease('releaseDate')} /></label>
            <label className="release-builder__wide">Release writing<textarea value={releaseDraft.writing} onChange={updateRelease('writing')} rows="4" placeholder="Short release writing for the latest panel." /></label>
            <label className="release-builder__wide">Pre-save URL<input type="url" value={releaseDraft.preSaveUrl} onChange={updateRelease('preSaveUrl')} placeholder="https://…" /></label>
            <label>Spotify URL<input type="url" value={releaseDraft.spotifyUrl} onChange={updateRelease('spotifyUrl')} placeholder="https://open.spotify.com/…" /></label>
            <label>Apple Music URL<input type="url" value={releaseDraft.appleMusicUrl} onChange={updateRelease('appleMusicUrl')} placeholder="https://music.apple.com/…" /></label>
            <label className="release-builder__wide">YouTube URL<input type="url" value={releaseDraft.youtubeUrl} onChange={updateRelease('youtubeUrl')} placeholder="https://youtube.com/…" /></label>
          </div>
          <aside className="release-builder__preview" aria-live="polite">
            <p className="eyebrow eyebrow--plain">Preview payload</p>
            <h3>{releaseDraft.title || 'Untitled upcoming release'}</h3>
            <p>{releaseDraft.writing || 'Add the writing that should appear beside the pre-save or stream action.'}</p>
            <div className="release-builder__status">{workflow.upcoming.hasPreSave ? 'Pre-save attached' : 'No pre-save attached'} · {workflow.upcoming.links.length} stream links</div>
            {Object.values(releaseErrors).map((error) => <small key={error}>{error}</small>)}
          </aside>
        </div>
        <p className="disclosure"><strong>Persistence boundary</strong>Editing here prepares the release payload and link set in this browser. Authentication, storage, approvals, audit history, and permanent publishing still need to be connected before this becomes a production admin workflow.</p>
      </section>
      <section className="section" style={{ paddingInline: 0 }} aria-labelledby="actions-heading">
        <div className="section-head"><div><p className="eyebrow">Actions</p><h2 className="h2" id="actions-heading">Preview and export</h2></div></div>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <a className="btn" href="/">Preview public portfolio</a>
          <a className="btn btn--ghost" href="/downloads/chudy-almeida-epk.pdf" download>Download standalone HTML EPK</a>
        </div>
      </section>
    </main>
  );
}
