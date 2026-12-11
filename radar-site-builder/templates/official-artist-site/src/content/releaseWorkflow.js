import { latestRelease, releaseLinksFromDraft, validateReleaseDraft } from '../lib/catalog.js';

export const emptyUpcomingRelease = {
  status: 'upcoming',
  title: '',
  releaseDate: '',
  writing: '',
  preSaveUrl: '',
  spotifyUrl: '',
  appleMusicUrl: '',
  youtubeUrl: '',
};

export function getReleaseWorkflowData(draft = emptyUpcomingRelease) {
  const latest = latestRelease();
  const links = releaseLinksFromDraft(draft);
  return {
    latest,
    latestLinks: latest?.links ?? [],
    upcoming: {
      ...emptyUpcomingRelease,
      ...draft,
      links,
      hasPreSave: Boolean(String(draft.preSaveUrl ?? '').trim()),
    },
  };
}

export { validateReleaseDraft };
