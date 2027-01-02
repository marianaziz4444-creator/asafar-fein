/** Where the site lives. Change it here when it gets its own domain. */
export const SITE_URL = 'https://asafar-fein.marianaziz4444.workers.dev';

/** Turned on by the owner once every launch gate in docs/04-MILESTONES.md passes. Until then search engines are told to stay out. */
export const LAUNCHED: boolean = false;

/**
 * The form for reporting a mistake. Closed until the data protection advice in Q-04 (docs/DECISIONS.md).
 * To open it: true here, a migration that makes private.reports_open() return true, and the reviewed privacy page on the site.
 */
export const REPORTS_OPEN: boolean = process.env.NEXT_PUBLIC_REPORTS_OPEN === '1';
